import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { ProcessedFile } from '../types';
import { ExcelProcessor } from './excelProcessor';

export class DownloadManager {
  static async downloadAllFiles(files: ProcessedFile[], zipName: string = 'planilhas_processadas.zip') {
    const zip = new JSZip();

    // Adicionar cada arquivo ao ZIP
    files.forEach(file => {
      const excelBlob = ExcelProcessor.createExcelFile(file.data, file.name);
      zip.file(file.name, excelBlob);
    });

    // Gerar e baixar o ZIP
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    saveAs(zipBlob, zipName);
  }

  static downloadSingleFile(file: ProcessedFile) {
    const excelBlob = ExcelProcessor.createExcelFile(file.data, file.name);
    saveAs(excelBlob, file.name);
  }
}