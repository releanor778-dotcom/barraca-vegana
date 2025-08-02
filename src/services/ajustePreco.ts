export class AjustePrecoService {
  
  calcularPrecoOtimo(
    custoAtual: number,
    demandaPrevista: number,
    estoqueDias: number,
    precoAtual: number,
    margemAlvo: number
  ): number {
    
    // Fatores de ajuste
    let fatorAjuste = 1;
    
    // Ajuste por estoque
    if (estoqueDias < 3) {
      fatorAjuste *= 1.1; // Aumenta 10% se estoque baixo
    } else if (estoqueDias > 15) {
      fatorAjuste *= 0.95; // Reduz 5% se estoque alto
    }
    
    // Ajuste por demanda
    if (demandaPrevista > 40) {
      fatorAjuste *= 1.05; // Aumenta 5% se demanda alta
    } else if (demandaPrevista < 15) {
      fatorAjuste *= 0.9; // Reduz 10% se demanda baixa
    }
    
    // Preço base com margem alvo
    const precoBase = custoAtual * (1 + margemAlvo);
    
    // Preço ajustado
    const precoAjustado = precoBase * fatorAjuste;
    
    // Limites de variação (±20% do preço atual)
    const precoMinimo = precoAtual * 0.8;
    const precoMaximo = precoAtual * 1.2;
    
    return Math.max(precoMinimo, Math.min(precoMaximo, precoAjustado));
  }

  analisarCompeticao(precoAtual: number, precosCompeticao: number[]): number {
    const mediaCompeticao = precosCompeticao.reduce((a, b) => a + b, 0) / precosCompeticao.length;
    
    // Se estiver 20% acima da média, reduzir
    if (precoAtual > mediaCompeticao * 1.2) {
      return mediaCompeticao * 1.1;
    }
    
    // Se estiver 20% abaixo, pode aumentar
    if (precoAtual < mediaCompeticao * 0.8) {
      return mediaCompeticao * 0.9;
    }
    
    return precoAtual;
  }

  calcularElasticidadePreco(
    precoAnterior: number,
    precoAtual: number,
    vendasAnterior: number,
    vendasAtual: number
  ): number {
    const variacaoPreco = (precoAtual - precoAnterior) / precoAnterior;
    const variacaoVendas = (vendasAtual - vendasAnterior) / vendasAnterior;
    
    // Elasticidade = % variação vendas / % variação preço
    const elasticidade = variacaoVendas / variacaoPreco;
    
    return elasticidade;
  }
}
