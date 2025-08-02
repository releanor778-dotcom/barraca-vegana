const express = require('express');
const path = require('path');
const multer = require('multer');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
const upload = multer({ dest: 'uploads/', limits: { fileSize: 10 * 1024 * 1024 } });

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.raw({ type: 'application/xml', limit: '10mb' }));
app.use(express.static('public'));

// Mock endpoints para demonstração
app.post('/api/import-xml', upload.single('xml'), async (req, res) => {
    try {
        let xmlContent;
        
        if (req.file) {
            const fs = require('fs');
            xmlContent = fs.readFileSync(req.file.path, 'utf8');
        } else if (req.body) {
            xmlContent = typeof req.body === 'string' ? req.body : req.body.toString();
        } else {
            return res.status(400).json({ error: 'Nenhum XML fornecido' });
        }

        // Simular processamento de XML
        console.log('Processando XML...', xmlContent.substring(0, 200) + '...');
        
        // Mock response - em produção usar o sistema real
        const mockProducts = [
            { sku: '123', descricao: 'Grão de Bico Orgânico', qtd: 100, custoUnit: 5.00 },
            { sku: '456', descricao: 'Cebola Roxa', qtd: 50, custoUnit: 2.50 },
            { sku: '789', descricao: 'Tomate Cereja', qtd: 75, custoUnit: 3.00 }
        ];

        // Simular delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        res.json(mockProducts);
    } catch (error) {
        console.error('Erro ao importar XML:', error);
        res.status(500).json({ error: error.message });
    }
});

// Recalcular custo de prato
app.post('/api/pratos/:id/recalcular-custo', async (req, res) => {
    try {
        const prato = await prisma.prato.findUnique({
            where: { id: parseInt(req.params.id) }
        });

        if (!prato) {
            return res.status(404).json({ error: 'Prato não encontrado' });
        }

        // Mock calculation - em produção usar CalculadoraCustoReal
        const novoCusto = Math.random() * 10 + 5;
        
        await prisma.prato.update({
            where: { id: parseInt(req.params.id) },
            data: { custoReal: novoCusto }
        });

        res.json({ success: true, novoCusto });
    } catch (error) {
        console.error('Erro ao recalcular custo:', error);
        res.status(500).json({ error: error.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Servir página principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🌱 Barraca Vegana - Servidor rodando em http://localhost:${PORT}`);
    console.log(`📊 Acesse http://localhost:${PORT} para usar a interface`);
    console.log(`📁 Para importar XMLs reais, coloque os arquivos na pasta uploads/`);
});

module.exports = app;
