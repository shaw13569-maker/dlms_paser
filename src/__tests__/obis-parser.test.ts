import { ObisParser } from '../parsers/obis-parser';

describe('ObisParser', () => {
  const parser = new ObisParser();

  describe('parseString', () => {
    it('should parse a valid OBIS code string', () => {
      const obis = parser.parseString('1.0.1.8.0.255');
      expect(obis.a).toBe(1);
      expect(obis.b).toBe(0);
      expect(obis.c).toBe(1);
      expect(obis.d).toBe(8);
      expect(obis.e).toBe(0);
      expect(obis.f).toBe(255);
    });

    it('should throw on invalid OBIS code', () => {
      expect(() => parser.parseString('1.0.1')).toThrow('Invalid OBIS');
      expect(() => parser.parseString('a.b.c.d.e.f')).toThrow('Invalid OBIS');
    });
  });

  describe('parseBuffer', () => {
    it('should parse OBIS from 6-byte buffer', () => {
      const buf = Buffer.from([1, 0, 1, 8, 0, 255]);
      const obis = parser.parseBuffer(buf);
      expect(obis.a).toBe(1);
      expect(obis.f).toBe(255);
    });

    it('should throw on short buffer', () => {
      expect(() => parser.parseBuffer(Buffer.from([1, 2]))).toThrow('at least 6');
    });
  });

  describe('toString', () => {
    it('should format OBIS code as dotted string', () => {
      const obis = { a: 1, b: 0, c: 1, d: 8, e: 0, f: 255 };
      expect(parser.toString(obis)).toBe('1.0.1.8.0.255');
    });
  });

  describe('getMediumName', () => {
    it('should return medium name for known codes', () => {
      expect(parser.getMediumName(0)).toBe('Abstract objects');
      expect(parser.getMediumName(1)).toBe('Electricity');
      expect(parser.getMediumName(7)).toBe('Gas');
    });

    it('should return unknown for unrecognized codes', () => {
      expect(parser.getMediumName(99)).toContain('Unknown');
    });
  });

  describe('describe', () => {
    it('should find well-known OBIS code', () => {
      const def = parser.describe('1.0.1.8.0.255');
      expect(def).toBeDefined();
      expect(def!.description).toContain('Active energy import');
    });

    it('should accept ObisCode object', () => {
      const obis = { a: 0, b: 0, c: 1, d: 0, e: 0, f: 255 };
      const def = parser.describe(obis);
      expect(def).toBeDefined();
      expect(def!.description).toContain('Clock');
    });

    it('should return undefined for unknown code', () => {
      expect(parser.describe('99.99.99.99.99.99')).toBeUndefined();
    });
  });

  describe('format', () => {
    it('should format with description', () => {
      const result = parser.format('1.0.1.8.0.255');
      expect(result).toContain('1.0.1.8.0.255');
      expect(result).toContain('Electricity');
      expect(result).toContain('Active energy import');
    });
  });

  describe('search', () => {
    it('should find OBIS codes by keyword', () => {
      const results = parser.search('voltage');
      expect(results.length).toBeGreaterThan(0);
      expect(results.every((r) => r.description.toLowerCase().includes('voltage'))).toBe(true);
    });

    it('should return empty for unknown keyword', () => {
      expect(parser.search('xyznonexistent')).toHaveLength(0);
    });
  });

  describe('register', () => {
    it('should register and retrieve custom OBIS definition', () => {
      parser.register({ code: '1.0.99.99.0.255', description: 'Custom register' });
      const def = parser.describe('1.0.99.99.0.255');
      expect(def).toBeDefined();
      expect(def!.description).toBe('Custom register');
    });
  });
});
