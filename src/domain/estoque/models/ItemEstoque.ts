export class ItemEstoque {
  constructor(
    public readonly sku: string,
    public readonly descricao: string,
    public readonly qtd: number,
    public readonly custoUnit: number,
    public readonly dtEntrada: Date,
    public readonly lote?: string
  ) {}

  static fromPrisma(data: any): ItemEstoque {
    return new ItemEstoque(
      data.sku,
      data.descricao,
      data.qtd,
      data.custoUnit,
      data.dtEntrada,
      data.lote
    );
  }

  toPrisma(): any {
    return {
      sku: this.sku,
      descricao: this.descricao,
      qtd: this.qtd,
      custoUnit: this.custoUnit,
      dtEntrada: this.dtEntrada,
      lote: this.lote
    };
  }
}
