/**
 * DLMS APDU parser — decodes xDLMS APDUs (AARQ, AARE, GET, SET, ACTION, etc.).
 */

import { BufferReader } from '../utils/buffer-reader';
import {
  ApduTag,
  APDU_TAG_NAMES,
  GetRequestType,
  GetResponseType,
  SetRequestType,
  ActionRequestType,
  ActionResponseType,
  DATA_ACCESS_RESULT_NAMES,
  AssociationResult,
  ParsedApdu,
  CosemAttributeDescriptor,
  CosemMethodDescriptor,
} from '../types/apdu';
import { DataParser } from './data-parser';
import { ObisParser } from './obis-parser';

export class ApduParser {
  private dataParser: DataParser;
  private obisParser: ObisParser;

  constructor() {
    this.dataParser = new DataParser();
    this.obisParser = new ObisParser();
  }

  parse(data: Buffer): ParsedApdu {
    const reader = new BufferReader(data);
    const tag = reader.readUInt8() as ApduTag;
    const tagName = APDU_TAG_NAMES[tag] ?? `Unknown APDU (0x${tag.toString(16)})`;

    const details: Record<string, unknown> = {};

    switch (tag) {
      case ApduTag.AARQ:
        this.parseAarq(reader, details);
        break;
      case ApduTag.AARE:
        this.parseAare(reader, details);
        break;
      case ApduTag.GET_REQUEST:
        this.parseGetRequest(reader, details);
        break;
      case ApduTag.GET_RESPONSE:
        this.parseGetResponse(reader, details);
        break;
      case ApduTag.SET_REQUEST:
        this.parseSetRequest(reader, details);
        break;
      case ApduTag.SET_RESPONSE:
        this.parseSetResponse(reader, details);
        break;
      case ApduTag.ACTION_REQUEST:
        this.parseActionRequest(reader, details);
        break;
      case ApduTag.ACTION_RESPONSE:
        this.parseActionResponse(reader, details);
        break;
      case ApduTag.RLRQ:
      case ApduTag.RLRE:
        this.parseReleaseMessage(reader, details);
        break;
      case ApduTag.EXCEPTION_RESPONSE:
        this.parseExceptionResponse(reader, details);
        break;
      default:
        if (tag >= 0xc8 && tag <= 0xcf) {
          this.parseGlobalCipher(reader, details);
        } else {
          details['rawPayload'] = reader.readBytes(reader.remaining);
        }
    }

    return { tag, tagName, raw: data, details };
  }

  private parseAarq(reader: BufferReader, details: Record<string, unknown>): void {
    const length = reader.readBerLength();
    const endPos = reader.position + length;

    while (reader.position < endPos) {
      const fieldTag = reader.readUInt8();
      const fieldLen = reader.readBerLength();

      switch (fieldTag) {
        case 0xa1: // application-context-name
          details['applicationContextName'] = reader.readBytes(fieldLen);
          break;
        case 0x8a: // acse-requirements
          details['acseRequirements'] = reader.readBytes(fieldLen);
          break;
        case 0x8b: // mechanism-name
          details['mechanismName'] = reader.readBytes(fieldLen);
          break;
        case 0xac: // calling-authentication-value
          details['callingAuthenticationValue'] = reader.readBytes(fieldLen);
          break;
        case 0xbe: // user-information
          details['userInformation'] = reader.readBytes(fieldLen);
          break;
        default:
          details[`field_0x${fieldTag.toString(16)}`] = reader.readBytes(fieldLen);
      }
    }
  }

  private parseAare(reader: BufferReader, details: Record<string, unknown>): void {
    const length = reader.readBerLength();
    const endPos = reader.position + length;

    while (reader.position < endPos) {
      const fieldTag = reader.readUInt8();
      const fieldLen = reader.readBerLength();

      switch (fieldTag) {
        case 0xa1: // application-context-name
          details['applicationContextName'] = reader.readBytes(fieldLen);
          break;
        case 0xa2: { // association-result
          const resultData = reader.readBytes(fieldLen);
          if (resultData.length >= 3) {
            const result = resultData[2] as AssociationResult;
            details['associationResult'] = result;
            details['associationResultName'] =
              result === AssociationResult.ACCEPTED ? 'accepted' :
              result === AssociationResult.REJECTED_PERMANENT ? 'rejected-permanent' :
              result === AssociationResult.REJECTED_TRANSIENT ? 'rejected-transient' :
              `unknown(${result})`;
          }
          break;
        }
        case 0xa3: // associate-source-diagnostic
          details['associateSourceDiagnostic'] = reader.readBytes(fieldLen);
          break;
        case 0xbe: // user-information
          details['userInformation'] = reader.readBytes(fieldLen);
          break;
        default:
          details[`field_0x${fieldTag.toString(16)}`] = reader.readBytes(fieldLen);
      }
    }
  }

