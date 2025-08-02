export interface ItemEstoque {
  sku: string;
  descricao: string;
  qtd: number;
  custoUnit: number;
  dtEntrada: Date;
  lote?: string;
}

export interface Prato {
  id: string;
  nome: string;
  receita: Ingrediente[];
  custoReal: number;
  precoVenda: number;
  margem: number;
}

export interface Ingrediente {
  sku: string;
  qtd: number;
}

export interface NFeProduto {
  cProd: string;
  xProd: string;
  qCom: number;
  vProd: number;
}

export interface NFeDetalhe {
  nItem: number;
  prod: NFeProduto;
}

export interface NFe {
  infNFe: {
    det: NFeDetalhe[];
  };
}

export interface NFeProcessada {
  nfeProc: {
    NFe: NFe;
  };
}

export interface ApiCustoResponse {
  custo_real: number;
  preco_venda: number;
}

export interface BusinessError {
  code: string;
  message: string;
  details?: any;
}
