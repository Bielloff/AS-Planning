import React, { useCallback } from 'react';
import { Upload, File, X } from 'lucide-react';
import { ProcessingMode } from '../types';

interface FileUploadProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  mode: ProcessingMode;
  isProcessing: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  files,
  onFilesChange,
  mode,
  isProcessing,
}) => {
  const isMultipleMode = mode === 'unificador-especial';

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      file => file.name.endsWith('.xlsx') || file.name.endsWith('.xls')
    );
    
    if (isMultipleMode) {
      onFilesChange([...files, ...droppedFiles]);
    } else {
      onFilesChange(droppedFiles.slice(0, 1));
    }
  }, [files, onFilesChange, isMultipleMode]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    
    if (isMultipleMode) {
      onFilesChange([...files, ...selectedFiles]);
    } else {
      onFilesChange(selectedFiles.slice(0, 1));
    }
  };

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    onFilesChange(newFiles);
  };

  return (
    <div className="space-y-4">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
          isProcessing
            ? 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50'
            : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 bg-white dark:bg-gray-800'
        }`}
      >
        <Upload className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          {isMultipleMode ? 'Arraste múltiplas planilhas aqui' : 'Arraste sua planilha aqui'}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          {isMultipleMode 
            ? 'Ou clique para selecionar múltiplos arquivos Excel (.xlsx, .xls)'
            : 'Ou clique para selecionar um arquivo Excel (.xlsx, .xls)'
          }
        </p>
        <input
          type="file"
          accept=".xlsx,.xls"
          multiple={isMultipleMode}
          onChange={handleFileInput}
          disabled={isProcessing}
          className="hidden"
          id="file-input"
        />
        <label
          htmlFor="file-input"
          className={`inline-flex items-center px-6 py-3 rounded-lg font-medium transition-colors duration-200 cursor-pointer ${
            isProcessing
              ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          Selecionar {isMultipleMode ? 'Arquivos' : 'Arquivo'}
        </label>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-gray-900 dark:text-white">
            Arquivos selecionados ({files.length}):
          </h4>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <File className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {file.name}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    ({(file.size / 1024).toFixed(1)} KB)
                  </span>
                </div>
                {!isProcessing && (
                  <button
                    onClick={() => removeFile(index)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors duration-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};