  private parseGetRequest(reader: BufferReader, details: Record<string, unknown>): void {
    const requestType = reader.readUInt8() as GetRequestType;
    details['requestType'] = requestType;
    details['requestTypeName'] =
      requestType === GetRequestType.NORMAL ? 'get-request-normal' :
      requestType === GetRequestType.NEXT ? 'get-request-next' :
      requestType === GetRequestType.WITH_LIST ? 'get-request-with-list' :
      `unknown(${requestType})`;

    const invokeId = reader.readUInt8();
    details['invokeIdAndPriority'] = invokeId;

    switch (requestType) {
      case GetRequestType.NORMAL:
        details['attributeDescriptor'] = this.readAttributeDescriptor(reader);
        if (reader.remaining > 0) {
          const hasAccessSelection = reader.readUInt8();
          if (hasAccessSelection) {
            details['accessSelection'] = this.dataParser.parse(reader);
          }
        }
        break;
      case GetRequestType.NEXT:
        details['blockNumber'] = reader.readUInt32BE();
        break;
      case GetRequestType.WITH_LIST: {
        const count = reader.readBerLength();
        const descriptors: CosemAttributeDescriptor[] = [];
        for (let i = 0; i < count; i++) {
          descriptors.push(this.readAttributeDescriptor(reader));
        }
        details['attributeDescriptorList'] = descriptors;
        break;
      }
    }
  }

  private parseGetResponse(reader: BufferReader, details: Record<string, unknown>): void {
    const responseType = reader.readUInt8() as GetResponseType;
    details['responseType'] = responseType;
    details['responseTypeName'] =
      responseType === GetResponseType.NORMAL ? 'get-response-normal' :
      responseType === GetResponseType.WITH_DATABLOCK ? 'get-response-with-datablock' :
      responseType === GetResponseType.WITH_LIST ? 'get-response-with-list' :
      `unknown(${responseType})`;

    const invokeId = reader.readUInt8();
    details['invokeIdAndPriority'] = invokeId;

    switch (responseType) {
      case GetResponseType.NORMAL: {
        const choice = reader.readUInt8();
        if (choice === 0) {
          details['data'] = this.dataParser.parse(reader);
        } else {
          const errorCode = reader.readUInt8();
          details['dataAccessResult'] = errorCode;
          details['dataAccessResultName'] = DATA_ACCESS_RESULT_NAMES[errorCode] ?? `unknown(${errorCode})`;
        }
        break;
      }
      case GetResponseType.WITH_DATABLOCK: {
        const lastBlock = reader.readUInt8();
        details['lastBlock'] = lastBlock !== 0;
        details['blockNumber'] = reader.readUInt32BE();
        const choice = reader.readUInt8();
        if (choice === 0) {
          const rawLen = reader.readBerLength();
          details['rawData'] = reader.readBytes(rawLen);
        } else {
          details['dataAccessResult'] = reader.readUInt8();
        }
        break;
      }
      case GetResponseType.WITH_LIST: {
        const count = reader.readBerLength();
        const results: unknown[] = [];
        for (let i = 0; i < count; i++) {
          const choice = reader.readUInt8();
          if (choice === 0) {
            results.push({ data: this.dataParser.parse(reader) });
          } else {
            const errorCode = reader.readUInt8();
            results.push({
              dataAccessResult: errorCode,
              dataAccessResultName: DATA_ACCESS_RESULT_NAMES[errorCode] ?? `unknown(${errorCode})`,
            });
          }
        }
        details['listOfResults'] = results;
        break;
      }
    }
  }

