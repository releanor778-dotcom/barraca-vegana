import { parseString } from 'xml2js';

interface ProdutoNFe {
  sku: string;
  descricao: string;
  qtd: number;
  custoUnit: number;
  dtEntrada: Date;
  lote?: string;
}

interface NFeData {
  produtos: ProdutoNFe[];
  numero: string;
  dataEmissao: Date;
  fornecedor: string;
  valorTotal: number;
}

interface NFeJson {
  nfeProc?: {
    NFe?: {
      infNFe: {
        ide?: {
          nNF?: string;
          dhEmi?: string;
        };
        emit?: {
          xNome?: string;
        };
        det?: any | any[];
        total?: {
          ICMSTot?: {
            vNF?: string;
          };
        };
      };
    };
  };
  NFe?: {
    infNFe: {
      ide?: {
        nNF?: string;
        dhEmi?: string;
      };
      emit?: {
        xNome?: string;
      };
      det?: any | any[];
      total?: {
        ICMSTot?: {
          vNF?: string;
        };
      };
    };
  };
}

export class NFeParserReal {
  async parse(xml: string): Promise<ProdutoNFe[]> {
    return new Promise((resolve, reject) => {
      parseString(xml, { explicitArray: false, ignoreAttrs: false }, (err: Error | null, result: NFeJson) => {
        if (err) {
          reject(new Error(`Erro ao parsear XML: ${err.message}`));
          return;
        }

        try {
          const produtos = this.extrairProdutos(result);
          resolve(produtos);
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  private extrairProdutos(nfeJson: NFeJson): ProdutoNFe[] {
    const produtos: ProdutoNFe[] = [];
    
    // Encontrar a estrutura correta da NFe
    const nfeProc = nfeJson.nfeProc || nfeJson;
    const nfe = nfeProc.NFe || nfeJson.NFe;
    
    if (!nfe || !nfe.infNFe) {
      throw new Error('Estrutura de NFe inválida');
    }

    const infNFe = nfe.infNFe;
    const dataEmissao = new Date(infNFe.ide?.dhEmi || new Date());
    
    // Processar produtos
    const det = infNFe.det;
    if (!det) {
      return produtos;
    }

    // Garantir que det seja um array
    const detArray = Array.isArray(det) ? det : [det];

    for (const item of detArray) {
      if (item.prod) {
        const prod = item.prod;
        
        // Extrair informações do produto
        const sku = prod.cProd || prod.cEAN || 'SEM_CODIGO';
        const descricao = prod.xProd || 'PRODUTO SEM DESCRICAO';
        const qtd = parseFloat(prod.qCom || '0');
        const vUnCom = parseFloat(prod.vUnCom || '0');
        const vProd = parseFloat(prod.vProd || '0');
        
        // Calcular custo unitário (pode ser vUnCom ou vProd/qtd)
        let custoUnit = vUnCom;
        if (custoUnit === 0 && qtd > 0) {
          custoUnit = vProd / qtd;
        }

        produtos.push({
          sku: sku.toString(),
          descricao: descricao.toString(),
          qtd: qtd,
          custoUnit: custoUnit,
          dtEntrada: dataEmissao,
          lote: this.gerarLote(dataEmissao)
        });
      }
    }

    return produtos;
  }

  private gerarLote(data: Date): string {
    return `L${data.getFullYear()}${String(data.getMonth() + 1).padStart(2, '0')}${String(data.getDate()).padStart(2, '0')}`;
  }

  // Método para debug - extrair informações completas da NFe
  async parseCompleto(xml: string): Promise<NFeData> {
    return new Promise((resolve, reject) => {
      parseString(xml, { explicitArray: false, ignoreAttrs: false }, (err: Error | null, result: NFeJson) => {
        if (err) {
          reject(new Error(`Erro ao parsear XML: ${err.message}`));
          return;
        }

        try {
          const nfeProc = result.nfeProc || result;
          const nfe = nfeProc?.NFe || result?.NFe;
          
          if (!nfe || !nfe.infNFe) {
            throw new Error('Estrutura de NFe inválida');
          }
          
          const infNFe = nfe.infNFe;
          const produtos = this.extrairProdutos(result);
          
          const nfeData: NFeData = {
            produtos,
            numero: infNFe.ide?.nNF || '0',
            dataEmissao: new Date(infNFe.ide?.dhEmi || new Date()),
            fornecedor: infNFe.emit?.xNome || 'FORNECEDOR NAO IDENTIFICADO',
            valorTotal: parseFloat(infNFe.total?.ICMSTot?.vNF || '0')
          };

          resolve(nfeData);
        } catch (error) {
          reject(error);
        }
      });
    });
  }
}
