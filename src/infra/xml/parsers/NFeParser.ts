import { ItemEstoque } from '../../../domain/estoque/models/ItemEstoque';
import { parseString } from 'xml2js';

export class NFeParser {
  async parse(xml: string): Promise<ItemEstoque[]> {
    return new Promise((resolve, reject) => {
      parseString(xml, { explicitArray: false }, (err, result) => {
        if (err) {
          reject(err);
          return;
        }

        const produtos = result.nfeProc.NFe.infNFe.det.map((det: any) => {
          const prod = det.prod;
          const qtd = parseFloat(prod.qCom);
          const valorTotal = parseFloat(prod.vProd);
          const custoUnit = valorTotal / qtd;

          return new ItemEstoque(
            prod.cProd,
            prod.xProd,
            qtd,
            custoUnit,
            new Date(),
            `Lote-${prod.cProd}-${new Date().toISOString()}`
          );
        });

        resolve(produtos);
      });
    });
  }
}
