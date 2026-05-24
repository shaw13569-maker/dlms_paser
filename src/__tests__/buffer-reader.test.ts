import { BufferReader } from '../utils/buffer-reader';

describe('BufferReader', () => {
  it('should read unsigned integers', () => {
    const buf = Buffer.from([0x01, 0x00, 0x02, 0x00, 0x00, 0x00, 0x03]);
    const reader = new BufferReader(buf);
    expect(reader.readUInt8()).toBe(1);
    expect(reader.readUInt16BE()).toBe(2);
    expect(reader.readUInt32BE()).toBe(3);
  });

  it('should read signed integers', () => {
    const buf = Buffer.alloc(7);
    buf.writeInt8(-1, 0);
    buf.writeInt16BE(-256, 1);
    buf.writeInt32BE(-65536, 3);
    const reader = new BufferReader(buf);
    expect(reader.readInt8()).toBe(-1);
    expect(reader.readInt16BE()).toBe(-256);
    expect(reader.readInt32BE()).toBe(-65536);
  });

  it('should read float and double', () => {
    const buf = Buffer.alloc(12);
    buf.writeFloatBE(3.14, 0);
    buf.writeDoubleBE(2.718281828, 4);
    const reader = new BufferReader(buf);
    expect(reader.readFloatBE()).toBeCloseTo(3.14, 2);
    expect(reader.readDoubleBE()).toBeCloseTo(2.718281828, 6);
  });

  it('should read bytes and string', () => {
    const buf = Buffer.from('Hello, World!', 'ascii');
    const reader = new BufferReader(buf);
    const bytes = reader.readBytes(5);
    expect(bytes.toString()).toBe('Hello');
    reader.skip(2);
    const str = reader.readString(6, 'ascii');
    expect(str).toBe('World!');
  });

  it('should read BER length (short form)', () => {
    const buf = Buffer.from([0x05]);
    const reader = new BufferReader(buf);
    expect(reader.readBerLength()).toBe(5);
  });

  it('should read BER length (long form)', () => {
    const buf = Buffer.from([0x82, 0x01, 0x00]);
    const reader = new BufferReader(buf);
    expect(reader.readBerLength()).toBe(256);
  });

  it('should track position and remaining', () => {
    const buf = Buffer.alloc(10);
    const reader = new BufferReader(buf);
    expect(reader.position).toBe(0);
    expect(reader.remaining).toBe(10);
    expect(reader.length).toBe(10);
    reader.skip(3);
    expect(reader.position).toBe(3);
    expect(reader.remaining).toBe(7);
  });

  it('should peek without advancing', () => {
    const buf = Buffer.from([0xab, 0xcd]);
    const reader = new BufferReader(buf);
    expect(reader.peek()).toBe(0xab);
    expect(reader.position).toBe(0);
  });

  it('should throw on buffer underflow', () => {
    const buf = Buffer.alloc(2);
    const reader = new BufferReader(buf);
    expect(() => reader.readUInt32BE()).toThrow('Buffer underflow');
  });

  it('should read BigInt values', () => {
    const buf = Buffer.alloc(16);
    buf.writeBigInt64BE(BigInt('-9223372036854775807'), 0);
    buf.writeBigUInt64BE(BigInt('18446744073709551615'), 8);
    const reader = new BufferReader(buf);
    expect(reader.readBigInt64BE()).toBe(BigInt('-9223372036854775807'));
    expect(reader.readBigUInt64BE()).toBe(BigInt('18446744073709551615'));
  });
});
