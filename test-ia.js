#!/usr/bin/env node

// Script rápido para testar a IA de decisão
const { IAdecisaoService } = require('./dist/services/IAdecisao');

async function testarIA() {
  console.log('🧠 Testando IA de Decisão Barraca Vegana...');
  
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('❌ GEMINI_API_KEY não configurada');
    console.log('🔗 Obtenha sua chave em: https://aistudio.google.com/');
    process.exit(1);
  }

  try {
    const iaService = new IAdecisaoService(apiKey);
    const decisoes = await iaService.analisarHoje();
    
    console.log('\n📊 Decisões do Dia:');
    console.log('='.repeat(50));
    
    decisoes.forEach(decisao => {
      console.log(`\n🍽️  ${decisao.prato}`);
      console.log(`   📈 Demanda prevista: ${decisao.demandaPrevista} unidades`);
      console.log(`   💰 Preço recomendado: R$${decisao.precoRecomendado.toFixed(2)}`);
      console.log(`   📦 Estoque: ${decisao.estoqueAtual} dias`);
      console.log(`   🛒 Ação: ${decisao.pedidoCompra}`);
      console.log(`   🎯 Confiança: ${decisao.confianca}%`);
      
      if (decisao.alertas.length > 0) {
        console.log(`   ⚠️  Alertas: ${decisao.alertas.join(', ')}`);
      }
    });
    
    console.log('\n✅ IA funcionando perfeitamente!');
    
  } catch (error) {
    console.error('❌ Erro ao testar IA:', error.message);
  }
}

if (require.main === module) {
  testarIA();
}

module.exports = { testarIA };
