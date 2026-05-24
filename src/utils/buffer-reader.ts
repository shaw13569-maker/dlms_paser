/**
 * Utility class for reading binary data sequentially from a Buffer.
 */
export class BufferReader {
  private offset: number;
  private readonly buffer: Buffer;

  constructor(buffer: Buffer, offset = 0) {
    this.buffer = buffer;
    this.offset = offset;
  }

  get position(): number {
    return this.offset;
  }

  get remaining(): number {
    return this.buffer.length - this.offset;
  }

  get length(): number {
    return this.buffer.length;
  }

  peek(): number {
    this.ensureAvailable(1);
    return this.buffer[this.offset];
  }

  readUInt8(): number {
    this.ensureAvailable(1);
    const value = this.buffer[this.offset];
    this.offset += 1;
    return value;
  }

  readInt8(): number {
    this.ensureAvailable(1);
    const value = this.buffer.readInt8(this.offset);
    this.offset += 1;
    return value;
  }

  readUInt16BE(): number {
    this.ensureAvailable(2);
    const value = this.buffer.readUInt16BE(this.offset);
    this.offset += 2;
    return value;
  }

  readInt16BE(): number {
    this.ensureAvailable(2);
    const value = this.buffer.readInt16BE(this.offset);
    this.offset += 2;
    return value;
  }

  readUInt32BE(): number {
    this.ensureAvailable(4);
    const value = this.buffer.readUInt32BE(this.offset);
    this.offset += 4;
    return value;
  }

  readInt32BE(): number {
    this.ensureAvailable(4);
    const value = this.buffer.readInt32BE(this.offset);
    this.offset += 4;
    return value;
  }

  readBigInt64BE(): bigint {
    this.ensureAvailable(8);
    const value = this.buffer.readBigInt64BE(this.offset);
    this.offset += 8;
    return value;
  }

  readBigUInt64BE(): bigint {
    this.ensureAvailable(8);
    const value = this.buffer.readBigUInt64BE(this.offset);
    this.offset += 8;
    return value;
  }

  readFloatBE(): number {
    this.ensureAvailable(4);
    const value = this.buffer.readFloatBE(this.offset);
    this.offset += 4;
    return value;
  }

  readDoubleBE(): number {
    this.ensureAvailable(8);
    const value = this.buffer.readDoubleBE(this.offset);
    this.offset += 8;
    return value;
  }

  readBytes(length: number): Buffer {
    this.ensureAvailable(length);
    const value = this.buffer.subarray(this.offset, this.offset + length);
    this.offset += length;
    return Buffer.from(value);
  }

  readString(length: number, encoding: BufferEncoding = 'utf-8'): string {
    return this.readBytes(length).toString(encoding);
  }

  /**
   * Read a BER-encoded length field.
   * Single byte: 0x00-0x7F = length
   * Multi-byte: 0x80 | numBytes, followed by numBytes of length
   */
  readBerLength(): number {
    const first = this.readUInt8();
    if (first <= 0x7f) {
      return first;
    }
    const numBytes = first & 0x7f;
    if (numBytes === 0) {
      throw new Error('Indefinite length encoding is not supported');
    }
    if (numBytes > 4) {
      throw new Error(`BER length too long: ${numBytes} bytes`);
    }
    let length = 0;
    for (let i = 0; i < numBytes; i++) {
      length = (length << 8) | this.readUInt8();
    }
    return length;
  }

  skip(length: number): void {
    this.ensureAvailable(length);
    this.offset += length;
  }

  slice(start: number, end: number): Buffer {
    return Buffer.from(this.buffer.subarray(start, end));
  }

  private ensureAvailable(length: number): void {
    if (this.offset + length > this.buffer.length) {
      throw new Error(
        `Buffer underflow: need ${length} bytes at offset ${this.offset}, ` +
        `but only ${this.buffer.length - this.offset} bytes remaining`
      );
    }
  }
}
