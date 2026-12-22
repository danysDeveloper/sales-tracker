export type SaleStatus = 'cobrada' | 'pendiente' | 'perdida';

export type Currency = 'USD' | 'CUP';

export const LOSS_REASONS = ['Precio', 'Competencia', 'Producto', 'Servicio', 'Otra'] as const;
export type LossReason = (typeof LOSS_REASONS)[number];

export type Supplier = {
  id: number;
  name: string;
  note: string;
  active: boolean;
  createdAt: string;
};

export type Product = {
  id: number;
  name: string;
  supplierId: number;
  supplierName: string;
  price: number;
  commission: number;
  commissionCurrency: Currency;
  createdAt: string;
};

export type Sale = {
  id: number;
  productId: number;
  productName: string;
  supplierId: number;
  supplierName: string;
  customer: string;
  status: SaleStatus;
  reason: LossReason | '';
  lossNote: string;
  value: number;
  commission: number;
  commissionCurrency: Currency;
  createdAt: string;
};

export type NewProduct = {
  name: string;
  supplierId: number;
  price: number;
  commission: number;
  commissionCurrency: Currency;
};

export type NewSale = {
  productId: number;
  customer: string;
  status: SaleStatus;
  reason: LossReason | '';
  lossNote: string;
  value: number;
  commission: number;
  commissionCurrency: Currency;
};
