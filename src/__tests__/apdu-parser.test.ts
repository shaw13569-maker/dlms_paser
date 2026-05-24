import { ApduParser } from '../parsers/apdu-parser';
import { ApduTag } from '../types/apdu';

describe('ApduParser', () => {
  const parser = new ApduParser();

  describe('GET.request normal', () => {
    it('should parse get-request-normal', () => {
      // C0 01 <invokeId> <classId:2> <obis:6> <attrId:1>
      const hex = Buffer.from([
        0xc0,       // GET.request
        0x01,       // normal
        0x40,       // invoke-id-and-priority
        0x00, 0x01, // class_id = 1 (Data)
        0x00, 0x00, 0x2a, 0x00, 0x00, 0xff, // OBIS: 0.0.42.0.0.255
        0x02,       // attribute_id = 2
      ]);
      const result = parser.parse(hex);
      expect(result.tag).toBe(ApduTag.GET_REQUEST);
      expect(result.details['requestTypeName']).toBe('get-request-normal');
      expect(result.details['invokeIdAndPriority']).toBe(0x40);

      const desc = result.details['attributeDescriptor'] as {
        classId: number;
        instanceId: string;
        attributeId: number;
      };
      expect(desc.classId).toBe(1);
      expect(desc.instanceId).toBe('0.0.42.0.0.255');
      expect(desc.attributeId).toBe(2);
    });
  });

  describe('GET.request next', () => {
    it('should parse get-request-next', () => {
      const hex = Buffer.from([
        0xc0,       // GET.request
        0x02,       // next
        0x40,       // invoke-id
        0x00, 0x00, 0x00, 0x01, // block number = 1
      ]);
      const result = parser.parse(hex);
      expect(result.details['requestTypeName']).toBe('get-request-next');
      expect(result.details['blockNumber']).toBe(1);
    });
  });

  describe('GET.response normal (success)', () => {
    it('should parse get-response-normal with data', () => {
      const hex = Buffer.from([
        0xc4,       // GET.response
        0x01,       // normal
        0x40,       // invoke-id
        0x00,       // choice: data
        0x11, 0x2a, // unsigned, value=42
      ]);
      const result = parser.parse(hex);
      expect(result.tag).toBe(ApduTag.GET_RESPONSE);
      expect(result.details['responseTypeName']).toBe('get-response-normal');
      const data = result.details['data'] as { value: number };
      expect(data.value).toBe(42);
    });
  });

  describe('GET.response normal (error)', () => {
    it('should parse get-response-normal with error', () => {
      const hex = Buffer.from([
        0xc4,       // GET.response
        0x01,       // normal
        0x40,       // invoke-id
        0x01,       // choice: error
        0x01,       // hardware-fault
      ]);
      const result = parser.parse(hex);
      expect(result.details['dataAccessResult']).toBe(1);
      expect(result.details['dataAccessResultName']).toBe('hardware-fault');
    });
  });

  describe('SET.request normal', () => {
    it('should parse set-request-normal', () => {
      const hex = Buffer.from([
        0xc1,       // SET.request
        0x01,       // normal
        0x40,       // invoke-id
        0x00, 0x01, // class_id
        0x00, 0x00, 0x2a, 0x00, 0x00, 0xff, // OBIS
        0x02,       // attribute_id
        0x00,       // no access selection
        0x11, 0x05, // unsigned, value=5
      ]);
      const result = parser.parse(hex);
      expect(result.tag).toBe(ApduTag.SET_REQUEST);
      expect(result.details['requestTypeName']).toBe('set-request-normal');
    });
  });

  describe('SET.response', () => {
    it('should parse set-response', () => {
      const hex = Buffer.from([
        0xc5,       // SET.response
        0x01,       // normal
        0x40,       // invoke-id
        0x00,       // success
      ]);
      const result = parser.parse(hex);
      expect(result.tag).toBe(ApduTag.SET_RESPONSE);
      expect(result.details['dataAccessResult']).toBe(0);
      expect(result.details['dataAccessResultName']).toBe('success');
    });
  });

  describe('ACTION.request normal', () => {
    it('should parse action-request-normal', () => {
      const hex = Buffer.from([
        0xc3,       // ACTION.request
        0x01,       // normal
        0x40,       // invoke-id
        0x00, 0x01, // class_id
        0x01, 0x00, 0x00, 0x01, 0x00, 0xff, // OBIS
        0x01,       // method_id
        0x00,       // no method data
      ]);
      const result = parser.parse(hex);
      expect(result.tag).toBe(ApduTag.ACTION_REQUEST);
      expect(result.details['requestTypeName']).toBe('action-request-normal');
      const desc = result.details['methodDescriptor'] as {
        classId: number;
        instanceId: string;
        methodId: number;
      };
      expect(desc.classId).toBe(1);
      expect(desc.methodId).toBe(1);
    });
  });

  describe('EXCEPTION.response', () => {
    it('should parse exception-response', () => {
      const hex = Buffer.from([
        0xd8,       // EXCEPTION.response
        0x01,       // state-error
        0x02,       // service-error
      ]);
      const result = parser.parse(hex);
      expect(result.tag).toBe(ApduTag.EXCEPTION_RESPONSE);
      expect(result.details['stateError']).toBe(1);
      expect(result.details['serviceError']).toBe(2);
    });
  });

  describe('Unknown APDU', () => {
    it('should handle unknown APDU tag gracefully', () => {
      const hex = Buffer.from([0xfe, 0x01, 0x02]);
      const result = parser.parse(hex);
      expect(result.tagName).toContain('Unknown');
      expect(result.details['rawPayload']).toBeDefined();
    });
  });
});
