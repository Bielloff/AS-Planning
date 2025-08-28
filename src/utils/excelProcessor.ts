import * as XLSX from 'xlsx';
import { ExcelData, ProcessedFile, ProcessingResult } from '../types';

export class ExcelProcessor {
  // Divisão do Especial
  static processDivisaoEspecial(data: ExcelData[], fileName: string): ProcessingResult {
    const files: ProcessedFile[] = [];
    const summary: string[] = [];

    // Separar CPF de CNPJ
    const cpfData = data.filter(row => {
      const cpfCnpj = String(row['CPF/CNPJ'] || '');
      return cpfCnpj.length < 12;
    });

    const cnpjData = data.filter(row => {
      const cpfCnpj = String(row['CPF/CNPJ'] || '');
      return cpfCnpj.length >= 12;
    });

    if (cpfData.length > 0) {
      files.push({ name: `${fileName}_CPF.xlsx`, data: cpfData });
      summary.push(`CPFs separados: ${cpfData.length} registros`);
    }

    // Dividir por UF
    const gruposPorUF = this.groupBy(cnpjData, 'UF');
    
    for (const [uf, grupo] of Object.entries(gruposPorUF)) {
      files.push({ name: `${uf}.xlsx`, data: grupo });
      summary.push(`${uf}: ${grupo.length} registros`);
    }

    // Processamento específico por estado
    this.processarSP(gruposPorUF, files, summary);
    this.processarPR(gruposPorUF, files, summary);
    this.processarRJ(gruposPorUF, files, summary);
    this.processarPB_PI_RN(gruposPorUF, files, summary);
    this.processarSC(gruposPorUF, files, summary);
    this.unificarSC_PR(files, summary);

    return { files, summary };
  }

  // Divisão NVSCNPJ
  static processDivisaoNVSCNPJ(data: ExcelData[], fileName: string): ProcessingResult {
    const files: ProcessedFile[] = [];
    const summary: string[] = [];

    // Dividir por UF
    const gruposPorUF = this.groupBy(data, 'UF');
    
    for (const [uf, grupo] of Object.entries(gruposPorUF)) {
      files.push({ name: `${uf}.xlsx`, data: grupo });
      summary.push(`${uf}: ${grupo.length} registros`);
    }

    // Processamento específico
    this.processarSP_NVSCNPJ(gruposPorUF, files, summary);
    this.processarPR_NVSCNPJ(gruposPorUF, files, summary);
    this.processarRJ_NVSCNPJ(gruposPorUF, files, summary);
    this.processarPB_NVSCNPJ(gruposPorUF, files, summary);
    this.processarSC_NVSCNPJ(gruposPorUF, files, summary);

    return { files, summary };
  }

