import { DataParser } from '../parsers/data-parser';
import { DlmsDataType } from '../types/data-types';

describe('DataParser', () => {
  const parser = new DataParser();

  it('should parse null-data', () => {
    const result = parser.parseBuffer(Buffer.from([0x00]));
    expect(result.type).toBe(DlmsDataType.NULL_DATA);
    expect(result.value).toBeNull();
  });

  it('should parse boolean true', () => {
    const result = parser.parseBuffer(Buffer.from([0x03, 0x01]));
    expect(result.type).toBe(DlmsDataType.BOOLEAN);
    expect(result.value).toBe(true);
  });

  it('should parse boolean false', () => {
    const result = parser.parseBuffer(Buffer.from([0x03, 0x00]));
    expect(result.type).toBe(DlmsDataType.BOOLEAN);
    expect(result.value).toBe(false);
  });

  it('should parse unsigned (uint8)', () => {
    const result = parser.parseBuffer(Buffer.from([0x11, 0xff]));
    expect(result.type).toBe(DlmsDataType.UNSIGNED);
    expect(result.value).toBe(255);
  });

  it('should parse integer (int8)', () => {
    const result = parser.parseBuffer(Buffer.from([0x0f, 0x80]));
    expect(result.type).toBe(DlmsDataType.INTEGER);
    expect(result.value).toBe(-128);
  });

  it('should parse long-unsigned (uint16)', () => {
    const result = parser.parseBuffer(Buffer.from([0x12, 0x01, 0x00]));
    expect(result.type).toBe(DlmsDataType.LONG_UNSIGNED);
    expect(result.value).toBe(256);
  });

  it('should parse long (int16)', () => {
    const result = parser.parseBuffer(Buffer.from([0x10, 0xff, 0x00]));
    expect(result.type).toBe(DlmsDataType.LONG);
    expect(result.value).toBe(-256);
  });

  it('should parse double-long (int32)', () => {
    const buf = Buffer.alloc(5);
    buf[0] = 0x05;
    buf.writeInt32BE(-100000, 1);
    const result = parser.parseBuffer(buf);
    expect(result.type).toBe(DlmsDataType.DOUBLE_LONG);
    expect(result.value).toBe(-100000);
  });

  it('should parse double-long-unsigned (uint32)', () => {
    const buf = Buffer.alloc(5);
    buf[0] = 0x06;
    buf.writeUInt32BE(3000000, 1);
    const result = parser.parseBuffer(buf);
    expect(result.type).toBe(DlmsDataType.DOUBLE_LONG_UNSIGNED);
    expect(result.value).toBe(3000000);
  });

  it('should parse enum', () => {
    const result = parser.parseBuffer(Buffer.from([0x16, 0x03]));
    expect(result.type).toBe(DlmsDataType.ENUM);
    expect(result.value).toBe(3);
  });

  it('should parse octet-string', () => {
    const result = parser.parseBuffer(Buffer.from([0x09, 0x03, 0x41, 0x42, 0x43]));
    expect(result.type).toBe(DlmsDataType.OCTET_STRING);
    expect(Buffer.isBuffer(result.value)).toBe(true);
    expect((result.value as Buffer).toString()).toBe('ABC');
  });

  it('should parse visible-string', () => {
    const result = parser.parseBuffer(Buffer.from([0x0a, 0x05, 0x48, 0x65, 0x6c, 0x6c, 0x6f]));
    expect(result.type).toBe(DlmsDataType.VISIBLE_STRING);
    expect(result.value).toBe('Hello');
  });

  it('should parse float32', () => {
    const buf = Buffer.alloc(5);
    buf[0] = 0x17;
    buf.writeFloatBE(3.14, 1);
    const result = parser.parseBuffer(buf);
    expect(result.type).toBe(DlmsDataType.FLOAT32);
    expect(result.value as number).toBeCloseTo(3.14, 2);
  });

  it('should parse float64', () => {
    const buf = Buffer.alloc(9);
    buf[0] = 0x18;
    buf.writeDoubleBE(2.718281828, 1);
    const result = parser.parseBuffer(buf);
    expect(result.type).toBe(DlmsDataType.FLOAT64);
    expect(result.value as number).toBeCloseTo(2.718281828, 6);
  });

  it('should parse array', () => {
    // Array of 2 unsigned values
    const result = parser.parseBuffer(
      Buffer.from([0x01, 0x02, 0x11, 0x0a, 0x11, 0x14])
    );
    expect(result.type).toBe(DlmsDataType.ARRAY);
    const arr = result.value as Array<{ value: unknown }>;
    expect(arr).toHaveLength(2);
    expect(arr[0].value).toBe(10);
    expect(arr[1].value).toBe(20);
  });

  it('should parse structure', () => {
    // Structure { unsigned(42), visible-string("Hi") }
    const result = parser.parseBuffer(
      Buffer.from([0x02, 0x02, 0x11, 0x2a, 0x0a, 0x02, 0x48, 0x69])
    );
    expect(result.type).toBe(DlmsDataType.STRUCTURE);
    const elems = result.value as Array<{ value: unknown }>;
    expect(elems).toHaveLength(2);
    expect(elems[0].value).toBe(42);
    expect(elems[1].value).toBe('Hi');
  });

  it('should parse date-time', () => {
    // 2024-01-15 10:30:00.00, deviation=+60, status=0x00
    const buf = Buffer.alloc(13);
    buf[0] = 0x19; // date-time tag
    buf.writeUInt16BE(2024, 1);
    buf[3] = 1;    // month
    buf[4] = 15;   // day
    buf[5] = 1;    // dayOfWeek (Monday)
    buf[6] = 10;   // hour
    buf[7] = 30;   // minute
    buf[8] = 0;    // second
    buf[9] = 0;    // hundredths
    buf.writeInt16BE(60, 10); // deviation
    buf[12] = 0x00; // clock status
    const result = parser.parseBuffer(buf);
    expect(result.type).toBe(DlmsDataType.DATE_TIME);
    const dt = result.value as { year: number; month: number; hour: number };
    expect(dt.year).toBe(2024);
    expect(dt.month).toBe(1);
    expect(dt.hour).toBe(10);
  });

  it('should parse long64', () => {
    const buf = Buffer.alloc(9);
    buf[0] = 0x14;
    buf.writeBigInt64BE(BigInt('1234567890123456'), 1);
    const result = parser.parseBuffer(buf);
    expect(result.type).toBe(DlmsDataType.LONG64);
    expect(result.value).toBe(BigInt('1234567890123456'));
  });

  it('should throw on unsupported type', () => {
    expect(() => parser.parseBuffer(Buffer.from([0xff]))).toThrow('Unsupported');
  });
});
