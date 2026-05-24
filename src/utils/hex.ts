/**
 * Hex string utilities for DLMS data handling.
 */

export function hexToBuffer(hex: string): Buffer {
  const cleaned = hex.replace(/[\s:.-]/g, '');
  if (cleaned.length % 2 !== 0) {
    throw new Error('Hex string must have even number of characters');
  }
  if (!/^[0-9a-fA-F]*$/.test(cleaned)) {
    throw new Error('Invalid hex characters in input');
  }
  return Buffer.from(cleaned, 'hex');
}

export function bufferToHex(buffer: Buffer, separator = ' '): string {
  const hexParts: string[] = [];
  for (let i = 0; i < buffer.length; i++) {
    hexParts.push(buffer[i].toString(16).padStart(2, '0'));
  }
  return hexParts.join(separator);
}

export function formatHexDump(buffer: Buffer, bytesPerLine = 16): string {
  const lines: string[] = [];
  for (let offset = 0; offset < buffer.length; offset += bytesPerLine) {
    const chunk = buffer.subarray(offset, offset + bytesPerLine);
    const hex = Array.from(chunk)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join(' ');
    const ascii = Array.from(chunk)
      .map((b) => (b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : '.'))
      .join('');
    const offsetStr = offset.toString(16).padStart(8, '0');
    lines.push(`${offsetStr}  ${hex.padEnd(bytesPerLine * 3 - 1)}  |${ascii}|`);
  }
  return lines.join('\n');
}
