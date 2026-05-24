/**
 * DLMS/COSEM data type tags as defined in IEC 62056-5-3 (Green Book).
 */
export enum DlmsDataType {
  NULL_DATA = 0x00,
  BOOLEAN = 0x03,
  BIT_STRING = 0x04,
  DOUBLE_LONG = 0x05,
  DOUBLE_LONG_UNSIGNED = 0x06,
  OCTET_STRING = 0x09,
  VISIBLE_STRING = 0x0a,
  UTF8_STRING = 0x0c,
  BCD = 0x0d,
  INTEGER = 0x0f,
  LONG = 0x10,
  UNSIGNED = 0x11,
  LONG_UNSIGNED = 0x12,
  COMPACT_ARRAY = 0x13,
  LONG64 = 0x14,
  LONG64_UNSIGNED = 0x15,
  ENUM = 0x16,
  FLOAT32 = 0x17,
  FLOAT64 = 0x18,
  DATE_TIME = 0x19,
  DATE = 0x1a,
  TIME = 0x1b,
  ARRAY = 0x01,
  STRUCTURE = 0x02,
}

export const DATA_TYPE_NAMES: Record<number, string> = {
  [DlmsDataType.NULL_DATA]: 'null-data',
  [DlmsDataType.BOOLEAN]: 'boolean',
  [DlmsDataType.BIT_STRING]: 'bit-string',
  [DlmsDataType.DOUBLE_LONG]: 'double-long',
  [DlmsDataType.DOUBLE_LONG_UNSIGNED]: 'double-long-unsigned',
  [DlmsDataType.OCTET_STRING]: 'octet-string',
  [DlmsDataType.VISIBLE_STRING]: 'visible-string',
  [DlmsDataType.UTF8_STRING]: 'utf8-string',
  [DlmsDataType.BCD]: 'bcd',
  [DlmsDataType.INTEGER]: 'integer',
  [DlmsDataType.LONG]: 'long',
  [DlmsDataType.UNSIGNED]: 'unsigned',
  [DlmsDataType.LONG_UNSIGNED]: 'long-unsigned',
  [DlmsDataType.COMPACT_ARRAY]: 'compact-array',
  [DlmsDataType.LONG64]: 'long64',
  [DlmsDataType.LONG64_UNSIGNED]: 'long64-unsigned',
  [DlmsDataType.ENUM]: 'enum',
  [DlmsDataType.FLOAT32]: 'float32',
  [DlmsDataType.FLOAT64]: 'float64',
  [DlmsDataType.DATE_TIME]: 'date-time',
  [DlmsDataType.DATE]: 'date',
  [DlmsDataType.TIME]: 'time',
  [DlmsDataType.ARRAY]: 'array',
  [DlmsDataType.STRUCTURE]: 'structure',
};

export interface DlmsValue {
  type: DlmsDataType;
  typeName: string;
  value: unknown;
  raw: Buffer;
}

export interface DlmsDateTime {
  year: number;
  month: number;
  dayOfMonth: number;
  dayOfWeek: number;
  hour: number;
  minute: number;
  second: number;
  hundredths: number;
  deviation: number;
  clockStatus: number;
}

export interface DlmsDate {
  year: number;
  month: number;
  dayOfMonth: number;
  dayOfWeek: number;
}

export interface DlmsTime {
  hour: number;
  minute: number;
  second: number;
  hundredths: number;
}
