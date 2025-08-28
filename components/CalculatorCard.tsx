
import React from 'react';
import type { CalculationState } from '../types';
import { CalculatorMode } from '../types';
import { Input } from './Input';

interface CalculatorCardProps {
  title: string;
  mode: CalculatorMode;
  state: CalculationState;
  onInputChange: (field: keyof CalculationState) => (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const renderResult = (label: string, value: number | null, unit: string, formula: string) => {
  if (value === null) return null;
  
  return (
    <div className="mt-4 p-3 bg-blue-50 dark:bg-slate-700 rounded-lg animate-fade-in">
      <p className="text-sm text-slate-600 dark:text-slate-300">{label} Result:</p>
      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
        {value.toLocaleString(undefined, { maximumFractionDigits: 3 })} {unit}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Formula: {formula}</p>
    </div>
  );
}

export const CalculatorCard: React.FC<CalculatorCardProps> = ({ title, mode, state, onInputChange }) => {
  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md">
      <h2 className="text-xl font-semibold mb-4 text-slate-900 dark:text-white">{title}</h2>
      <div className="space-y-4">
        {mode === CalculatorMode.Power && (
          <>
            <Input id="voltage-p" label="Voltage" unit="V" value={state.voltage} onChange={onInputChange('voltage')} tooltipText="Enter the voltage in Volts (V)." />
            <Input id="current-p" label="Current" unit="A" value={state.current} onChange={onInputChange('current')} tooltipText="Enter the current in Amperes (A)." />
            {renderResult('Power', state.calculatedPower, 'W', 'P = V × I')}
          </>
        )}
        {mode === CalculatorMode.Voltage && (
          <>
            <Input id="power-v" label="Power" unit="W" value={state.power} onChange={onInputChange('power')} tooltipText="Enter the power in Watts (W)." />
            <Input id="current-v" label="Current" unit="A" value={state.current} onChange={onInputChange('current')} tooltipText="Enter the current in Amperes (A)." />
            {renderResult('Voltage', state.calculatedVoltage, 'V', 'V = P / I')}
          </>
        )}
        {mode === CalculatorMode.Current && (
          <>
            <Input id="power-c" label="Power" unit="W" value={state.power} onChange={onInputChange('power')} tooltipText="Enter the power in Watts (W)." />
            <Input id="voltage-c" label="Voltage" unit="V" value={state.voltage} onChange={onInputChange('voltage')} tooltipText="Enter the voltage in Volts (V)." />
            {renderResult('Current', state.calculatedCurrent, 'A', 'I = P / V')}
          </>
        )}
        {mode === CalculatorMode.Energy && (
          <>
            <Input id="power-e" label="Power" unit="W" value={state.power} onChange={onInputChange('power')} tooltipText="Enter the power consumption in Watts (W)." />
            <Input id="time-e" label="Time" unit="hours" value={state.time} onChange={onInputChange('time')} tooltipText="Enter the duration of use in hours." />
            <Input id="tariff-e" label="Tariff" unit="$/kWh" value={state.tariff} onChange={onInputChange('tariff')} tooltipText="Enter your electricity cost per kilowatt-hour." />
            {renderResult('Energy', state.energy, 'kWh', 'E = (P × t) / 1000')}
            {renderResult('Cost', state.cost, '$', 'Cost = E × Tariff')}
          </>
        )}
      </div>
    </div>
  );
};
