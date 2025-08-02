import express from 'express';
import { PrismaClient } from '@prisma/client';
import { CalculadoraCustoReal } from './domain/pratos/services/CalculadoraCustoReal';
import { AtualizarPrecoVenda } from './domain/pratos/use-cases/AtualizarPrecoVenda';
import { redis } from './infra/redis';
import routes from './routes';

const app = express();
const prisma = new PrismaClient();

// Middleware
app.use(express.json());

// Cache middleware
const cacheMiddleware = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const key = `prato:${req.params.sku}:custo`;
  const cached = await redis.get(key);

  if (cached) {
    res.json(JSON.parse(cached));
    return;
  }

  res.locals.cacheKey = key;
  next();
};

// Routes
app.use('/', routes);

app.get('/api/pratos/:sku/custo', cacheMiddleware, async (req, res) => {
  const { sku } = req.params;
  const prato = await prisma.prato.findUnique({
    where: { nome: sku }
  });

  if (!prato) {
    return res.status(404).json({ error: 'Prato não encontrado' });
  }

  const calculadora = new CalculadoraCustoReal(prisma);
  const atualizadorPreco = new AtualizarPrecoVenda(prisma);

  // Atualizar custo e preço
  await calculadora.calcularCustoReal(prato as any);
  await atualizadorPreco.execute(prato as any);

  const pratoAtualizado = await prisma.prato.findUnique({
    where: { id: prato.id }
  });

  // Cache o resultado por 5 minutos
  if (res.locals.cacheKey) {
    await redis.setEx(
      res.locals.cacheKey,
      300, // 5 minutos
      JSON.stringify({
        custo_real: pratoAtualizado?.custoReal,
        preco_venda: pratoAtualizado?.precoVenda
      })
    );
  }

  res.json({
    custo_real: pratoAtualizado?.custoReal,
    preco_venda: pratoAtualizado?.precoVenda
  });
});

// Health check endpoint for Railway
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Error handling
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
