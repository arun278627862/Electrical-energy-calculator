
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { CalculationState, CalculationHistory } from './types';
import { Theme, CalculatorMode } from './types';
import { ThemeToggle } from './components/ThemeToggle';
import { CalculatorCard } from './components/CalculatorCard';
import { EnergyChart } from './components/EnergyChart';
import { Button } from './components/Button';
import { toPng } from 'html-to-image';

const App: React.FC = () => {
  const [theme, setTheme] = useLocalStorage<Theme>('theme', Theme.Light);
  const chartRef = useRef<HTMLDivElement>(null);

  const [state, setState] = useLocalStorage<CalculationState>('calculationState', {
    voltage: '',
    current: '',
    power: '',
    time: '',
    tariff: '',
    calculatedPower: null,
    calculatedVoltage: null,
    calculatedCurrent: null,
    energy: null,
    cost: null,
  });

  const [history, setHistory] = useLocalStorage<CalculationHistory[]>('calculationHistory', []);

  useEffect(() => {
    if (theme === Theme.Dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === Theme.Light ? Theme.Dark : Theme.Light));
  };

  const handleInputChange = (field: keyof CalculationState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow only numbers and a single decimal point
    if (/^\d*\.?\d*$/.test(value)) {
        setState(prevState => ({ ...prevState, [field]: value }));
    }
  };

  const calculate = useCallback((mode: CalculatorMode) => {
    const v = parseFloat(state.voltage);
    const i = parseFloat(state.current);
    const p = parseFloat(state.power);
    
    switch(mode) {
      case CalculatorMode.Power:
        if (!isNaN(v) && !isNaN(i)) {
          const result = v * i;
          setState(s => ({ ...s, calculatedPower: result }));
        } else {
          setState(s => ({ ...s, calculatedPower: null }));
        }
        break;
      case CalculatorMode.Voltage:
        if (!isNaN(p) && !isNaN(i) && i !== 0) {
          const result = p / i;
          setState(s => ({ ...s, calculatedVoltage: result }));
        } else {
          setState(s => ({ ...s, calculatedVoltage: null }));
        }
        break;
      case CalculatorMode.Current:
        if (!isNaN(p) && !isNaN(v) && v !== 0) {
          const result = p / v;
          setState(s => ({ ...s, calculatedCurrent: result }));
        } else {
          setState(s => ({ ...s, calculatedCurrent: null }));
        }
        break;
    }
  }, [state.voltage, state.current, state.power, setState]);

  useEffect(() => {
    calculate(CalculatorMode.Power);
  }, [state.voltage, state.current, calculate]);

  useEffect(() => {
    calculate(CalculatorMode.Voltage);
  }, [state.power, state.current, calculate]);
    
  useEffect(() => {
    calculate(CalculatorMode.Current);
  }, [state.power, state.voltage, calculate]);


  useEffect(() => {
    const p = parseFloat(state.power); // User can use calculated power or enter manually
    const t = parseFloat(state.time);
    const rate = parseFloat(state.tariff);

    if (!isNaN(p) && !isNaN(t)) {
      const energyKWh = (p * t) / 1000;
      setState(s => ({ ...s, energy: energyKWh }));
      if (!isNaN(rate)) {
        const totalCost = energyKWh * rate;
        setState(s => ({ ...s, cost: totalCost }));
      } else {
        setState(s => ({ ...s, cost: null }));
      }
    } else {
      setState(s => ({ ...s, energy: null, cost: null }));
    }
  }, [state.power, state.time, state.tariff, setState]);


  const resetAll = () => {
    setState({
      voltage: '', current: '', power: '', time: '', tariff: '',
      calculatedPower: null, calculatedVoltage: null, calculatedCurrent: null,
      energy: null, cost: null,
    });
  };

  const addToHistory = () => {
    const newEntry: CalculationHistory = {
      ...state,
      timestamp: new Date().toISOString(),
    };
    setHistory([newEntry, ...history.slice(0, 9)]); // Keep last 10
  };

  const downloadChart = useCallback(() => {
    if (chartRef.current === null) return;
    toPng(chartRef.current, { cacheBust: true })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = 'energy-cost-chart.png';
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => console.error('Failed to download chart', err));
  }, []);

  const exportCSV = () => {
    if (history.length === 0) {
      alert("No history to export.");
      return;
    }
    const headers = "Timestamp,Voltage (V),Current (A),Power (W),Time (h),Tariff,Energy (kWh),Cost\n";
    const rows = history.map(h => 
      `${h.timestamp},${h.voltage},${h.current},${h.power},${h.time},${h.tariff},${h.energy?.toFixed(3) || ''},${h.cost?.toFixed(2) || ''}`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "electrical_calculations.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  return (
    <div className="min-h-screen font-sans text-slate-800 dark:text-slate-200 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Electrical Engineering Calculator
          </h1>
          <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
        </header>
        
        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Calculation Cards Column */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
            <CalculatorCard title="Calculate Power (P = V × I)" mode={CalculatorMode.Power} state={state} onInputChange={handleInputChange} />
            <CalculatorCard title="Calculate Voltage (V = P / I)" mode={CalculatorMode.Voltage} state={state} onInputChange={handleInputChange} />
            <CalculatorCard title="Calculate Current (I = P / V)" mode={CalculatorMode.Current} state={state} onInputChange={handleInputChange} />
            <CalculatorCard title="Energy & Cost" mode={CalculatorMode.Energy} state={state} onInputChange={handleInputChange} />
          </div>

          {/* Results and Actions Column */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md">
              <h2 className="text-xl font-semibold mb-4 text-slate-900 dark:text-white">Analysis Chart</h2>
              <div ref={chartRef} className="bg-white dark:bg-slate-800 p-2">
                 <EnergyChart energy={state.energy} cost={state.cost} />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md space-y-4">
              <h2 className="text-xl font-semibold mb-2 text-slate-900 dark:text-white">Actions</h2>
              <div className="flex flex-col space-y-3">
                <Button onClick={addToHistory} disabled={!state.energy && !state.cost}>Save Calculation</Button>
                <Button onClick={downloadChart}>Download Chart as PNG</Button>
                <Button onClick={exportCSV}>Export History as CSV</Button>
                <Button onClick={resetAll} variant="secondary">Reset All</Button>
              </div>
            </div>
            
             <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md">
                <h2 className="text-xl font-semibold mb-4 text-slate-900 dark:text-white">Recent Calculations</h2>
                {history.length > 0 ? (
                    <ul className="space-y-2 text-sm">
                        {history.map((h, i) => (
                            <li key={i} className="p-2 bg-slate-100 dark:bg-slate-700 rounded">
                                Power: {h.power || 'N/A'}W, Time: {h.time || 'N/A'}h, Energy: {h.energy?.toFixed(2) || 'N/A'}kWh, Cost: ${h.cost?.toFixed(2) || 'N/A'}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-slate-500 dark:text-slate-400">No saved calculations yet.</p>
                )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
