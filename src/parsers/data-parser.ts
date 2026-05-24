/**
 * DLMS data type parser — decodes BER-TLV encoded DLMS data values.
 */

import { BufferReader } from '../utils/buffer-reader';
import {
  DlmsDataType,
  DlmsValue,
  DlmsDateTime,
  DlmsDate,
  DlmsTime,
  DATA_TYPE_NAMES,
} from '../types/data-types';

export class DataParser {
  parse(reader: BufferReader): DlmsValue {
    const startPos = reader.position;
    const tag = reader.readUInt8();
    const type = tag as DlmsDataType;
    const typeName = DATA_TYPE_NAMES[tag] ?? `unknown(0x${tag.toString(16)})`;

    const value = this.decodeValue(reader, type);
    const raw = reader.slice(startPos, reader.position);

    return { type, typeName, value, raw };
  }

  parseBuffer(data: Buffer): DlmsValue {
    const reader = new BufferReader(data);
    return this.parse(reader);
  }

  private decodeValue(reader: BufferReader, type: DlmsDataType): unknown {
    switch (type) {
      case DlmsDataType.NULL_DATA:
        return null;

      case DlmsDataType.BOOLEAN:
        return reader.readUInt8() !== 0;

      case DlmsDataType.BIT_STRING: {
        const bitLen = reader.readBerLength();
        const byteLen = Math.ceil(bitLen / 8);
        const bytes = reader.readBytes(byteLen);
        return { bitLength: bitLen, bytes };
      }

      case DlmsDataType.DOUBLE_LONG:
        return reader.readInt32BE();

      case DlmsDataType.DOUBLE_LONG_UNSIGNED:
        return reader.readUInt32BE();

      case DlmsDataType.OCTET_STRING: {
        const len = reader.readBerLength();
        return reader.readBytes(len);
      }

      case DlmsDataType.VISIBLE_STRING: {
        const len = reader.readBerLength();
        return reader.readString(len, 'ascii');
      }

      case DlmsDataType.UTF8_STRING: {
        const len = reader.readBerLength();
        return reader.readString(len, 'utf-8');
      }

      case DlmsDataType.BCD:
        return reader.readInt8();

      case DlmsDataType.INTEGER:
        return reader.readInt8();

      case DlmsDataType.LONG:
        return reader.readInt16BE();

      case DlmsDataType.UNSIGNED:
        return reader.readUInt8();

      case DlmsDataType.LONG_UNSIGNED:
        return reader.readUInt16BE();

      case DlmsDataType.LONG64:
        return reader.readBigInt64BE();

      case DlmsDataType.LONG64_UNSIGNED:
        return reader.readBigUInt64BE();

      case DlmsDataType.ENUM:
        return reader.readUInt8();

      case DlmsDataType.FLOAT32:
        return reader.readFloatBE();

      case DlmsDataType.FLOAT64:
        return reader.readDoubleBE();

      case DlmsDataType.DATE_TIME:
        return this.decodeDateTime(reader);

      case DlmsDataType.DATE:
        return this.decodeDate(reader);

      case DlmsDataType.TIME:
        return this.decodeTime(reader);

      case DlmsDataType.ARRAY: {
        const count = reader.readBerLength();
        const elements: DlmsValue[] = [];
        for (let i = 0; i < count; i++) {
          elements.push(this.parse(reader));
        }
        return elements;
      }

      case DlmsDataType.STRUCTURE: {
        const count = reader.readBerLength();
        const elements: DlmsValue[] = [];
        for (let i = 0; i < count; i++) {
          elements.push(this.parse(reader));
        }
        return elements;
      }

      default:
        throw new Error(`Unsupported DLMS data type: 0x${(type as number).toString(16)}`);
    }
  }

  private decodeDateTime(reader: BufferReader): DlmsDateTime {
    return {
      year: reader.readUInt16BE(),
      month: reader.readUInt8(),
      dayOfMonth: reader.readUInt8(),
      dayOfWeek: reader.readUInt8(),
      hour: reader.readUInt8(),
      minute: reader.readUInt8(),
      second: reader.readUInt8(),
      hundredths: reader.readUInt8(),
      deviation: reader.readInt16BE(),
      clockStatus: reader.readUInt8(),
    };
  }

  private decodeDate(reader: BufferReader): DlmsDate {
    return {
      year: reader.readUInt16BE(),
      month: reader.readUInt8(),
      dayOfMonth: reader.readUInt8(),
      dayOfWeek: reader.readUInt8(),
    };
  }

  private decodeTime(reader: BufferReader): DlmsTime {
    return {
      hour: reader.readUInt8(),
      minute: reader.readUInt8(),
      second: reader.readUInt8(),
      hundredths: reader.readUInt8(),
    };
  }
}
