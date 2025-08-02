import { GoogleGenerativeAI } from '@google/generative-ai';
import { PrismaClient } from '@prisma/client';
import { PrevisaoDemandaService } from './previsaoDemanda';
import { AjustePrecoService } from './ajustePreco';
import { AlertasService } from './alertas';

export interface DecisaoIA {
  prato: string;
  demandaPrevista: number;
  precoRecomendado: number;
  estoqueAtual: number;
  pedidoCompra: string;
  confianca: number;
  alertas: string[];
}

export class IAdecisaoService {
  private genAI: GoogleGenerativeAI;
  private prisma: PrismaClient;
  private previsaoService: PrevisaoDemandaService;
  private precoService: AjustePrecoService;
  private alertasService: AlertasService;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.prisma = new PrismaClient();
    this.previsaoService = new PrevisaoDemandaService();
    this.precoService = new AjustePrecoService();
    this.alertasService = new AlertasService();
  }

  async analisarHoje(): Promise<DecisaoIA[]> {
    const pratos = await this.prisma.prato.findMany();
    const estoque = await this.prisma.estoque.findMany();
    
    const decisoes: DecisaoIA[] = [];
    
    for (const prato of pratos) {
      const decisao = await this.analisarPrato(prato, estoque);
      decisoes.push(decisao);
    }
    
    return decisoes;
  }

  private async analisarPrato(prato: any, estoque: any[]): Promise<DecisaoIA> {
    const receita = JSON.parse(prato.receita || '[]');
    const estoqueAtual = this.calcularEstoqueMinimo(receita, estoque);
    
    // Previsão de demanda com IA
    const diaSemana = new Date().toLocaleDateString('pt-BR', { weekday: 'long' });
    const demandaPrevista = this.previsaoService.preverDemanda(prato.nome, diaSemana);
    
    // Ajuste de preço inteligente
    const precoRecomendado = this.precoService.calcularPrecoOtimo(
      prato.custoReal,
      demandaPrevista,
      estoqueAtual,
      prato.precoVenda,
      prato.margem
    );
    
    // Gerar alertas
    const alertas = this.gerarAlertas(receita, estoque, estoqueAtual);
    
    // Verificar necessidade de compra
    const pedidoCompra = this.gerarPedidoCompra(receita, estoque, estoqueAtual);
    
    return {
      prato: prato.nome,
      demandaPrevista,
      precoRecomendado: Math.round(precoRecomendado * 100) / 100,
      estoqueAtual,
      pedidoCompra,
      confianca: this.calcularConfianca(estoqueAtual, demandaPrevista),
      alertas
    };
  }

  private gerarAlertas(receita: any[], estoque: any[], estoqueAtual: number): string[] {
    const alertas: string[] = [];
    
    for (const ingrediente of receita) {
      const item = estoque.find(e => e.sku === ingrediente.sku);
      if (item && item.qtd < 20) {
        alertas.push(`${item.sku}: estoque crítico (${item.qtd} unidades)`);
      }
    }
    
    if (estoqueAtual < 3) {
      alertas.push('Estoque insuficiente para 3 dias de operação');
    }
    
    return alertas;
  }

  private gerarPedidoCompra(receita: any[], estoque: any[], estoqueAtual: number): string {
    const produtosComprar: string[] = [];
    
    for (const ingrediente of receita) {
      const item = estoque.find(e => e.sku === ingrediente.sku);
      if (item && item.qtd < 50) {
        const qtdNecessaria = Math.max(100 - item.qtd, 0);
        produtosComprar.push(`${qtdNecessaria}kg ${item.descricao || item.sku}`);
      }
    }
    
    return produtosComprar.length > 0 
      ? `Comprar: ${produtosComprar.join(', ')}`
      : 'Estoque adequado';
  }

  private calcularConfianca(estoqueAtual: number, demandaPrevista: number): number {
    let confianca = 85;
    
    if (estoqueAtual < 3) confianca -= 20;
    if (estoqueAtual > 10) confianca += 10;
    if (demandaPrevista > 40) confianca += 5;
    
    return Math.max(60, Math.min(100, confianca));
  }

  private calcularEstoqueMinimo(receita: any[], estoque: any[]): number {
    let estoqueMinimo = Infinity;
    
    for (const ingrediente of receita) {
      const item = estoque.find(e => e.sku === ingrediente.sku);
      if (item) {
        const diasEstoque = item.qtd / ingrediente.qtd;
        estoqueMinimo = Math.min(estoqueMinimo, diasEstoque);
      }
    }
    
    return Math.floor(estoqueMinimo) || 0;
  }

  private fallbackDecisao(prato: any, estoqueAtual: number): DecisaoIA {
    const precoBase = prato.custoReal * (1 + prato.margem);
    const demandaBase = 25;
    
    const alertas: string[] = [];
    if (estoqueAtual < 5) {
      alertas.push(`Estoque crítico: ${estoqueAtual} dias restantes`);
    }
    
    return {
      prato: prato.nome,
      demandaPrevista: demandaBase,
      precoRecomendado: precoBase,
      estoqueAtual: estoqueAtual,
      pedidoCompra: estoqueAtual < 10 ? 'Comprar ingredientes principais' : 'Estoque OK',
      confianca: 75,
      alertas
    };
  }
}
