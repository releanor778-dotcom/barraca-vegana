# 🚀 Guia de Deploy Gratuito - Railway

## Configuração Completa para Deploy Automático

### 1. Criar conta no Railway
1. Acesse [railway.app](https://railway.app)
2. Faça login com sua conta GitHub
3. Crie um novo projeto chamado `barraca-vegana`

### 2. Configurar Railway CLI (opcional, mas recomendado)
```bash
npm install -g @railway/cli
railway login
```

### 3. Configurar variáveis de ambiente no Railway
No Railway Dashboard, adicione estas variáveis:

```bash
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
GEMINI_API_KEY=sua_chave_aqui
PORT=3000
NODE_ENV=production
```

### 4. Configurar GitHub Secrets
No seu repositório GitHub, vá para:
**Settings > Secrets and variables > Actions**

Adicione:
- `RAILWAY_TOKEN`: Seu token do Railway (obtenha em Railway Settings > Tokens)

### 5. Como obter o Railway Token
1. No Railway Dashboard, clique em seu avatar
2. Vá para "Account Settings"
3. Clique em "Tokens"
4. Crie um novo token com permissões de deploy

### 6. Testar o deploy
1. Faça push para a branch `main`
2. O GitHub Actions irá:
   - Rodar os testes
   - Fazer build
   - Fazer deploy automático no Railway

### 7. URLs importantes após deploy
- **Aplicação**: https://barraca-vegana-production.up.railway.app
- **Health Check**: https://barraca-vegana-production.up.railway.app/health

### 8. Comandos úteis
```bash
# Ver logs
railway logs

# Reiniciar serviço
railway restart

# Ver variáveis de ambiente
railway variables
```

### 9. Banco de dados gratuito
Railway oferece PostgreSQL gratuito com:
- 500MB de armazenamento
- 100 horas de uso/mês
- Perfeito para seu projeto!

### 10. Monitoramento
- Railway Dashboard mostra uso de recursos
- Logs em tempo real
- Métricas de performance
