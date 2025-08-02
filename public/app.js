// Barraca Vegana - Frontend JavaScript

class BarracaVeganaApp {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupTabs();
        this.setupFileUpload();
    }

    setupEventListeners() {
        // File upload
        const fileInput = document.getElementById('xmlFile');
        fileInput.addEventListener('change', (e) => this.handleFileUpload(e));

        // Drag and drop
        const uploadArea = document.querySelector('.border-2.border-dashed');
        uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
    }

    setupTabs() {
        const tabs = ['import', 'estoque', 'pratos'];
        tabs.forEach(tab => {
            const btn = document.getElementById(`tab-${tab}`);
            btn.addEventListener('click', () => this.switchTab(tab));
        });
    }

    switchTab(tabName) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.add('hidden');
            section.classList.remove('active');
        });

        // Remove active from all tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // Show selected section
        const section = document.getElementById(`section-${tabName}`);
        section.classList.remove('hidden');
        section.classList.add('active');

        // Activate tab button
        const tabBtn = document.getElementById(`tab-${tabName}`);
        tabBtn.classList.add('active');

        // Load data for specific tabs
        if (tabName === 'estoque') {
            this.loadEstoque();
        } else if (tabName === 'pratos') {
            this.loadPratos();
        }
    }

    setupFileUpload() {
        const uploadArea = document.querySelector('.border-2.border-dashed');
        uploadArea.addEventListener('click', () => {
            document.getElementById('xmlFile').click();
        });
    }

    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.currentTarget.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    }

    handleFileUpload(e) {
        const file = e.target.files[0];
        if (file) {
            this.processFile(file);
        }
    }

    async processFile(file) {
        if (!file.name.toLowerCase().endsWith('.xml')) {
            this.showMessage('Por favor, selecione um arquivo XML válido.', 'error');
            return;
        }

        this.showLoading();

        try {
            const text = await file.text();
            const result = await this.importXML(text);
            this.displayImportResults(result);
        } catch (error) {
            console.error('Erro ao processar XML:', error);
            this.showMessage('Erro ao processar arquivo XML: ' + error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    async importXML(xmlContent) {
        // Simular API call - em produção, isso seria uma chamada real
        const response = await fetch('/api/import-xml', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/xml',
            },
            body: xmlContent
        });

        if (!response.ok) {
            throw new Error('Erro ao importar XML');
        }

        return await response.json();
    }

    displayImportResults(products) {
        const resultsDiv = document.getElementById('importResults');
        const productsList = document.getElementById('productsList');
        
        productsList.innerHTML = '';
        
        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card flex items-center justify-between p-4';
            productCard.innerHTML = `
                <div>
                    <span class="font-semibold">${product.sku}</span>
                    <span class="text-gray-600 ml-2">${product.descricao}</span>
                </div>
                <div class="text-right">
                    <span class="text-green-600 font-semibold">${product.qtd} un</span>
                    <span class="text-gray-500 ml-2">R$ ${product.custoUnit.toFixed(2)}</span>
                </div>
            `;
            productsList.appendChild(productCard);
        });

        resultsDiv.classList.remove('hidden');
        this.showMessage(`✅ ${products.length} produtos importados com sucesso!`, 'success');
    }

    async loadEstoque() {
        try {
            const response = await fetch('/api/estoque');
            const estoque = await response.json();
            
            const tbody = document.getElementById('estoqueTable');
            tbody.innerHTML = '';

            estoque.forEach(item => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td class="px-4 py-2 font-mono text-sm">${item.sku}</td>
                    <td class="px-4 py-2">${item.descricao}</td>
                    <td class="px-4 py-2 text-center">${item.qtd}</td>
                    <td class="px-4 py-2 text-right">R$ ${item.custoUnit.toFixed(2)}</td>
                    <td class="px-4 py-2 text-right font-semibold">R$ ${(item.qtd * item.custoUnit).toFixed(2)}</td>
                `;
                tbody.appendChild(row);
            });
        } catch (error) {
            console.error('Erro ao carregar estoque:', error);
        }
    }

    async loadPratos() {
        try {
            const response = await fetch('/api/pratos');
            const pratos = await response.json();
            
            const pratosList = document.getElementById('pratosList');
            pratosList.innerHTML = '';

            pratos.forEach(prato => {
                const pratoCard = document.createElement('div');
                pratoCard.className = 'card p-4';
                pratoCard.innerHTML = `
                    <div class="flex justify-between items-start mb-3">
                        <div>
                            <h3 class="text-lg font-semibold">${prato.nome}</h3>
                            <p class="text-gray-600">Custo Real: R$ ${prato.custoReal.toFixed(2)}</p>
                        </div>
                        <div class="text-right">
                            <p class="text-lg font-bold text-green-600">R$ ${prato.precoVenda.toFixed(2)}</p>
                            <p class="text-sm text-gray-500">Margem: ${(prato.margem * 100).toFixed(0)}%</p>
                        </div>
                    </div>
                    <button onclick="app.recalcularCusto('${prato.id}')" 
                            class="btn-primary text-sm px-3 py-1">
                        <i class="fas fa-calculator mr-1"></i>Recalcular Custo
                    </button>
                `;
                pratosList.appendChild(pratoCard);
            });
        } catch (error) {
            console.error('Erro ao carregar pratos:', error);
        }
    }

    async recalcularCusto(pratoId) {
        try {
            const response = await fetch(`/api/pratos/${pratoId}/recalcular-custo`, {
                method: 'POST'
            });
            
            if (response.ok) {
                this.showMessage('Custo recalculado com sucesso!', 'success');
                this.loadPratos();
            }
        } catch (error) {
            console.error('Erro ao recalcular custo:', error);
        }
    }

    showLoading() {
        document.getElementById('uploadStatus').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('uploadStatus').classList.add('hidden');
    }

    showMessage(message, type = 'info') {
        // Create and show toast notification
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg alert-${type} z-50`;
        toast.innerHTML = `
            <div class="flex items-center">
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-xl">&times;</button>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    }
}

// Mock data for demonstration
const mockData = {
    estoque: [
        { sku: 'GR1', descricao: 'Grão de Bico', qtd: 100, custoUnit: 5.00 },
        { sku: 'CE1', descricao: 'Cebola', qtd: 50, custoUnit: 2.00 },
        { sku: 'AL1', descricao: 'Alface', qtd: 40, custoUnit: 1.00 },
        { sku: 'TO1', descricao: 'Tomate', qtd: 30, custoUnit: 2.00 },
        { sku: 'PA1', descricao: 'Pão Wrap', qtd: 20, custoUnit: 3.00 }
    ],
    pratos: [
        { id: 1, nome: 'Wrap de Falafel', custoReal: 4.50, precoVenda: 7.50, margem: 0.4 },
        { id: 2, nome: 'Salada Quinoa', custoReal: 8.20, precoVenda: 12.00, margem: 0.32 },
        { id: 3, nome: 'Hambúrguer Vegano', custoReal: 6.80, precoVenda: 10.50, margem: 0.35 }
    ]
};

// Initialize app
const app = new BarracaVeganaApp();

// Mock API endpoints for demonstration
if (typeof fetch !== 'undefined') {
    // Override fetch for demo purposes
    const originalFetch = window.fetch;
    window.fetch = async (url, options) => {
        if (url === '/api/estoque') {
            return new Response(JSON.stringify(mockData.estoque));
        }
        if (url === '/api/pratos') {
            return new Response(JSON.stringify(mockData.pratos));
        }
        if (url === '/api/import-xml') {
            // Simulate XML import
            await new Promise(resolve => setTimeout(resolve, 1000));
            return new Response(JSON.stringify([
                { sku: '123', descricao: 'Produto Importado 1', qtd: 50, custoUnit: 15.00 },
                { sku: '456', descricao: 'Produto Importado 2', qtd: 25, custoUnit: 8.50 },
                { sku: '789', descricao: 'Produto Importado 3', qtd: 30, custoUnit: 12.00 }
            ]));
        }
        return originalFetch(url, options);
    };
}
