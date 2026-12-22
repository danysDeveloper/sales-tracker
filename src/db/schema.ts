import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'ventas.db';

const DATABASE_VERSION = 3;

export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  if (currentVersion > DATABASE_VERSION) {
    return;
  }

  if (currentVersion === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS suppliers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
        price REAL NOT NULL,
        commission REAL NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL REFERENCES products(id),
        customer TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('cobrada', 'pendiente', 'perdida')),
        reason TEXT NOT NULL DEFAULT '',
        value REAL NOT NULL,
        commission REAL NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales (created_at);
      CREATE INDEX IF NOT EXISTS idx_products_supplier ON products (supplier_id);
    `);
  }

  // Always verify the v2/v3 columns for version 0/1/2/3 databases, even when
  // user_version is already current: a previous run may have bumped the version
  // without adding the columns.
  const productColumns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(products)');
  if (!productColumns.some((column) => column.name === 'commission_currency')) {
    await db.execAsync(
      "ALTER TABLE products ADD COLUMN commission_currency TEXT NOT NULL DEFAULT 'USD'"
    );
  }

  const saleColumns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(sales)');
  if (!saleColumns.some((column) => column.name === 'commission_currency')) {
    await db.execAsync(
      "ALTER TABLE sales ADD COLUMN commission_currency TEXT NOT NULL DEFAULT 'USD'"
    );
  }
  if (!saleColumns.some((column) => column.name === 'loss_note')) {
    await db.execAsync("ALTER TABLE sales ADD COLUMN loss_note TEXT NOT NULL DEFAULT ''");
  }

  if (currentVersion < DATABASE_VERSION) {
    await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
  }
}
