#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import * as fs from 'fs';
import { DataParser } from './parsers/data-parser';
import { ObisParser } from './parsers/obis-parser';
import { ApduParser } from './parsers/apdu-parser';
import { HdlcParser } from './parsers/hdlc-parser';
import { hexToBuffer, bufferToHex, formatHexDump } from './utils/hex';

const program = new Command();

program
  .name('dlms-parser')
  .description('DLMS/COSEM protocol parser and analyzer')
  .version('1.0.0');

program
  .command('parse')
  .description('Parse a hex-encoded DLMS data value')
  .argument('<hex>', 'Hex string of the DLMS data')
  .action((hex: string) => {
    try {
      const buffer = hexToBuffer(hex);
      const parser = new DataParser();
      const result = parser.parseBuffer(buffer);
      console.log(chalk.bold('DLMS Data:'));
      console.log(formatResult(result));
    } catch (err) {
      console.error(chalk.red(`Error: ${(err as Error).message}`));
      process.exit(1);
    }
  });

program
  .command('apdu')
  .description('Parse a hex-encoded DLMS APDU')
  .argument('<hex>', 'Hex string of the APDU')
  .action((hex: string) => {
    try {
      const buffer = hexToBuffer(hex);
      const parser = new ApduParser();
      const result = parser.parse(buffer);
      console.log(chalk.bold(`APDU: ${chalk.cyan(result.tagName)}`));
      console.log(chalk.gray(`Tag: 0x${result.tag.toString(16)}`));
      console.log(chalk.bold('Details:'));
      console.log(JSON.stringify(result.details, replacer, 2));
    } catch (err) {
      console.error(chalk.red(`Error: ${(err as Error).message}`));
      process.exit(1);
    }
  });

program
  .command('hdlc')
  .description('Parse hex-encoded HDLC frame(s)')
  .argument('<hex>', 'Hex string of the HDLC data')
  .action((hex: string) => {
    try {
      const buffer = hexToBuffer(hex);
      const parser = new HdlcParser();
      const frames = parser.extractFrames(buffer);
      if (frames.length === 0) {
        console.log(chalk.yellow('No HDLC frames found'));
        return;
      }
      for (let i = 0; i < frames.length; i++) {
        console.log(chalk.bold(`\n--- Frame ${i + 1} ---`));
        const frame = parser.parse(frames[i]);
        console.log(parser.formatFrame(frame));
        if (frame.information) {
          console.log(chalk.gray('\nInformation field hex dump:'));
          console.log(formatHexDump(frame.information));
        }
      }
    } catch (err) {
      console.error(chalk.red(`Error: ${(err as Error).message}`));
      process.exit(1);
    }
  });

program
  .command('obis')
  .description('Look up an OBIS code')
  .argument('<code>', 'OBIS code (e.g., "1.0.1.8.0.255")')
  .action((code: string) => {
    try {
      const parser = new ObisParser();
      const obis = parser.parseString(code);
      console.log(chalk.bold('OBIS Code:'));
      console.log(`  Code: ${chalk.cyan(parser.toString(obis))}`);
      console.log(`  Medium: ${chalk.green(parser.getMediumName(obis.a))}`);
      console.log(`  A=${obis.a} B=${obis.b} C=${obis.c} D=${obis.d} E=${obis.e} F=${obis.f}`);
      const def = parser.describe(obis);
      if (def) {
        console.log(`  Description: ${chalk.yellow(def.description)}`);
        if (def.classId !== undefined) {
          console.log(`  Interface Class: ${def.classId}`);
        }
      } else {
        console.log(chalk.gray('  (No known description)'));
      }
    } catch (err) {
      console.error(chalk.red(`Error: ${(err as Error).message}`));
      process.exit(1);
    }
  });

program
  .command('obis-search')
  .description('Search for OBIS codes by keyword')
  .argument('<keyword>', 'Search keyword')
  .action((keyword: string) => {
    const parser = new ObisParser();
    const results = parser.search(keyword);
    if (results.length === 0) {
      console.log(chalk.yellow('No matching OBIS codes found'));
      return;
    }
    console.log(chalk.bold(`Found ${results.length} matching OBIS code(s):\n`));
    for (const r of results) {
      console.log(`  ${chalk.cyan(r.code)}  ${r.description}${r.classId !== undefined ? chalk.gray(` [class ${r.classId}]`) : ''}`);
    }
  });

program
  .command('hexdump')
  .description('Display a hex dump of input data')
  .argument('<hex>', 'Hex string to dump')
  .action((hex: string) => {
    try {
      const buffer = hexToBuffer(hex);
      console.log(formatHexDump(buffer));
    } catch (err) {
      console.error(chalk.red(`Error: ${(err as Error).message}`));
      process.exit(1);
    }
  });

program
  .command('file')
  .description('Parse DLMS data from a binary file')
  .argument('<path>', 'Path to binary file')
  .option('-t, --type <type>', 'Parse type: data, apdu, hdlc', 'hdlc')
  .action((filePath: string, options: { type: string }) => {
    try {
      const buffer = fs.readFileSync(filePath);
      console.log(chalk.bold(`File: ${filePath} (${buffer.length} bytes)`));
      console.log(chalk.gray('Hex:'));
      console.log(formatHexDump(buffer));
      console.log();

      switch (options.type) {
        case 'data': {
          const parser = new DataParser();
          const result = parser.parseBuffer(buffer);
          console.log(chalk.bold('Parsed Data:'));
          console.log(formatResult(result));
          break;
        }
        case 'apdu': {
          const parser = new ApduParser();
          const result = parser.parse(buffer);
          console.log(chalk.bold(`APDU: ${result.tagName}`));
          console.log(JSON.stringify(result.details, replacer, 2));
          break;
        }
        case 'hdlc': {
          const parser = new HdlcParser();
          const frames = parser.extractFrames(buffer);
          console.log(chalk.bold(`Found ${frames.length} HDLC frame(s)`));
          for (let i = 0; i < frames.length; i++) {
            console.log(chalk.bold(`\n--- Frame ${i + 1} ---`));
            const frame = parser.parse(frames[i]);
            console.log(parser.formatFrame(frame));
          }
          break;
        }
        default:
          console.error(chalk.red(`Unknown type: ${options.type}`));
      }
    } catch (err) {
      console.error(chalk.red(`Error: ${(err as Error).message}`));
      process.exit(1);
    }
  });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatResult(result: any, indent = 0): string {
  const pad = '  '.repeat(indent);
  let output = `${pad}Type: ${result.typeName} (0x${result.type.toString(16)})\n`;

  if (result.value === null) {
    output += `${pad}Value: null\n`;
  } else if (Buffer.isBuffer(result.value)) {
    output += `${pad}Value: ${bufferToHex(result.value)}\n`;
    const ascii = result.value.toString('ascii').replace(/[^\x20-\x7e]/g, '.');
    output += `${pad}ASCII: ${ascii}\n`;
  } else if (Array.isArray(result.value)) {
    output += `${pad}Elements (${result.value.length}):\n`;
    for (let i = 0; i < result.value.length; i++) {
      output += `${pad}  [${i}]:\n${formatResult(result.value[i], indent + 2)}`;
    }
  } else if (typeof result.value === 'object') {
    output += `${pad}Value: ${JSON.stringify(result.value)}\n`;
  } else {
    output += `${pad}Value: ${result.value}\n`;
  }

  return output;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function replacer(_key: string, value: any): any {
  if (Buffer.isBuffer(value)) {
    return bufferToHex(value);
  }
  if (typeof value === 'bigint') {
    return value.toString();
  }
  return value;
}

program.parse();
