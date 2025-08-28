import React from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

interface ProcessingStatusProps {
  isProcessing: boolean;
  error: string | null;
}

export const ProcessingStatus: React.FC<ProcessingStatusProps> = ({
  isProcessing,
  error,
}) => {
  if (!isProcessing && !error) return null;

  return (
    <div className="mb-6">
      {isProcessing && (
        <div className="flex items-center justify-center p-6 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
          <Loader2 className="w-6 h-6 text-blue-600 dark:text-blue-400 animate-spin mr-3" />
          <span className="text-blue-700 dark:text-blue-300 font-medium">
            Processando planilhas...
          </span>
        </div>
      )}

      {error && (
        <div className="flex items-center p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-3 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-red-800 dark:text-red-300">
              Erro no processamento
            </h4>
            <p className="text-sm text-red-700 dark:text-red-400 mt-1">
              {error}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};