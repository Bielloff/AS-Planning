export interface ExcelData {
  [key: string]: any;
}

export interface ProcessedFile {
  name: string;
  data: ExcelData[];
}

export interface ProcessingResult {
  files: ProcessedFile[];
  summary: string[];
}

export type ProcessingMode = 'divisao-especial' | 'divisao-nvscnpj' | 'unificador-especial';