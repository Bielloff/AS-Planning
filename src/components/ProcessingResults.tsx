import React from 'react';
import { Download, FileText, CheckCircle } from 'lucide-react';
import { ProcessedFile } from '../types';
import { DownloadManager } from '../utils/downloadManager';

interface ProcessingResultsProps {
  files: ProcessedFile[];
  summary: string[];
  onDownloadAll: () => void;
  isProcessing: boolean;
}

export const ProcessingResults: React.FC<ProcessingResultsProps> = ({
  files,
  summary,
  onDownloadAll,
  isProcessing,
}) => {
  if (files.length === 0 && !isProcessing) return null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <CheckCircle className="w-6 h-6 text-green-500" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Processamento Concluído
          </h3>
        </div>
        
        {files.length > 0 && (
          <button
            onClick={onDownloadAll}
            disabled={isProcessing}
            className="inline-flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors duration-200"
          >
            <Download className="w-5 h-5 mr-2" />
            Baixar Todos ({files.length})
          </button>
        )}
      </div>

      {/* Resumo do processamento */}
      {summary.length > 0 && (
        <div className="mb-6">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">
            Resumo do Processamento:
          </h4>
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <ul className="space-y-1">
              {summary.map((item, index) => (
                <li key={index} className="text-sm text-gray-700 dark:text-gray-300">
                  • {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Lista de arquivos gerados */}
      {files.length > 0 && (
        <div>
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">
            Arquivos Gerados ({files.length}):
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
              >
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {file.data.length} registros
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => DownloadManager.downloadSingleFile(file)}
                  className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
                  title="Baixar arquivo individual"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};