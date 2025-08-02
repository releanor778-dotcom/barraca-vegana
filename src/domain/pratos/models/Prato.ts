/**
 * Modelo que representa um prato da barraca vegana.
 * 
 * Regras de negócio:
 * - O custo real é calculado baseado na média ponderada dos custos dos ingredientes.
 * - O preço de venda é calculado aplicando uma margem sobre o custo real.
 * - A margem padrão é de 35% (configurável).
 */
export class Prato {
  constructor(
    /** Identificador único do prato */
    public readonly id: string,
    /** Nome do prato (deve ser único) */
    public readonly nome: string,
    /** Lista de ingredientes com suas quantidades */
    public readonly receita: { sku: string; qtd: number }[],
    /** Custo real calculado do prato */
    public readonly custoReal: number,
    /** Preço de venda calculado com margem */
    public readonly precoVenda: number,
    /** Margem aplicada sobre o custo real (padrão 35%) */
    public readonly margem: number
  ) {}

  static fromPrisma(data: any): Prato {
    return new Prato(
      data.id,
      data.nome,
      data.receita,
      data.custoReal,
      data.precoVenda,
      data.margem
    );
  }

  toPrisma(): any {
    return {
      id: this.id,
      nome: this.nome,
      receita: this.receita,
      custoReal: this.custoReal,
      precoVenda: this.precoVenda,
      margem: this.margem
    };
  }
}
