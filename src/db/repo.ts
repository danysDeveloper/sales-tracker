import type { SQLiteDatabase } from 'expo-sqlite';
import type { Currency, NewProduct, NewSale, Product, Sale, Supplier } from './types';

type SupplierRow = {
  id: number;
  name: string;
  note: string;
  active: number;
  created_at: string;
};

type ProductRow = {
  id: number;
  name: string;
  supplier_id: number;
  supplier_name: string;
  price: number;
  commission: number;
  commission_currency: string;
  created_at: string;
};

type SaleRow = {
  id: number;
  product_id: number;
  product_name: string;
  supplier_id: number;
  supplier_name: string;
  customer: string;
  status: 'cobrada' | 'pendiente' | 'perdida';
  reason: string;
  loss_note: string;
  value: number;
  commission: number;
  commission_currency: string;
  created_at: string;
};

function asCurrency(value: string): Currency {
  return value === 'CUP' ? 'CUP' : 'USD';
}

function nowIso() {
  return new Date().toISOString();
}

export async function listSuppliers(db: SQLiteDatabase): Promise<Supplier[]> {
  const rows = await db.getAllAsync<SupplierRow>(
    'SELECT id, name, note, active, created_at FROM suppliers ORDER BY name COLLATE NOCASE'
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    note: row.note,
    active: row.active === 1,
    createdAt: row.created_at,
  }));
}

export async function addSupplier(db: SQLiteDatabase, name: string, note: string): Promise<void> {
  await db.runAsync(
    'INSERT INTO suppliers (name, note, active, created_at) VALUES (?, ?, 1, ?)',
    name.trim(),
    note.trim(),
    nowIso()
  );
}

export async function updateSupplier(
  db: SQLiteDatabase,
  id: number,
  name: string,
  note: string
): Promise<void> {
  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new Error('El nombre del proveedor es obligatorio.');
  }
  await db.runAsync(
    'UPDATE suppliers SET name = ?, note = ? WHERE id = ?',
    trimmedName,
    note.trim(),
    id
  );
}

export async function setSupplierActive(
  db: SQLiteDatabase,
  id: number,
  active: boolean
): Promise<void> {
  await db.runAsync('UPDATE suppliers SET active = ? WHERE id = ?', active ? 1 : 0, id);
}

export async function listProducts(db: SQLiteDatabase): Promise<Product[]> {
  const rows = await db.getAllAsync<ProductRow>(
    `SELECT p.id, p.name, p.supplier_id, s.name AS supplier_name, p.price, p.commission,
            p.commission_currency, p.created_at
     FROM products p
     JOIN suppliers s ON s.id = p.supplier_id
     ORDER BY p.name COLLATE NOCASE`
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    supplierId: row.supplier_id,
    supplierName: row.supplier_name,
    price: row.price,
    commission: row.commission,
    commissionCurrency: asCurrency(row.commission_currency),
    createdAt: row.created_at,
  }));
}

export async function addProduct(db: SQLiteDatabase, input: NewProduct): Promise<void> {
  await db.runAsync(
    'INSERT INTO products (name, supplier_id, price, commission, commission_currency, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    input.name.trim(),
    input.supplierId,
    input.price,
    input.commission,
    input.commissionCurrency,
    nowIso()
  );
}

export async function listSales(db: SQLiteDatabase): Promise<Sale[]> {
  const rows = await db.getAllAsync<SaleRow>(
    `SELECT sa.id, sa.product_id, p.name AS product_name, p.supplier_id, s.name AS supplier_name,
            sa.customer, sa.status, sa.reason, sa.loss_note, sa.value, sa.commission,
            sa.commission_currency, sa.created_at
     FROM sales sa
     JOIN products p ON p.id = sa.product_id
     JOIN suppliers s ON s.id = p.supplier_id
     ORDER BY sa.created_at DESC`
  );
  return rows.map((row) => ({
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    supplierId: row.supplier_id,
    supplierName: row.supplier_name,
    customer: row.customer,
    status: row.status,
    reason: (row.reason as Sale['reason']) || '',
    lossNote: row.loss_note ?? '',
    value: row.value,
    commission: row.commission,
    commissionCurrency: asCurrency(row.commission_currency),
    createdAt: row.created_at,
  }));
}

export async function addSale(db: SQLiteDatabase, input: NewSale): Promise<void> {
  const reason = input.status === 'perdida' ? input.reason : '';
  const lossNote = input.status === 'perdida' && reason === 'Otra' ? input.lossNote.trim() : '';
  await db.runAsync(
    'INSERT INTO sales (product_id, customer, status, reason, loss_note, value, commission, commission_currency, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    input.productId,
    input.customer.trim(),
    input.status,
    reason,
    lossNote,
    input.value,
    input.commission,
    input.commissionCurrency,
    nowIso()
  );
}
