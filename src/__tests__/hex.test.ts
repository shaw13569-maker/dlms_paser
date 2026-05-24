import { hexToBuffer, bufferToHex, formatHexDump } from '../utils/hex';

describe('Hex utilities', () => {
  describe('hexToBuffer', () => {
    it('should convert hex string to buffer', () => {
      const buf = hexToBuffer('0102030405');
      expect(buf).toEqual(Buffer.from([1, 2, 3, 4, 5]));
    });

    it('should handle spaces and separators', () => {
      const buf = hexToBuffer('01 02 03:04-05');
      expect(buf).toEqual(Buffer.from([1, 2, 3, 4, 5]));
    });

    it('should handle uppercase', () => {
      const buf = hexToBuffer('AABBCC');
      expect(buf).toEqual(Buffer.from([0xaa, 0xbb, 0xcc]));
    });

    it('should throw on odd-length hex', () => {
      expect(() => hexToBuffer('012')).toThrow('even number');
    });

    it('should throw on invalid characters', () => {
      expect(() => hexToBuffer('GGGG')).toThrow('Invalid hex');
    });

    it('should handle empty string', () => {
      const buf = hexToBuffer('');
      expect(buf.length).toBe(0);
    });
  });

  describe('bufferToHex', () => {
    it('should convert buffer to hex string', () => {
      const hex = bufferToHex(Buffer.from([0x0a, 0x0b, 0x0c]));
      expect(hex).toBe('0a 0b 0c');
    });

    it('should use custom separator', () => {
      const hex = bufferToHex(Buffer.from([0x01, 0x02]), ':');
      expect(hex).toBe('01:02');
    });
  });

  describe('formatHexDump', () => {
    it('should format a hex dump', () => {
      const buf = Buffer.from('Hello World!', 'ascii');
      const dump = formatHexDump(buf);
      expect(dump).toContain('48 65 6c 6c 6f');
      expect(dump).toContain('Hello World!');
    });
  });
});
