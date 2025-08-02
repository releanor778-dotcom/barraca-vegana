export class PrevisaoDemandaService {
  
  // Dados históricos simulados - em produção viria do banco
  private historicoVendas: Record<string, Record<string, number>> = {
    'segunda': { 'wrap-falafel': 25, 'hummus-bowl': 15, 'salada-grega': 20 },
    'terca': { 'wrap-falafel': 30, 'hummus-bowl': 18, 'salada-grega': 22 },
    'quarta': { 'wrap-falafel': 35, 'hummus-bowl': 20, 'salada-grega': 25 },
    'quinta': { 'wrap-falafel': 40, 'hummus-bowl': 25, 'salada-grega': 30 },
    'sexta': { 'wrap-falafel': 50, 'hummus-bowl': 30, 'salada-grega': 35 },
    'sabado': { 'wrap-falafel': 45, 'hummus-bowl': 28, 'salada-grega': 32 },
    'domingo': { 'wrap-falafel': 35, 'hummus-bowl': 22, 'salada-grega': 28 }
  };

  preverDemanda(nomePrato: string, diaSemana: string): number {
    const hoje = new Date().getDay();
    const dias = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
    const diaAtual = dias[hoje];
    
    // Base histórica + fator aleatório para simulação
    const base = this.historicoVendas[diaAtual]?.[nomePrato.toLowerCase()] || 25;
    const variacao = Math.random() * 0.3 - 0.15; // ±15%
    
    return Math.round(base * (1 + variacao));
  }

  ajustarPorClima(demandaBase: number, clima: string): number {
    const fatores = {
      'ensolarado': 1.2,
      'nublado': 0.9,
      'chuvoso': 0.7,
      'frio': 1.1
    };
    
    const fator = fatores[clima as keyof typeof fatores] || 1;
    return Math.round(demandaBase * fator);
  }

  ajustarPorEventos(demandaBase: number, eventos: string[]): number {
    let fator = 1;
    
    eventos.forEach(evento => {
      if (evento.includes('feira')) fator *= 1.5;
      if (evento.includes('chuva')) fator *= 0.8;
      if (evento.includes('promocao')) fator *= 1.3;
    });
    
    return Math.round(demandaBase * fator);
  }
}
