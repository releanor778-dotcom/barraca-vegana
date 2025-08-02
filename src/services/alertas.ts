// @ts-ignore - Node 18 compatibility
const fetch = require('node-fetch');

export class AlertasService {
  private whatsappToken?: string;
  private telegramToken?: string;
  private telegramChatId?: string;

  constructor() {
    this.whatsappToken = process.env.WHATSAPP_TOKEN;
    this.telegramToken = process.env.TELEGRAM_BOT_TOKEN;
    this.telegramChatId = process.env.TELEGRAM_CHAT_ID;
  }

  async enviarAlertaCompra(produtos: any[]) {
    const mensagem = this.criarMensagemCompra(produtos);
    
    if (this.telegramToken && this.telegramChatId) {
      await this.enviarTelegram(mensagem);
    }
    
    if (this.whatsappToken) {
      await this.enviarWhatsApp(mensagem);
    }
    
    console.log('📱 Alerta enviado:', mensagem);
  }

  private criarMensagemCompra(produtos: any[]): string {
    const data = new Date().toLocaleDateString('pt-BR');
    let mensagem = `🚨 ALERTA DE COMPRA - ${data}\n\n`;
    
    produtos.forEach(prod => {
      mensagem += `📦 ${prod.descricao} (${prod.sku})\n`;
      mensagem += `   Estoque: ${prod.qtd} unidades\n`;
      mensagem += `   Sugestão: Comprar ${prod.sugestaoCompra}\n\n`;
    });
    
    mensagem += '⚡ Ação imediata necessária!';
    return mensagem;
  }

  private async enviarTelegram(mensagem: string) {
    try {
      const url = `https://api.telegram.org/bot${this.telegramToken}/sendMessage`;
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: this.telegramChatId,
          text: mensagem,
          parse_mode: 'HTML'
        })
      });
    } catch (error) {
      console.error('Erro Telegram:', error);
    }
  }

  private async enviarWhatsApp(mensagem: string) {
    // Implementação básica - adaptar conforme seu provedor WhatsApp
    console.log('WhatsApp não configurado:', mensagem);
  }

  async verificarAlertasEstoque() {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();
    
    try {
      const estoqueCritico = await prisma.estoque.findMany({
        where: { qtd: { lt: 20 } }
      });

      if (estoqueCritico.length > 0) {
        await this.enviarAlertaCompra(estoqueCritico);
      }
      
      return estoqueCritico;
    } finally {
      await prisma.$disconnect();
    }
  }
}
