import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AtualizarPrecoVenda } from '../../../../domain/pratos/use-cases/AtualizarPrecoVenda';
import { PrismaClient } from '@prisma/client';

describe('AtualizarPrecoVenda', () => {
  let prisma: PrismaClient;
  let sut: AtualizarPrecoVenda;
  let wrapFalafel: any;

  beforeEach(async () => {
    prisma = new PrismaClient();
    sut = new AtualizarPrecoVenda(prisma);

    // Limpar banco de dados antes de cada teste
    await prisma.prato.deleteMany();
    await prisma.estoque.deleteMany();

    // Criar estoque necessário com UPSERT para evitar violações
    await prisma.estoque.upsert({
      where: { sku: 'GR1' },
      update: {},
      create: { sku: 'GR1', descricao: 'Grão de Bico', qtd: 100, custoUnit: 5, dtEntrada: new Date() }
    });
    await prisma.estoque.upsert({
      where: { sku: 'CE1' },
      update: {},
      create: { sku: 'CE1', descricao: 'Cebola', qtd: 50, custoUnit: 2, dtEntrada: new Date() }
    });
    await prisma.estoque.upsert({
      where: { sku: 'AL1' },
      update: {},
      create: { sku: 'AL1', descricao: 'Alface', qtd: 40, custoUnit: 1, dtEntrada: new Date() }
    });
    await prisma.estoque.upsert({
      where: { sku: 'TO1' },
      update: {},
      create: { sku: 'TO1', descricao: 'Tomate', qtd: 30, custoUnit: 2, dtEntrada: new Date() }
    });
    await prisma.estoque.upsert({
      where: { sku: 'PA1' },
      update: {},
      create: { sku: 'PA1', descricao: 'Pão Wrap', qtd: 20, custoUnit: 3, dtEntrada: new Date() }
    });

    // Criar Wrap de Falafel com receita
    wrapFalafel = await prisma.prato.create({
      data: {
        nome: 'Wrap de Falafel',
        receita: JSON.stringify([
          { sku: 'GR1', qtd: 0.2 },
          { sku: 'CE1', qtd: 0.1 },
          { sku: 'AL1', qtd: 0.1 },
          { sku: 'TO1', qtd: 0.1 },
          { sku: 'PA1', qtd: 1 }
        ]),
        custoReal: 4.5,
        precoVenda: 4.5,
        margem: 0.35
      }
    });
  });

  afterEach(async () => {
    await prisma.$disconnect();
  });

  it('deve atualizar preço de venda com margem de 35%', async () => {
    await sut.execute(wrapFalafel);

    const pratoAtualizado = await prisma.prato.findUnique({
      where: { id: wrapFalafel.id }
    });

    // Verificar que o preço foi atualizado com margem
    expect(pratoAtualizado?.precoVenda).toBeCloseTo(6.075);
  });

  it('deve manter margem configurada', async () => {
    await sut.execute(wrapFalafel);

    const pratoAtualizado = await prisma.prato.findUnique({
      where: { id: wrapFalafel.id }
    });

    expect(pratoAtualizado?.margem).toBe(0.35);
  });
});
