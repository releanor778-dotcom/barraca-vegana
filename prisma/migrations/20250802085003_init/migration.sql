-- CreateTable
CREATE TABLE "Estoque" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sku" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "qtd" REAL NOT NULL,
    "custoUnit" REAL NOT NULL,
    "dtEntrada" DATETIME NOT NULL,
    "lote" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Prato" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "receita" TEXT NOT NULL,
    "custoReal" REAL NOT NULL,
    "precoVenda" REAL NOT NULL,
    "margem" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Estoque_sku_key" ON "Estoque"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "Prato_nome_key" ON "Prato"("nome");
