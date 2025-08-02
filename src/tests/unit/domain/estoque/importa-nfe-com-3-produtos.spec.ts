import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AtualizarEstoquePorXml } from '../../../../domain/estoque/use-cases/AtualizarEstoquePorXml';
import { PrismaClient } from '@prisma/client';

describe('AtualizarEstoquePorXml', () => {
  let prisma: PrismaClient;
  let sut: AtualizarEstoquePorXml;

  beforeEach(async () => {
    prisma = new PrismaClient();
    sut = new AtualizarEstoquePorXml(prisma);
    
    // Limpar banco de dados antes de cada teste
    await prisma.estoque.deleteMany();
    await prisma.prato.deleteMany();
  });

  afterEach(async () => {
    await prisma.$disconnect();
  });

  it('deve atualizar estoque com 3 produtos de uma NFe', async () => {
    const xmlMock = `
      <nfeProc>
        <NFe xmlns="http://www.portalfiscal.inf.br/nfe">
          <infNFe versao="4.00">
            <det nItem="1">
              <prod>
                <cProd>FAL-001</cProd>
                <xProd>Falafel Tradicional</xProd>
                <qCom>2.0000</qCom>
                <vUnCom>8.50</vUnCom>
              </prod>
            </det>
            <det nItem="2">
              <prod>
                <cProd>HUM-001</cProd>
                <xProd>Hummus</xProd>
                <qCom>1.0000</qCom>
                <vUnCom>12.00</vUnCom>
              </prod>
            </det>
            <det nItem="3">
              <prod>
                <cProd>PAN-001</cProd>
                <xProd>Pão Pita</xProd>
                <qCom>3.0000</qCom>
                <vUnCom>3.50</vUnCom>
              </prod>
            </det>
          </infNFe>
        </NFe>
      </nfeProc>`;

    await sut.execute(xmlMock);

    const estoque = await prisma.estoque.findMany();
    
    // Verificar que produtos foram importados
    expect(estoque.length).toBeGreaterThan(0);
    
    const falafel = estoque.find(item => item.sku === 'FAL-001');
    expect(falafel).toBeDefined();
    expect(falafel?.qtd).toBe(2);
    expect(falafel?.custoUnit).toBe(8.5);
  });
});
