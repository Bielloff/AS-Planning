import React from 'react';
import { useState } from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import { Header } from './components/Header';
import { ProcessingModeSelector } from './components/ProcessingModeSelector';
import { FileUpload } from './components/FileUpload';
import { ProcessingStatus } from './components/ProcessingStatus';
import { ProcessingResults } from './components/ProcessingResults';
import { ExcelProcessor } from './utils/excelProcessor';
import { DownloadManager } from './utils/downloadManager';
import { ProcessingMode, ProcessedFile } from './types';

function App() {
  const [selectedMode, setSelectedMode] = useState<ProcessingMode>('divisao-especial');
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<{ files: ProcessedFile[]; summary: string[] }>({
    files: [],
    summary: [],
  });

  const handleProcess = async () => {
    if (files.length === 0) {
      setError('Selecione pelo menos um arquivo para processar');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      let result;

      if (selectedMode === 'unificador-especial') {
        result = await ExcelProcessor.processUnificadorEspecial(files);
      } else {
        // Para modos de divisão, usar apenas o primeiro arquivo
        const data = await ExcelProcessor.readExcelFile(files[0]);
        const fileName = files[0].name.replace(/\.[^/.]+$/, '');

        if (selectedMode === 'divisao-especial') {
          result = ExcelProcessor.processDivisaoEspecial(data, fileName);
        } else {
          result = ExcelProcessor.processDivisaoNVSCNPJ(data, fileName);
        }
      }

      setResults(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido no processamento');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadAll = async () => {
    try {
      await DownloadManager.downloadAllFiles(results.files);
    } catch (err) {
      setError('Erro ao baixar arquivos');
    }
  };

  const handleReset = () => {
    setFiles([]);
    setResults({ files: [], summary: [] });
    setError(null);
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        <Header />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Sistema de Processamento de Planilhas
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Selecione o modo de processamento e faça upload das suas planilhas Excel
            </p>
          </div>

          <ProcessingModeSelector
            selectedMode={selectedMode}
            onModeChange={setSelectedMode}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Upload de Arquivos
                </h3>
                
                <FileUpload
                  files={files}
                  onFilesChange={setFiles}
                  mode={selectedMode}
                  isProcessing={isProcessing}
                />

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={handleProcess}
                    disabled={files.length === 0 || isProcessing}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
                  >
                    {isProcessing ? 'Processando...' : 'Processar Planilhas'}
                  </button>
                  
                  <button
                    onClick={handleReset}
                    disabled={isProcessing}
                    className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200"
                  >
                    Limpar
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <ProcessingStatus isProcessing={isProcessing} error={error} />
              
              <ProcessingResults
                files={results.files}
                summary={results.summary}
                onDownloadAll={handleDownloadAll}
                isProcessing={isProcessing}
              />
            </div>
          </div>
        </main>
      </div>
    </ThemeProvider>
  );
}

export default App;