  private parseSetRequest(reader: BufferReader, details: Record<string, unknown>): void {
    const requestType = reader.readUInt8() as SetRequestType;
    details['requestType'] = requestType;
    details['requestTypeName'] =
      requestType === SetRequestType.NORMAL ? 'set-request-normal' :
      `set-request-type-${requestType}`;

    const invokeId = reader.readUInt8();
    details['invokeIdAndPriority'] = invokeId;

    if (requestType === SetRequestType.NORMAL) {
      details['attributeDescriptor'] = this.readAttributeDescriptor(reader);
      if (reader.remaining > 0) {
        const hasAccessSelection = reader.readUInt8();
        if (hasAccessSelection) {
          details['accessSelection'] = this.dataParser.parse(reader);
        }
        if (reader.remaining > 0) {
          details['value'] = this.dataParser.parse(reader);
        }
      }
    }
  }

  private parseSetResponse(reader: BufferReader, details: Record<string, unknown>): void {
    const responseType = reader.readUInt8();
    details['responseType'] = responseType;
    const invokeId = reader.readUInt8();
    details['invokeIdAndPriority'] = invokeId;

    if (reader.remaining > 0) {
      const result = reader.readUInt8();
      details['dataAccessResult'] = result;
      details['dataAccessResultName'] = DATA_ACCESS_RESULT_NAMES[result] ?? `unknown(${result})`;
    }
  }

  private parseActionRequest(reader: BufferReader, details: Record<string, unknown>): void {
    const requestType = reader.readUInt8() as ActionRequestType;
    details['requestType'] = requestType;
    details['requestTypeName'] =
      requestType === ActionRequestType.NORMAL ? 'action-request-normal' :
      `action-request-type-${requestType}`;

    const invokeId = reader.readUInt8();
    details['invokeIdAndPriority'] = invokeId;

    if (requestType === ActionRequestType.NORMAL) {
      details['methodDescriptor'] = this.readMethodDescriptor(reader);
      if (reader.remaining > 0) {
        const hasMethodData = reader.readUInt8();
        if (hasMethodData) {
          details['methodInvocationParameters'] = this.dataParser.parse(reader);
        }
      }
    }
  }

  private parseActionResponse(reader: BufferReader, details: Record<string, unknown>): void {
    const responseType = reader.readUInt8() as ActionResponseType;
    details['responseType'] = responseType;
    details['responseTypeName'] =
      responseType === ActionResponseType.NORMAL ? 'action-response-normal' :
      `action-response-type-${responseType}`;

    const invokeId = reader.readUInt8();
    details['invokeIdAndPriority'] = invokeId;

    if (responseType === ActionResponseType.NORMAL && reader.remaining > 0) {
      const actionResult = reader.readUInt8();
      details['actionResult'] = actionResult;
      if (reader.remaining > 0) {
        const hasData = reader.readUInt8();
        if (hasData) {
          const choice = reader.readUInt8();
          if (choice === 0) {
            details['returnData'] = this.dataParser.parse(reader);
          } else {
            details['dataAccessResult'] = reader.readUInt8();
          }
        }
      }
    }
  }

  private parseReleaseMessage(reader: BufferReader, details: Record<string, unknown>): void {
    if (reader.remaining > 0) {
      const length = reader.readBerLength();
      if (length > 0) {
        details['reason'] = reader.readUInt8();
        if (reader.remaining > 0) {
          details['userInformation'] = reader.readBytes(reader.remaining);
        }
      }
    }
  }

  private parseExceptionResponse(reader: BufferReader, details: Record<string, unknown>): void {
    if (reader.remaining >= 2) {
      details['stateError'] = reader.readUInt8();
      details['serviceError'] = reader.readUInt8();
    }
  }

  private parseGlobalCipher(reader: BufferReader, details: Record<string, unknown>): void {
    const scLen = reader.readBerLength();
    details['systemTitle'] = reader.readBytes(8);
    details['cipheredContent'] = reader.readBytes(scLen - 8);
  }

  private readAttributeDescriptor(reader: BufferReader): CosemAttributeDescriptor {
    const classId = reader.readUInt16BE();
    const instanceIdBuf = reader.readBytes(6);
    const instanceId = this.obisParser.toString(this.obisParser.parseBuffer(instanceIdBuf));
    const attributeId = reader.readInt8();
    return { classId, instanceId, attributeId };
  }

  private readMethodDescriptor(reader: BufferReader): CosemMethodDescriptor {
    const classId = reader.readUInt16BE();
    const instanceIdBuf = reader.readBytes(6);
    const instanceId = this.obisParser.toString(this.obisParser.parseBuffer(instanceIdBuf));
    const methodId = reader.readInt8();
    return { classId, instanceId, methodId };
  }
}
