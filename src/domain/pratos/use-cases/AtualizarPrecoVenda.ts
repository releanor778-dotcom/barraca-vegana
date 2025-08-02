import { PrismaClient } from '@prisma/client';
import { Prato } from '../models/Prato';

export class AtualizarPrecoVenda {
  constructor(private readonly prisma: PrismaClient) {}

  async execute(prato: Prato): Promise<void> {
    if (!prato.custoReal) {
      throw new Error('Custo real não definido para o prato');
    }

    if (prato.margem === undefined) {
      throw new Error('Margem não definida para o prato');
    }

    const precoVenda = prato.custoReal * (1 + prato.margem);

    await this.prisma.prato.update({
      where: { id: prato.id },
      data: { precoVenda }
    });
  }
}
