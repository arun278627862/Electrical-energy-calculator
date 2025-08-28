
import React from 'react';
import { Tooltip } from './Tooltip';

interface InputProps {
  id: string;
  label: string;
  unit: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  tooltipText: string;
  placeholder?: string;
  isInvalid?: boolean;
}

export const Input: React.FC<InputProps> = ({ id, label, unit, value, onChange, tooltipText, placeholder, isInvalid }) => {
  return (
    <div>
      <label htmlFor={id} className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
        {label}
        <Tooltip text={tooltipText} />
      </label>
      <div className="relative">
        <input
          type="text"
          id={id}
          value={value}
          onChange={onChange}
          placeholder={placeholder || "0.0"}
          className={`
            w-full px-3 py-2 text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-700 
            border rounded-md shadow-sm focus:outline-none focus:ring-2
            transition-colors duration-200
            ${isInvalid ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-slate-300 dark:border-slate-600 focus:ring-blue-500 focus:border-blue-500'}
          `}
        />
        <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 dark:text-slate-400">
          {unit}
        </span>
      </div>
    </div>
  );
};
