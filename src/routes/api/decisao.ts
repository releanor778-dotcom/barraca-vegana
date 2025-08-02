import { Router } from 'express';
import { IAdecisaoService } from '../../services/IAdecisao';

const router = Router();

router.get('/hoje', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(400).json({
        error: 'GEMINI_API_KEY não configurada. Obtenha em https://aistudio.google.com/'
      });
    }

    const iaService = new IAdecisaoService(apiKey);
    const decisoes = await iaService.analisarHoje();
    
    res.json({
      data: new Date().toISOString().split('T')[0],
      decisoes,
      sucesso: true
    });
  } catch (error) {
    res.status(500).json({
      error: 'Erro ao analisar decisões',
      detalhes: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

export default router;
