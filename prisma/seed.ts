import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const pratosBasicos = [
  {
    nome: "Wrap de Falafel",
    receita: [
      { sku: "GR1", qtd: 0.2 }, // Grão-de-bico
      { sku: "CE1", qtd: 0.1 }, // Cenoura
      { sku: "AL1", qtd: 0.1 }, // Alface
      { sku: "TO1", qtd: 0.1 }, // Tomate
      { sku: "PA1", qtd: 1 },   // Pão Wrap
    ],
    margem: 0.35
  },
  {
    nome: "Burguer Vegano",
    receita: [
      { sku: "SO1", qtd: 0.1 }, // Soja Texturizada
      { sku: "CE2", qtd: 0.1 }, // Cebola
      { sku: "AL2", qtd: 0.1 }, // Alface
      { sku: "TO2", qtd: 0.1 }, // Tomate
      { sku: "PA2", qtd: 1 },   // Pão Burguer
    ],
    margem: 0.35
  }
];

async function main() {
  console.log('Iniciando seed inicial...');

  // Seed pratos básicos
  for (const prato of pratosBasicos) {
    await prisma.prato.create({
      data: {
        nome: prato.nome,
        receita: prato.receita,
        margem: prato.margem,
        // Os valores de custo_real e preco_venda serão calculados automaticamente
      }
    });
  }

  console.log('Seed concluído!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
