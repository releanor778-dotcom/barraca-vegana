import { describe, it, expect, vi } from 'vitest';
import { IAdecisaoService } from '../../../services/IAdecisao';

vi.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
    getGenerativeModel: vi.fn().mockReturnValue({
      generateContent: vi.fn().mockResolvedValue({
        response: {
          text: () => JSON.stringify({
            demandaPrevista: 30,
            precoRecomendado: 7.5,
            pedidoCompra: 'Comprar 5kg grão de bico',
            confianca: 92,
            alertas: ['Estoque baixo GR1']
          })
        }
      })
    })
  }))
}));

describe('IAdecisaoService', () => {
  it('deve inicializar corretamente', () => {
    const service = new IAdecisaoService('fake-key');
    expect(service).toBeDefined();
  });

  it('deve ter método analisarHoje', () => {
    const service = new IAdecisaoService('fake-key');
    expect(service.analisarHoje).toBeDefined();
  });
});
