import React from 'react';
import { ProcessingMode } from '../types';
import { FileSpreadsheet, Merge, Split } from 'lucide-react';

interface ProcessingModeSelectorProps {
  selectedMode: ProcessingMode;
  onModeChange: (mode: ProcessingMode) => void;
}

export const ProcessingModeSelector: React.FC<ProcessingModeSelectorProps> = ({
  selectedMode,
  onModeChange,
}) => {
  const modes = [
    {
      id: 'divisao-especial' as ProcessingMode,
      title: 'Divisão do Especial',
      description: 'Separa CPF/CNPJ e divide por UF com regras específicas',
      icon: Split,
    },
    {
      id: 'divisao-nvscnpj' as ProcessingMode,
      title: 'Divisão NVSCNPJ',
      description: 'Divisão por UF com regras específicas para novos CNPJs',
      icon: FileSpreadsheet,
    },
    {
      id: 'unificador-especial' as ProcessingMode,
      title: 'Unificador do Especial',
      description: 'Unifica múltiplas planilhas em uma única com mapeamento automático',
      icon: Merge,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {modes.map((mode) => {
        const Icon = mode.icon;
        const isSelected = selectedMode === mode.id;
        
        return (
          <button
            key={mode.id}
            onClick={() => onModeChange(mode.id)}
            className={`p-6 rounded-xl border-2 transition-all duration-200 text-left ${
              isSelected
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-400'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800'
            }`}
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className={`p-2 rounded-lg ${
                isSelected 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
              }`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className={`font-semibold ${
                isSelected 
                  ? 'text-blue-700 dark:text-blue-300' 
                  : 'text-gray-900 dark:text-white'
              }`}>
                {mode.title}
              </h3>
            </div>
            <p className={`text-sm ${
              isSelected 
                ? 'text-blue-600 dark:text-blue-400' 
                : 'text-gray-600 dark:text-gray-400'
            }`}>
              {mode.description}
            </p>
          </button>
        );
      })}
    </div>
  );
};