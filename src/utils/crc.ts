/**
 * CRC-16/X.25 (CCITT) calculation for HDLC frame check sequences.
 * Polynomial: x^16 + x^12 + x^5 + 1 (0x8408 reflected)
 */

const CRC_TABLE = new Uint16Array(256);

function initTable(): void {
  for (let i = 0; i < 256; i++) {
    let crc = i;
    for (let j = 0; j < 8; j++) {
      if (crc & 1) {
        crc = (crc >> 1) ^ 0x8408;
      } else {
        crc = crc >> 1;
      }
    }
    CRC_TABLE[i] = crc;
  }
}

initTable();

export function crc16(data: Buffer): number {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc = (crc >> 8) ^ CRC_TABLE[(crc ^ data[i]) & 0xff];
  }
  return crc ^ 0xffff;
}

export function verifyCrc16(data: Buffer, expectedCrc: number): boolean {
  return crc16(data) === expectedCrc;
}
