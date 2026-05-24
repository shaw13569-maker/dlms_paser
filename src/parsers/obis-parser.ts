/**
 * OBIS code parser and resolver.
 */

import { ObisCode, MEDIUM_NAMES, WELL_KNOWN_OBIS, ObisDefinition } from '../types/obis';

export class ObisParser {
  private lookup: Map<string, ObisDefinition>;

  constructor() {
    this.lookup = new Map();
    for (const def of WELL_KNOWN_OBIS) {
      this.lookup.set(def.code, def);
    }
  }

  /**
   * Parse an OBIS code from a dotted string (e.g., "1.0.1.8.0.255").
   */
  parseString(obisStr: string): ObisCode {
    const parts = obisStr.split('.').map(Number);
    if (parts.length !== 6 || parts.some(isNaN)) {
      throw new Error(`Invalid OBIS code string: "${obisStr}"`);
    }
    return { a: parts[0], b: parts[1], c: parts[2], d: parts[3], e: parts[4], f: parts[5] };
  }

  /**
   * Parse an OBIS code from a 6-byte buffer.
   */
  parseBuffer(buffer: Buffer): ObisCode {
    if (buffer.length < 6) {
      throw new Error(`OBIS buffer must be at least 6 bytes, got ${buffer.length}`);
    }
    return {
      a: buffer[0],
      b: buffer[1],
      c: buffer[2],
      d: buffer[3],
      e: buffer[4],
      f: buffer[5],
    };
  }

  /**
   * Format an OBIS code as a dotted string.
   */
  toString(obis: ObisCode): string {
    return `${obis.a}.${obis.b}.${obis.c}.${obis.d}.${obis.e}.${obis.f}`;
  }

  /**
   * Get the medium name for group A.
   */
  getMediumName(a: number): string {
    return MEDIUM_NAMES[a] ?? `Unknown medium (${a})`;
  }

  /**
   * Look up the description of a well-known OBIS code.
   */
  describe(obis: ObisCode | string): ObisDefinition | undefined {
    const key = typeof obis === 'string' ? obis : this.toString(obis);
    return this.lookup.get(key);
  }

  /**
   * Format a human-readable description of an OBIS code.
   */
  format(obis: ObisCode | string): string {
    const code = typeof obis === 'string' ? this.parseString(obis) : obis;
    const codeStr = this.toString(code);
    const def = this.lookup.get(codeStr);
    const medium = this.getMediumName(code.a);
    const desc = def ? def.description : 'Unknown';
    return `${codeStr} [${medium}] ${desc}`;
  }

  /**
   * Search for OBIS codes by description keyword.
   */
  search(keyword: string): ObisDefinition[] {
    const lower = keyword.toLowerCase();
    return WELL_KNOWN_OBIS.filter((d) => d.description.toLowerCase().includes(lower));
  }

  /**
   * Register a custom OBIS code definition.
   */
  register(definition: ObisDefinition): void {
    this.lookup.set(definition.code, definition);
  }
}
