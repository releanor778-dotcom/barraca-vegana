import { ItemEstoque } from '../models/ItemEstoque';

interface ProdutoNFe {
  sku: string;
  descricao: string;
  qtd: number;
  custoUnit: number;
  dtEntrada: Date;
  lote?: string;
}

export class NFeAdapter {
  static adaptarProdutoParaItemEstoque(produto: ProdutoNFe): ItemEstoque {
    return new ItemEstoque(
      produto.sku,
      produto.descricao,
      produto.qtd,
      produto.custoUnit,
      produto.dtEntrada,
      produto.lote
    );
  }

  static adaptarProdutosParaItensEstoque(produtos: ProdutoNFe[]): ItemEstoque[] {
    return produtos.map(p => this.adaptarProdutoParaItemEstoque(p));
  }
}
