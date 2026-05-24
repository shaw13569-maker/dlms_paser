import { HdlcParser } from '../parsers/hdlc-parser';
import { HdlcFrameType, HDLC_FLAG } from '../types/hdlc';
import { crc16 } from '../utils/crc';

function buildMinimalHdlcFrame(control: number, info?: Buffer): Buffer {
  const parts: number[] = [];

  // Dest address: single byte, address=1
  const destAddr = 0x03; // upper=1, ext bit set
  // Src address: single byte, address=1
  const srcAddr = 0x03;

  // Inner content (without flags)
  const headerBuf = Buffer.alloc(5);
  // Format: type=0xA (DLMS), no segmentation, length placeholder
  const totalLen = 5 + 2 + (info ? info.length + 2 : 0); // header + HCS + info + FCS
  headerBuf[0] = 0xa0 | ((totalLen >> 8) & 0x07);
  headerBuf[1] = totalLen & 0xff;
  headerBuf[2] = destAddr;
  headerBuf[3] = srcAddr;
  headerBuf[4] = control;

  const hcs = crc16(headerBuf);
  const hcsLow = hcs & 0xff;
  const hcsHigh = (hcs >> 8) & 0xff;

  parts.push(HDLC_FLAG);
  for (const b of headerBuf) parts.push(b);
  parts.push(hcsLow, hcsHigh);

  if (info) {
    for (const b of info) parts.push(b);
    const fcsData = Buffer.from([...headerBuf, hcsLow, hcsHigh, ...info]);
    const fcs = crc16(fcsData);
    parts.push(fcs & 0xff, (fcs >> 8) & 0xff);
  }

  parts.push(HDLC_FLAG);
  return Buffer.from(parts);
}

describe('HdlcParser', () => {
  const parser = new HdlcParser();

  describe('extractFrames', () => {
    it('should extract frames between flags', () => {
      const frame = buildMinimalHdlcFrame(0x93); // SNRM
      const frames = parser.extractFrames(frame);
      expect(frames.length).toBe(1);
    });

    it('should extract multiple frames', () => {
      const frame1 = buildMinimalHdlcFrame(0x93);
      const frame2 = buildMinimalHdlcFrame(0x73);
      // Frames share the boundary flag
      const combined = Buffer.concat([frame1, frame2.subarray(1)]);
      const frames = parser.extractFrames(combined);
      expect(frames.length).toBe(2);
    });

    it('should return empty for no flags', () => {
      const data = Buffer.from([0x01, 0x02, 0x03]);
      expect(parser.extractFrames(data)).toHaveLength(0);
    });
  });

  describe('parse', () => {
    it('should parse SNRM frame', () => {
      const frame = buildMinimalHdlcFrame(0x93); // SNRM with P=1
      const result = parser.parse(frame);
      expect(result.frameType).toBe(HdlcFrameType.SNRM);
      expect(result.poll).toBe(true);
      expect(result.hcsValid).toBe(true);
    });

    it('should parse UA frame', () => {
      const frame = buildMinimalHdlcFrame(0x73); // UA with F=1
      const result = parser.parse(frame);
      expect(result.frameType).toBe(HdlcFrameType.UA);
      expect(result.poll).toBe(true);
    });

    it('should parse DISC frame', () => {
      const frame = buildMinimalHdlcFrame(0x53); // DISC with P=1
      const result = parser.parse(frame);
      expect(result.frameType).toBe(HdlcFrameType.DISC);
    });

    it('should parse I-frame with information', () => {
      const info = Buffer.from([0xc0, 0x01, 0x40, 0x00, 0x01]);
      const frame = buildMinimalHdlcFrame(0x10, info); // I-frame: send=0, recv=0, P=1
      const result = parser.parse(frame);
      expect(result.frameType).toBe(HdlcFrameType.I);
      expect(result.information).toBeDefined();
      expect(result.sendSequence).toBe(0);
      expect(result.receiveSequence).toBe(0);
    });

    it('should parse RR frame', () => {
      const frame = buildMinimalHdlcFrame(0x11); // RR: recv=0, P=1
      const result = parser.parse(frame);
      expect(result.frameType).toBe(HdlcFrameType.RR);
    });

    it('should throw on invalid frame', () => {
      expect(() => parser.parse(Buffer.from([0x01, 0x02]))).toThrow('missing flag');
    });
  });

  describe('formatFrame', () => {
    it('should produce readable output', () => {
      const frame = buildMinimalHdlcFrame(0x93);
      const parsed = parser.parse(frame);
      const output = parser.formatFrame(parsed);
      expect(output).toContain('HDLC Frame');
      expect(output).toContain('SNRM');
      expect(output).toContain('VALID');
    });
  });
});
