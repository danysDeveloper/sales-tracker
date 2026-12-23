import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import * as repo from '../db/repo';
import type { NewProduct, NewSale, Product, Sale, Supplier } from '../db/types';

type DataContextValue = {
  suppliers: Supplier[];
  products: Product[];
  sales: Sale[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  addSupplier: (name: string, note: string) => Promise<void>;
  updateSupplier: (id: number, name: string, note: string) => Promise<void>;
  setSupplierActive: (id: number, active: boolean) => Promise<void>;
  addProduct: (input: NewProduct) => Promise<void>;
  addSale: (input: NewSale) => Promise<void>;
};

type Snapshot = {
  suppliers: Supplier[];
  products: Product[];
  sales: Sale[];
};

const DataContext = createContext<DataContextValue | null>(null);

async function fetchSnapshot(db: SQLiteDatabase): Promise<Snapshot> {
  const [suppliers, products, sales] = await Promise.all([
    repo.listSuppliers(db),
    repo.listProducts(db),
    repo.listSales(db),
  ]);
  return { suppliers, products, sales };
}

function loadError(cause: unknown): string {
  return cause instanceof Error ? cause.message : 'No se pudieron cargar los datos.';
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const snapshot = await fetchSnapshot(db);
      setError(null);
      setSuppliers(snapshot.suppliers);
      setProducts(snapshot.products);
      setSales(snapshot.sales);
    } catch (cause) {
      setError(loadError(cause));
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    let cancelled = false;

    const loadInitial = async () => {
      try {
        const snapshot = await fetchSnapshot(db);
        if (cancelled) {
          return;
        }
        setError(null);
        setSuppliers(snapshot.suppliers);
        setProducts(snapshot.products);
        setSales(snapshot.sales);
      } catch (cause) {
        if (!cancelled) {
          setError(loadError(cause));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadInitial();
    return () => {
      cancelled = true;
    };
  }, [db]);

  const addSupplier = useCallback(
    async (name: string, note: string) => {
      await repo.addSupplier(db, name, note);
      await reload();
    },
    [db, reload]
  );

  const updateSupplier = useCallback(
    async (id: number, name: string, note: string) => {
      await repo.updateSupplier(db, id, name, note);
      await reload();
    },
    [db, reload]
  );

  const setSupplierActive = useCallback(
    async (id: number, active: boolean) => {
      await repo.setSupplierActive(db, id, active);
      await reload();
    },
    [db, reload]
  );

  const addProduct = useCallback(
    async (input: NewProduct) => {
      await repo.addProduct(db, input);
      await reload();
    },
    [db, reload]
  );

  const addSale = useCallback(
    async (input: NewSale) => {
      await repo.addSale(db, input);
      await reload();
    },
    [db, reload]
  );

  const value = useMemo(
    () => ({
      suppliers,
      products,
      sales,
      loading,
      error,
      reload,
      addSupplier,
      updateSupplier,
      setSupplierActive,
      addProduct,
      addSale,
    }),
    [
      suppliers,
      products,
      sales,
      loading,
      error,
      reload,
      addSupplier,
      updateSupplier,
      setSupplierActive,
      addProduct,
      addSale,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const value = useContext(DataContext);
  if (!value) {
    throw new Error('useData debe usarse dentro de DataProvider');
  }
  return value;
}
