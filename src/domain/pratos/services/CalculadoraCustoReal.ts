import { PrismaClient } from '@prisma/client';
import { Prato } from '../models/Prato';

export class CalculadoraCustoReal {
  constructor(private readonly prisma: PrismaClient) {}

  async calcularCustoReal(prato: Prato): Promise<number> {
    let custoTotal = 0;

    // Parse JSON string to array if needed
    const receita = typeof prato.receita === 'string' ? JSON.parse(prato.receita) : prato.receita;

    for (const ingrediente of receita) {
      const itemEstoque = await this.prisma.estoque.findUnique({
        where: { sku: ingrediente.sku }
      });

      if (!itemEstoque) {
        throw new Error(`Item ${ingrediente.sku} não encontrado no estoque`);
      }

      // Convert Decimal to number for calculation
      const qtd = Number(ingrediente.qtd);
      const custoUnit = Number(itemEstoque.custoUnit);
      const custoIngrediente = qtd * custoUnit;
      custoTotal += custoIngrediente;
    }

    // Atualizar o custo real no banco de dados
    await this.prisma.prato.update({
      where: { id: prato.id },
      data: { custoReal: custoTotal }
    });

    return custoTotal;
  }
}
