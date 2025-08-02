export class BusinessError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly details?: any
  ) {
    super(message);
    this.name = 'BusinessError';
  }

  static StockNotFound(sku: string) {
    return new BusinessError(
      'STOCK_NOT_FOUND',
      `Item ${sku} não encontrado no estoque`,
      { sku }
    );
  }

  static InvalidStockQuantity(sku: string, quantity: number) {
    return new BusinessError(
      'INVALID_STOCK_QUANTITY',
      `Quantidade inválida para item ${sku}: ${quantity}`,
      { sku, quantity }
    );
  }

  static InvalidPratoConfiguration(nome: string) {
    return new BusinessError(
      'INVALID_PRATO_CONFIGURATION',
      `Prato ${nome} com configuração inválida`,
      { nome }
    );
  }
}
