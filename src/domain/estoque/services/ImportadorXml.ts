import { PrismaClient } from '@prisma/client';
import { ItemEstoque } from '../models/ItemEstoque';
import { NFeParser } from '../../../infra/xml/parsers/NFeParser';

export class ImportadorXml {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly nfeParser: NFeParser
  ) {}

  async importar(xml: string): Promise<void> {
    const produtos = await this.nfeParser.parse(xml);
    
    for (const produto of produtos) {
      await this.prisma.estoque.upsert({
        where: { sku: produto.sku },
        update: {
          qtd: {
            increment: produto.qtd
          },
          custoUnit: produto.custoUnit,
          dtEntrada: produto.dtEntrada,
          lote: produto.lote
        },
        create: {
          sku: produto.sku,
          descricao: produto.descricao,
          qtd: produto.qtd,
          custoUnit: produto.custoUnit,
          dtEntrada: produto.dtEntrada,
          lote: produto.lote
        }
      });
    }
  }
}
