
export enum Theme {
  Light = 'light',
  Dark = 'dark',
}

export enum CalculatorMode {
    Power,
    Voltage,
    Current,
    Energy
}

export interface CalculationState {
  voltage: string;
  current: string;
  power: string;
  time: string;
  tariff: string;
  calculatedPower: number | null;
  calculatedVoltage: number | null;
  calculatedCurrent: number | null;
  energy: number | null;
  cost: number | null;
}

export interface CalculationHistory extends CalculationState {
    timestamp: string;
}
