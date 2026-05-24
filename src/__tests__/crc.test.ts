import { crc16, verifyCrc16 } from '../utils/crc';

describe('CRC-16/X.25', () => {
  it('should compute CRC for known test vector', () => {
    // "123456789" => CRC-16/X.25 = 0x906E
    const data = Buffer.from('123456789', 'ascii');
    expect(crc16(data)).toBe(0x906e);
  });

  it('should verify CRC correctly', () => {
    const data = Buffer.from('123456789', 'ascii');
    expect(verifyCrc16(data, 0x906e)).toBe(true);
    expect(verifyCrc16(data, 0x0000)).toBe(false);
  });

  it('should compute CRC for empty buffer', () => {
    const data = Buffer.alloc(0);
    const result = crc16(data);
    expect(typeof result).toBe('number');
  });
});
