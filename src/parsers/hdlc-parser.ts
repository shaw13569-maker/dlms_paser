/**
 * HDLC frame parser for DLMS communication.
 * Parses frames according to IEC 62056-4-6.
 */

import { BufferReader } from '../utils/buffer-reader';
import { crc16 } from '../utils/crc';
import {
  HDLC_FLAG,
  HdlcFrame,
  HdlcFrameType,
  HdlcAddress,
} from '../types/hdlc';

export class HdlcParser {
  /**
   * Extract HDLC frames from raw data (finds 0x7E delimiters).
   */
  extractFrames(data: Buffer): Buffer[] {
    const frames: Buffer[] = [];
    let start = -1;

    for (let i = 0; i < data.length; i++) {
      if (data[i] === HDLC_FLAG) {
        if (start >= 0 && i - start > 1) {
          frames.push(data.subarray(start, i + 1));
        }
        start = i;
      }
    }
    return frames;
  }

  /**
   * Parse a single HDLC frame.
   */
  parse(data: Buffer): HdlcFrame {
    if (data.length < 2 || data[0] !== HDLC_FLAG || data[data.length - 1] !== HDLC_FLAG) {
      throw new Error('Invalid HDLC frame: missing flag bytes (0x7E)');
    }

    const inner = data.subarray(1, data.length - 1);
    const reader = new BufferReader(inner);

    // Format field (2 bytes)
    const formatByte1 = reader.readUInt8();
    const formatByte2 = reader.readUInt8();
    const formatType = (formatByte1 >> 4) & 0x0f;
    const segmentation = (formatByte1 & 0x08) !== 0;
    const length = ((formatByte1 & 0x07) << 8) | formatByte2;

    // Destination address
    const destAddress = this.readAddress(reader);

    // Source address
    const srcAddress = this.readAddress(reader);

    // Control byte
    const control = reader.readUInt8();

    // Determine frame type
    const { frameType, poll, sendSequence, receiveSequence } = this.decodeControl(control);

    // HCS (Header Check Sequence) — 2 bytes little-endian
    const hcsOffset = reader.position;
    const hcs = reader.readUInt8() | (reader.readUInt8() << 8);
    const headerData = inner.subarray(0, hcsOffset);
    const hcsValid = crc16(headerData) === hcs;

    // Information field and FCS
    let information: Buffer | undefined;
    let fcs = 0;
    let fcsValid = false;

    if (reader.remaining > 2) {
      const infoEnd = reader.remaining - 2;
      information = reader.readBytes(infoEnd);
      fcs = reader.readUInt8() | (reader.readUInt8() << 8);
      const fcsData = inner.subarray(0, inner.length - 2);
      fcsValid = crc16(fcsData) === fcs;
    } else if (reader.remaining === 2) {
      fcs = reader.readUInt8() | (reader.readUInt8() << 8);
      fcsValid = true;
    }

    return {
      formatType,
      segmentation,
      length,
      destAddress,
      srcAddress,
      control,
      frameType,
      poll,
      sendSequence,
      receiveSequence,
      hcs,
      hcsValid,
      information,
      fcs,
      fcsValid,
      raw: data,
    };
  }

  private readAddress(reader: BufferReader): HdlcAddress {
    const startPos = reader.position;
    let upper = 0;
    let lower = 0;
    let byteCount = 0;

    // HDLC addresses use extension bit (bit 0). If 0, more bytes follow.
    const firstByte = reader.readUInt8();
    byteCount++;

    if (firstByte & 0x01) {
      // Single-byte address
      upper = (firstByte >> 1) & 0x7f;
    } else {
      upper = (firstByte >> 1) & 0x7f;
      const secondByte = reader.readUInt8();
      byteCount++;

      if (secondByte & 0x01) {
        // Two-byte address
        lower = (secondByte >> 1) & 0x7f;
      } else {
        lower = (secondByte >> 1) & 0x7f;
        // Read remaining bytes until extension bit is set
        let moreByte: number;
        do {
          moreByte = reader.readUInt8();
          byteCount++;
        } while (!(moreByte & 0x01));
      }
    }

    const raw = reader.slice(startPos, startPos + byteCount);
    return { upper, lower, raw };
  }

  private decodeControl(control: number): {
    frameType: HdlcFrameType;
    poll: boolean;
    sendSequence?: number;
    receiveSequence?: number;
  } {
    // I-frame: bit 0 = 0
    if ((control & 0x01) === 0) {
      return {
        frameType: HdlcFrameType.I,
        poll: (control & 0x10) !== 0,
        sendSequence: (control >> 1) & 0x07,
        receiveSequence: (control >> 5) & 0x07,
      };
    }

    // S-frame: bits 0-1 = 01
    if ((control & 0x03) === 0x01) {
      const sType = (control >> 2) & 0x03;
      const frameType = sType === 0 ? HdlcFrameType.RR : HdlcFrameType.RNR;
      return {
        frameType,
        poll: (control & 0x10) !== 0,
        receiveSequence: (control >> 5) & 0x07,
      };
    }

    // U-frame: bits 0-1 = 11
    const uType = control & 0xef; // mask out P/F bit
    let frameType: HdlcFrameType;
    switch (uType) {
      case 0x83: frameType = HdlcFrameType.SNRM; break;
      case 0x43: frameType = HdlcFrameType.DISC; break;
      case 0x63: frameType = HdlcFrameType.UA; break;
      case 0x0f: frameType = HdlcFrameType.DM; break;
      case 0x87: frameType = HdlcFrameType.FRMR; break;
      case 0x03: frameType = HdlcFrameType.UI; break;
      default: frameType = HdlcFrameType.UI; break;
    }

    return {
      frameType,
      poll: (control & 0x10) !== 0,
    };
  }

  /**
   * Format a parsed HDLC frame as a human-readable summary.
   */
  formatFrame(frame: HdlcFrame): string {
    const lines: string[] = [];
    lines.push(`HDLC Frame [${frame.frameType}]`);
    lines.push(`  Format: type=${frame.formatType}, segment=${frame.segmentation}, length=${frame.length}`);
    lines.push(`  Dest: upper=${frame.destAddress.upper}, lower=${frame.destAddress.lower}`);
    lines.push(`  Src:  upper=${frame.srcAddress.upper}, lower=${frame.srcAddress.lower}`);
    lines.push(`  Control: 0x${frame.control.toString(16).padStart(2, '0')} (${frame.frameType}, P/F=${frame.poll})`);

    if (frame.sendSequence !== undefined) {
      lines.push(`  Send Seq: ${frame.sendSequence}, Recv Seq: ${frame.receiveSequence}`);
    }

    lines.push(`  HCS: 0x${frame.hcs.toString(16).padStart(4, '0')} (${frame.hcsValid ? 'VALID' : 'INVALID'})`);

    if (frame.information) {
      lines.push(`  Information: ${frame.information.length} bytes`);
    }

    lines.push(`  FCS: 0x${frame.fcs.toString(16).padStart(4, '0')} (${frame.fcsValid ? 'VALID' : 'INVALID'})`);

    return lines.join('\n');
  }
}