  // Unificador do Especial
  static processUnificadorEspecial(files: File[]): Promise<ProcessingResult> {
    return new Promise((resolve, reject) => {
      const allData: ExcelData[] = [];
      const summary: string[] = [];
      let processedFiles = 0;

      files.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = new Uint8Array(e.target?.result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: 'array' });
            const worksheet = workbook.Sheets[workbook.SheetNames[0]];
            const jsonData = XLSX.utils.sheet_to_json(worksheet);

            // Mapear colunas automaticamente
            const mappedData = this.mapearColunas(jsonData);
            allData.push(...mappedData);
            summary.push(`${file.name}: ${mappedData.length} registros processados`);

            processedFiles++;
            if (processedFiles === files.length) {
              // Reorganizar colunas na ordem final
              const colunasFinais = ['TELEFONE', 'CPF/CNPJ', 'NOME', 'BAIRRO', 'CIDADE', 'UF', 'CEP'];
              const dadosOrganizados = allData.map(row => {
                const novaRow: any = {};
                colunasFinais.forEach(col => {
                  if (row[col] !== undefined) {
                    novaRow[col] = row[col];
                  }
                });
                return novaRow;
              });

              const result: ProcessingResult = {
                files: [{ name: 'planilha_unificada.xlsx', data: dadosOrganizados }],
                summary: [...summary, `Total unificado: ${dadosOrganizados.length} registros`]
              };
              resolve(result);
            }
          } catch (error) {
            reject(error);
          }
        };
        reader.readAsArrayBuffer(file);
      });
    });
  }

  private static mapearColunas(data: any[]): ExcelData[] {
    if (data.length === 0) return [];

    const categorias = {
      'TELEFONE': [
        'tel', 'telefone', 'fone', 'cel', 'celular', 'contact', 'contato',
        'phone', 'celular1', 'celular2', 'telefone1', 'telefone2', 'tel_cel',
        'mobile', 'celular_1', 'telefone_fixo', 'fixo', 'telefone_comercial',
        'telefone_residencial', 'telefone_celular', 'telefone1_celular',
        'fone1', 'fone2', 'tel_residencial', 'tel_celular', 'num_telefone1',
        'tel_comercial', 'num_telefone2', 'num_telefone3', 'telefones'
      ],
      'CPF/CNPJ': [
        'cpf', 'cnpj', 'documento', 'cpf/cnpj', 'doc', 'identificacao', 'id',
        'identidade', 'rg', 'inscricao', 'inscricao_estadual', 'numero_documento',
        'num_doc', 'cpf_cnpj', 'cpf_cnpj_cliente', 'numero_cpf', 'numero_cnpj',
        'cpf_cnpj_responsavel', 'cpf_cliente'
      ],
      'NOME': [
        'nome', 'name', 'nome completo', 'cliente', 'razao_social', 'razao social',
        'nome_fantasia', 'contato_nome', 'representante', 'nome_cliente',
        'nome_contato', 'nome_do_cliente', 'nome_responsavel', 'nome_usuario',
        'nome_representante'
      ],
      'BAIRRO': [
        'bairro', 'district', 'regiao', 'bairro_nome', 'bairro_distrito',
        'bairro_cliente', 'bairro_residencial', 'bairro_localidade'
      ],
      'CIDADE': [
        'cidade', 'city', 'municipio', 'município', 'cidade_nome', 'localidade',
        'cidade_cliente', 'municipio_cliente'
      ],
      'UF': [
        'uf', 'estado', 'state', 'estado_sigla', 'sigla', 'uf_cliente',
        'uf_estado', 'uf_sigla'
      ],
      'CEP': [
        'cep', 'codigo postal', 'postal', 'zipcode', 'codigo_postal', 'codigo',
        'cep_', 'cep_cliente', 'cep_residencial', 'cep_postal'
      ]
    };

    const colunas = Object.keys(data[0]);
    const mapeamento: { [key: string]: string } = {};

    colunas.forEach(col => {
      const colLower = col.toLowerCase().trim();
      const colClean = colLower.replace(/\d+/g, '').trim();

      for (const [categoria, palavras] of Object.entries(categorias)) {
        for (const palavra of palavras) {
          if (colClean.includes(palavra)) {
            mapeamento[col] = categoria;
            break;
          }
        }
        if (mapeamento[col]) break;
      }
    });

    return data.map(row => {
      const novaRow: any = {};
      Object.entries(row).forEach(([key, value]) => {
        const novaChave = mapeamento[key] || key;
        novaRow[novaChave] = value;
      });
      return novaRow;
    });
  }

  private static groupBy(data: ExcelData[], key: string): { [key: string]: ExcelData[] } {
    return data.reduce((groups, item) => {
      const group = item[key] || 'SEM_UF';
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(item);
      return groups;
    }, {} as { [key: string]: ExcelData[] });
  }

  private static processarSP(grupos: { [key: string]: ExcelData[] }, files: ProcessedFile[], summary: string[]) {
    const spData = grupos['SP'];
    if (!spData) return;

    const cidadesDesejadas = ['CAMPINAS', 'RIBEIRAO PRETO', 'SAO CARLOS', 'ARARAQUARA', 'SERTAOZINHO'];
    const spRC = spData.filter(row => cidadesDesejadas.includes(row['CIDADE']));
    const spRestante = spData.filter(row => !cidadesDesejadas.includes(row['CIDADE']));

    if (spRC.length > 0) {
      files.push({ name: 'SP-R-C.xlsx', data: spRC });
      summary.push(`SP-R-C: ${spRC.length} registros`);
    }

    // Atualizar arquivo SP original
    const spIndex = files.findIndex(f => f.name === 'SP.xlsx');
    if (spIndex !== -1) {
      files[spIndex].data = spRestante;
    }
  }

  private static processarSP_NVSCNPJ(grupos: { [key: string]: ExcelData[] }, files: ProcessedFile[], summary: string[]) {
    const spData = grupos['SP'];
    if (!spData) return;

    const cidadesGabriel = ['CAMPINAS', 'LIMEIRA', 'ARARAS', 'PIRACICABA'];
    const cidadesRC = ['RIBEIRAO PRETO', 'SAO CARLOS', 'ARARAQUARA', 'SERTAOZINHO'];

    const spGabriel = spData.filter(row => cidadesGabriel.includes(row['Municipio'] || row['CIDADE']));
    const spRC = spData.filter(row => cidadesRC.includes(row['Municipio'] || row['CIDADE']));
    const spRestante = spData.filter(row => 
      !cidadesGabriel.includes(row['Municipio'] || row['CIDADE']) && 
      !cidadesRC.includes(row['Municipio'] || row['CIDADE'])
    );

    if (spGabriel.length > 0) {
      files.push({ name: 'SP-Gabriel.xlsx', data: spGabriel });
      summary.push(`SP-Gabriel: ${spGabriel.length} registros`);
    }

    if (spRC.length > 0) {
      files.push({ name: 'SP-R-C.xlsx', data: spRC });
      summary.push(`SP-R-C: ${spRC.length} registros`);
    }

    // Atualizar arquivo SP original
    const spIndex = files.findIndex(f => f.name === 'SP.xlsx');
    if (spIndex !== -1) {
      files[spIndex].data = spRestante;
    }
  }

  private static processarPR(grupos: { [key: string]: ExcelData[] }, files: ProcessedFile[], summary: string[]) {
    const prData = grupos['PR'];
    if (!prData) return;

    const dddsDesejados = ['41', '42', '46'];
    const prDDD = prData.filter(row => {
      const telefone = String(row['TELEFONE'] || '');
      return dddsDesejados.includes(telefone.substring(0, 2));
    });
    const prRestante = prData.filter(row => {
      const telefone = String(row['TELEFONE'] || '');
      return !dddsDesejados.includes(telefone.substring(0, 2));
    });

    if (prDDD.length > 0) {
      files.push({ name: 'PR-DDD-41-42-46.xlsx', data: prDDD });
      summary.push(`PR-DDD-41-42-46: ${prDDD.length} registros`);
    }

    if (prRestante.length > 0) {
      files.push({ name: 'PR-DDD-43-45.xlsx', data: prRestante });
      summary.push(`PR-DDD-43-45: ${prRestante.length} registros`);
    }
  }

  private static processarPR_NVSCNPJ(grupos: { [key: string]: ExcelData[] }, files: ProcessedFile[], summary: string[]) {
    const prData = grupos['PR'];
    if (!prData) return;

    const dddsDesejados = ['41', '42', '46'];
    const prDDD = prData.filter(row => {
      const telefone = String(row['Telefones'] || row['TELEFONE'] || '');
      return dddsDesejados.includes(telefone.substring(0, 2));
    });
    const prRestante = prData.filter(row => {
      const telefone = String(row['Telefones'] || row['TELEFONE'] || '');
      return !dddsDesejados.includes(telefone.substring(0, 2));
    });

    if (prDDD.length > 0) {
      files.push({ name: 'PR-DDD-41-42-46.xlsx', data: prDDD });
      summary.push(`PR-DDD-41-42-46: ${prDDD.length} registros`);
    }

    if (prRestante.length > 0) {
      files.push({ name: 'PR-DDD-43-45.xlsx', data: prRestante });
      summary.push(`PR-DDD-43-45: ${prRestante.length} registros`);
    }
  }

  private static processarRJ(grupos: { [key: string]: ExcelData[] }, files: ProcessedFile[], summary: string[]) {
    const rjData = grupos['RJ'];
    if (!rjData) return;

    const rj21 = rjData.filter(row => {
      const telefone = String(row['TELEFONE'] || '');
      return telefone.substring(0, 2) === '21';
    });
    const rjOutros = rjData.filter(row => {
      const telefone = String(row['TELEFONE'] || '');
      return telefone.substring(0, 2) !== '21';
    });

    if (rj21.length > 0) {
      files.push({ name: 'RJ-DDD-21.xlsx', data: rj21 });
      summary.push(`RJ-DDD-21: ${rj21.length} registros`);
    }

    if (rjOutros.length > 0) {
      files.push({ name: 'RJ-DDD-22-24.xlsx', data: rjOutros });
      summary.push(`RJ-DDD-22-24: ${rjOutros.length} registros`);
    }
  }

  private static processarRJ_NVSCNPJ(grupos: { [key: string]: ExcelData[] }, files: ProcessedFile[], summary: string[]) {
    const rjData = grupos['RJ'];
    if (!rjData) return;

    const rj21 = rjData.filter(row => {
      const telefone = String(row['Telefones'] || row['TELEFONE'] || '');
      return telefone.substring(0, 2) === '21';
    });
    const rjOutros = rjData.filter(row => {
      const telefone = String(row['Telefones'] || row['TELEFONE'] || '');
      return telefone.substring(0, 2) !== '21';
    });

    if (rj21.length > 0) {
      files.push({ name: 'RJ-DDD-21.xlsx', data: rj21 });
      summary.push(`RJ-DDD-21: ${rj21.length} registros`);
    }

    if (rjOutros.length > 0) {
      files.push({ name: 'RJ-DDD-22-24.xlsx', data: rjOutros });
      summary.push(`RJ-DDD-22-24: ${rjOutros.length} registros`);
    }
  }

  private static processarPB_PI_RN(grupos: { [key: string]: ExcelData[] }, files: ProcessedFile[], summary: string[]) {
    const piData = grupos['PI'] || [];
    const rnData = grupos['RN'] || [];
    const pbData = grupos['PB'] || [];

    const uniao = [...piData, ...rnData, ...pbData];
    if (uniao.length === 0) return;

    // Embaralhar dados (simulando random_state=42)
    const embaralhado = this.shuffleArray([...uniao]);
    
    const metade = Math.floor(embaralhado.length / 2);
    const pbJ = embaralhado.slice(0, metade);
    const pbC = embaralhado.slice(metade);

    if (pbJ.length > 0) {
      files.push({ name: 'PB_J.xlsx', data: pbJ });
      summary.push(`PB_J: ${pbJ.length} registros`);
    }

    if (pbC.length > 0) {
      files.push({ name: 'PB_C.xlsx', data: pbC });
      summary.push(`PB_C: ${pbC.length} registros`);
    }
  }

  private static processarPB_NVSCNPJ(grupos: { [key: string]: ExcelData[] }, files: ProcessedFile[], summary: string[]) {
    const pbData = grupos['PB'];
    if (!pbData) return;

    const pbJ = pbData.filter(row => {
      const cidade = row['Municipio'] || row['CIDADE'] || '';
      return cidade === 'JOAO PESSOA';
    });
    const pbC = pbData.filter(row => {
      const cidade = row['Municipio'] || row['CIDADE'] || '';
      return cidade !== 'JOAO PESSOA';
    });

    if (pbJ.length > 0) {
      files.push({ name: 'PB_J.xlsx', data: pbJ });
      summary.push(`PB_J: ${pbJ.length} registros`);
    }

    if (pbC.length > 0) {
      files.push({ name: 'PB_C.xlsx', data: pbC });
      summary.push(`PB_C: ${pbC.length} registros`);
    }
  }

  private static processarSC(grupos: { [key: string]: ExcelData[] }, files: ProcessedFile[], summary: string[]) {
    const scData = grupos['SC'];
    if (!scData) return;

    const sc47 = scData.filter(row => {
      const telefone = String(row['TELEFONE'] || '');
      return telefone.substring(0, 2) === '47';
    });
    const scOutros = scData.filter(row => {
      const telefone = String(row['TELEFONE'] || '');
      return telefone.substring(0, 2) !== '47';
    });

    if (sc47.length > 0) {
      files.push({ name: 'SC-DDD-47.xlsx', data: sc47 });
      summary.push(`SC-DDD-47: ${sc47.length} registros`);
    }

    if (scOutros.length > 0) {
      files.push({ name: 'SC-OUTROS-DDDs.xlsx', data: scOutros });
      summary.push(`SC-OUTROS-DDDs: ${scOutros.length} registros`);
    }
  }

  private static processarSC_NVSCNPJ(grupos: { [key: string]: ExcelData[] }, files: ProcessedFile[], summary: string[]) {
    const scData = grupos['SC'];
    if (!scData) return;

    const sc47 = scData.filter(row => {
      const telefone = String(row['Telefones'] || row['TELEFONE'] || '');
      return telefone.substring(0, 2) === '47';
    });
    const scOutros = scData.filter(row => {
      const telefone = String(row['Telefones'] || row['TELEFONE'] || '');
      return telefone.substring(0, 2) !== '47';
    });

    if (sc47.length > 0) {
      files.push({ name: 'SC-DDD-47.xlsx', data: sc47 });
      summary.push(`SC-DDD-47: ${sc47.length} registros`);
    }

    if (scOutros.length > 0) {
      files.push({ name: 'SC-OUTROS-DDDs.xlsx', data: scOutros });
      summary.push(`SC-OUTROS-DDDs: ${scOutros.length} registros`);
    }
  }

  private static unificarSC_PR(files: ProcessedFile[], summary: string[]) {
    const sc47 = files.find(f => f.name === 'SC-DDD-47.xlsx');
    const pr414246 = files.find(f => f.name === 'PR-DDD-41-42-46.xlsx');

    if (sc47 && pr414246) {
      const unificado = [...sc47.data, ...pr414246.data];
      files.push({ name: 'SC-PR-DDD41-42-46-47.xlsx', data: unificado });
      summary.push(`SC-PR-DDD41-42-46-47: ${unificado.length} registros unificados`);
    }
  }

  private static shuffleArray(array: any[]): any[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  static async readExcelFile(file: File): Promise<ExcelData[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const worksheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          resolve(jsonData);
        } catch (error) {
          reject(error);
        }
      };
      reader.readAsArrayBuffer(file);
    });
  }

  static createExcelFile(data: ExcelData[], fileName: string): Blob {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
}