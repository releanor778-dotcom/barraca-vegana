import { PrismaClient } from '@prisma/client';
import { NFeParserReal } from '../../../infra/xml/parsers/NFeParserReal';
import { NFeAdapter } from '../services/NFeAdapter';

export class AtualizarEstoquePorXml {
  private readonly parser: NFeParserReal;

  constructor(private readonly prisma: PrismaClient) {
    this.parser = new NFeParserReal();
  }

  async execute(xml: string): Promise<void> {
    try {
      const produtos = await this.parser.parse(xml);
      const itensEstoque = NFeAdapter.adaptarProdutosParaItensEstoque(produtos);
      
      for (const item of itensEstoque) {
        await this.prisma.estoque.upsert({
          where: { sku: item.sku },
          update: {
            qtd: {
              increment: item.qtd
            },
            custoUnit: item.custoUnit,
            dtEntrada: item.dtEntrada,
            lote: item.lote,
            descricao: item.descricao
          },
          create: {
            sku: item.sku,
            descricao: item.descricao,
            qtd: item.qtd,
            custoUnit: item.custoUnit,
            dtEntrada: item.dtEntrada,
            lote: item.lote
          }
        });
      }
    } catch (error) {
      console.error('Erro ao processar NFe:', error);
      throw new Error(`Falha ao importar NFe: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  }

  async executeCompleto(xml: string) {
    return await this.parser.parseCompleto(xml);
  }
}
