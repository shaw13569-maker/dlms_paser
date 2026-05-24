/**
 * OBIS (Object Identification System) code types and known code definitions.
 * Based on IEC 62056-6-1.
 */

export interface ObisCode {
  a: number; // Medium / energy type
  b: number; // Channel
  c: number; // Physical quantity
  d: number; // Processing
  e: number; // Further classification
  f: number; // Historical / billing
}

export const MEDIUM_NAMES: Record<number, string> = {
  0: 'Abstract objects',
  1: 'Electricity',
  4: 'Heat cost allocator',
  5: 'Cooling',
  6: 'Heat',
  7: 'Gas',
  8: 'Cold water',
  9: 'Hot water',
};

export interface ObisDefinition {
  code: string;
  description: string;
  classId?: number;
}

export const WELL_KNOWN_OBIS: ObisDefinition[] = [
  // Abstract objects
  { code: '0.0.1.0.0.255', description: 'Clock (date & time)', classId: 8 },
  { code: '0.0.40.0.0.255', description: 'Current association (LN)', classId: 15 },
  { code: '0.0.42.0.0.255', description: 'Logical device name', classId: 1 },
  { code: '0.0.43.0.0.255', description: 'Firmware version', classId: 1 },
  { code: '0.0.96.1.0.255', description: 'Meter serial number', classId: 1 },
  { code: '0.0.96.1.1.255', description: 'Manufacturer name', classId: 1 },
  { code: '0.0.96.1.2.255', description: 'Manufacturing date', classId: 1 },
  { code: '0.0.96.1.3.255', description: 'Firmware build date', classId: 1 },
  { code: '0.0.96.1.4.255', description: 'Hardware version', classId: 1 },

  // Electricity - Active energy
  { code: '1.0.1.8.0.255', description: 'Active energy import (+A) total', classId: 3 },
  { code: '1.0.1.8.1.255', description: 'Active energy import (+A) rate 1', classId: 3 },
  { code: '1.0.1.8.2.255', description: 'Active energy import (+A) rate 2', classId: 3 },
  { code: '1.0.1.8.3.255', description: 'Active energy import (+A) rate 3', classId: 3 },
  { code: '1.0.1.8.4.255', description: 'Active energy import (+A) rate 4', classId: 3 },
  { code: '1.0.2.8.0.255', description: 'Active energy export (-A) total', classId: 3 },
  { code: '1.0.2.8.1.255', description: 'Active energy export (-A) rate 1', classId: 3 },
  { code: '1.0.2.8.2.255', description: 'Active energy export (-A) rate 2', classId: 3 },

  // Reactive energy
  { code: '1.0.3.8.0.255', description: 'Reactive energy import (+R) total', classId: 3 },
  { code: '1.0.4.8.0.255', description: 'Reactive energy export (-R) total', classId: 3 },

  // Instantaneous values
  { code: '1.0.1.7.0.255', description: 'Active power import (+P) instantaneous', classId: 3 },
  { code: '1.0.2.7.0.255', description: 'Active power export (-P) instantaneous', classId: 3 },
  { code: '1.0.3.7.0.255', description: 'Reactive power import (+Q) instantaneous', classId: 3 },
  { code: '1.0.4.7.0.255', description: 'Reactive power export (-Q) instantaneous', classId: 3 },
  { code: '1.0.9.7.0.255', description: 'Apparent power import (+S) instantaneous', classId: 3 },
  { code: '1.0.13.7.0.255', description: 'Power factor instantaneous', classId: 3 },

  // Voltage & current
  { code: '1.0.31.7.0.255', description: 'Current phase L1 instantaneous', classId: 3 },
  { code: '1.0.32.7.0.255', description: 'Voltage phase L1 instantaneous', classId: 3 },
  { code: '1.0.51.7.0.255', description: 'Current phase L2 instantaneous', classId: 3 },
  { code: '1.0.52.7.0.255', description: 'Voltage phase L2 instantaneous', classId: 3 },
  { code: '1.0.71.7.0.255', description: 'Current phase L3 instantaneous', classId: 3 },
  { code: '1.0.72.7.0.255', description: 'Voltage phase L3 instantaneous', classId: 3 },
  { code: '1.0.14.7.0.255', description: 'Frequency', classId: 3 },

  // Demand
  { code: '1.0.1.6.0.255', description: 'Maximum demand active import (+A)', classId: 4 },
  { code: '1.0.2.6.0.255', description: 'Maximum demand active export (-A)', classId: 4 },

  // Load profile
  { code: '1.0.99.1.0.255', description: 'Load profile with period 1', classId: 7 },
  { code: '1.0.99.2.0.255', description: 'Load profile with period 2', classId: 7 },

  // Gas
  { code: '7.0.3.0.0.255', description: 'Gas volume', classId: 3 },
  { code: '7.0.3.1.0.255', description: 'Gas volume at base conditions', classId: 3 },
];
