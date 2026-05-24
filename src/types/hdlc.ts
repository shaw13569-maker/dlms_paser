/**
 * HDLC frame types and structures for DLMS communication.
 * Based on IEC 62056-4-6.
 */

export enum HdlcFrameType {
  I = 'I',       // Information frame
  RR = 'RR',     // Receive Ready
  RNR = 'RNR',   // Receive Not Ready
  SNRM = 'SNRM', // Set Normal Response Mode
  DISC = 'DISC', // Disconnect
  UA = 'UA',     // Unnumbered Acknowledge
  DM = 'DM',     // Disconnected Mode
  FRMR = 'FRMR', // Frame Reject
  UI = 'UI',     // Unnumbered Information
}

export interface HdlcAddress {
  upper: number;
  lower: number;
  raw: Buffer;
}

export interface HdlcFrame {
  formatType: number;
  segmentation: boolean;
  length: number;
  destAddress: HdlcAddress;
  srcAddress: HdlcAddress;
  control: number;
  frameType: HdlcFrameType;
  poll: boolean;
  sendSequence?: number;
  receiveSequence?: number;
  hcs: number;
  hcsValid: boolean;
  information?: Buffer;
  fcs: number;
  fcsValid: boolean;
  raw: Buffer;
}

export const HDLC_FLAG = 0x7e;
