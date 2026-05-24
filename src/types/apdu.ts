/**
 * DLMS APDU (Application Protocol Data Unit) types.
 * Based on IEC 62056-5-3 (xDLMS ASN.1 definitions).
 */

export enum ApduTag {
  AARQ = 0x60,
  AARE = 0x61,
  RLRQ = 0x62,
  RLRE = 0x63,
  GET_REQUEST = 0xc0,
  SET_REQUEST = 0xc1,
  EVENT_NOTIFICATION_REQUEST = 0xc2,
  ACTION_REQUEST = 0xc3,
  GET_RESPONSE = 0xc4,
  SET_RESPONSE = 0xc5,
  ACTION_RESPONSE = 0xc7,
  GLO_GET_REQUEST = 0xc8,
  GLO_SET_REQUEST = 0xc9,
  GLO_ACTION_REQUEST = 0xcb,
  GLO_GET_RESPONSE = 0xcc,
  GLO_SET_RESPONSE = 0xcd,
  GLO_ACTION_RESPONSE = 0xcf,
  EXCEPTION_RESPONSE = 0xd8,
}

export const APDU_TAG_NAMES: Record<number, string> = {
  [ApduTag.AARQ]: 'AARQ (Association Request)',
  [ApduTag.AARE]: 'AARE (Association Response)',
  [ApduTag.RLRQ]: 'RLRQ (Release Request)',
  [ApduTag.RLRE]: 'RLRE (Release Response)',
  [ApduTag.GET_REQUEST]: 'GET.request',
  [ApduTag.SET_REQUEST]: 'SET.request',
  [ApduTag.EVENT_NOTIFICATION_REQUEST]: 'EVENT-NOTIFICATION.request',
  [ApduTag.ACTION_REQUEST]: 'ACTION.request',
  [ApduTag.GET_RESPONSE]: 'GET.response',
  [ApduTag.SET_RESPONSE]: 'SET.response',
  [ApduTag.ACTION_RESPONSE]: 'ACTION.response',
  [ApduTag.GLO_GET_REQUEST]: 'glo-GET.request',
  [ApduTag.GLO_SET_REQUEST]: 'glo-SET.request',
  [ApduTag.GLO_ACTION_REQUEST]: 'glo-ACTION.request',
  [ApduTag.GLO_GET_RESPONSE]: 'glo-GET.response',
  [ApduTag.GLO_SET_RESPONSE]: 'glo-SET.response',
  [ApduTag.GLO_ACTION_RESPONSE]: 'glo-ACTION.response',
  [ApduTag.EXCEPTION_RESPONSE]: 'EXCEPTION.response',
};

export enum GetRequestType {
  NORMAL = 1,
  NEXT = 2,
  WITH_LIST = 3,
}

export enum GetResponseType {
  NORMAL = 1,
  WITH_DATABLOCK = 2,
  WITH_LIST = 3,
}

export enum SetRequestType {
  NORMAL = 1,
  WITH_FIRST_DATABLOCK = 2,
  WITH_DATABLOCK = 3,
  WITH_LIST = 4,
}

export enum SetResponseType {
  NORMAL = 1,
  DATABLOCK = 2,
  LAST_DATABLOCK = 3,
  LAST_DATABLOCK_WITH_LIST = 4,
  WITH_LIST = 5,
}

export enum ActionRequestType {
  NORMAL = 1,
  NEXT_PBLOCK = 2,
  WITH_LIST = 3,
  WITH_FIRST_PBLOCK = 4,
  WITH_LIST_AND_FIRST_PBLOCK = 5,
  WITH_PBLOCK = 6,
}

export enum ActionResponseType {
  NORMAL = 1,
  WITH_PBLOCK = 2,
  WITH_LIST = 3,
  NEXT_PBLOCK = 4,
}

export enum DataAccessResult {
  SUCCESS = 0,
  HARDWARE_FAULT = 1,
  TEMPORARY_FAILURE = 2,
  READ_WRITE_DENIED = 3,
  OBJECT_UNDEFINED = 4,
  OBJECT_CLASS_INCONSISTENT = 9,
  OBJECT_UNAVAILABLE = 11,
  TYPE_UNMATCHED = 12,
  SCOPE_OF_ACCESS_VIOLATED = 13,
  DATA_BLOCK_UNAVAILABLE = 14,
  LONG_GET_ABORTED = 15,
  NO_LONG_GET_IN_PROGRESS = 16,
  LONG_SET_ABORTED = 17,
  NO_LONG_SET_IN_PROGRESS = 18,
  DATA_BLOCK_NUMBER_INVALID = 19,
  OTHER_REASON = 250,
}

export const DATA_ACCESS_RESULT_NAMES: Record<number, string> = {
  [DataAccessResult.SUCCESS]: 'success',
  [DataAccessResult.HARDWARE_FAULT]: 'hardware-fault',
  [DataAccessResult.TEMPORARY_FAILURE]: 'temporary-failure',
  [DataAccessResult.READ_WRITE_DENIED]: 'read-write-denied',
  [DataAccessResult.OBJECT_UNDEFINED]: 'object-undefined',
  [DataAccessResult.OBJECT_CLASS_INCONSISTENT]: 'object-class-inconsistent',
  [DataAccessResult.OBJECT_UNAVAILABLE]: 'object-unavailable',
  [DataAccessResult.TYPE_UNMATCHED]: 'type-unmatched',
  [DataAccessResult.SCOPE_OF_ACCESS_VIOLATED]: 'scope-of-access-violated',
  [DataAccessResult.DATA_BLOCK_UNAVAILABLE]: 'data-block-unavailable',
  [DataAccessResult.LONG_GET_ABORTED]: 'long-get-aborted',
  [DataAccessResult.NO_LONG_GET_IN_PROGRESS]: 'no-long-get-in-progress',
  [DataAccessResult.LONG_SET_ABORTED]: 'long-set-aborted',
  [DataAccessResult.NO_LONG_SET_IN_PROGRESS]: 'no-long-set-in-progress',
  [DataAccessResult.DATA_BLOCK_NUMBER_INVALID]: 'data-block-number-invalid',
  [DataAccessResult.OTHER_REASON]: 'other-reason',
};

export enum AssociationResult {
  ACCEPTED = 0,
  REJECTED_PERMANENT = 1,
  REJECTED_TRANSIENT = 2,
}

export interface CosemAttributeDescriptor {
  classId: number;
  instanceId: string; // OBIS code
  attributeId: number;
}

export interface CosemMethodDescriptor {
  classId: number;
  instanceId: string; // OBIS code
  methodId: number;
}

export interface ParsedApdu {
  tag: ApduTag;
  tagName: string;
  raw: Buffer;
  details: Record<string, unknown>;
}
