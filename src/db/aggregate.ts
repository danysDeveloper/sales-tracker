import { LOSS_REASONS, type Product, type Sale, type Supplier } from './types';

const MONTH_LABELS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const REASON_ORDER = new Map<string, number>(
  LOSS_REASONS.map((reason, index): [string, number] => [reason, index])
);

export type Period = 'mes' | 'trimestre' | 'año';

export type CurrencyTotals = { usd: number; cup: number };

export function filterByPeriod(sales: Sale[], period: Period, now = new Date()): Sale[] {
  const months = period === 'mes' ? 1 : period === 'trimestre' ? 3 : 12;
  const start = new Date(now.getFullYear(), now.getMonth() - months + 1, 1).getTime();
  return sales.filter((sale) => new Date(sale.createdAt).getTime() >= start);
}

export function commissionTotals(sales: Sale[]): CurrencyTotals {
  return sales.reduce<CurrencyTotals>(
    (totals, sale) => {
      if (sale.commissionCurrency === 'CUP') {
        totals.cup += sale.commission;
      } else {
        totals.usd += sale.commission;
      }
      return totals;
    },
    { usd: 0, cup: 0 }
  );
}

export function summarize(sales: Sale[]) {
  const closed = sales.filter((sale) => sale.status !== 'perdida');
  const lost = sales.filter((sale) => sale.status === 'perdida');

  const earned = commissionTotals(sales.filter((sale) => sale.status === 'cobrada'));
  const pending = commissionTotals(sales.filter((sale) => sale.status === 'pendiente'));
  const closedValue = closed.reduce((sum, sale) => sum + sale.value, 0);
  const lostValue = lost.reduce((sum, sale) => sum + sale.value, 0);

  return {
    earnedUsd: earned.usd,
    earnedCup: earned.cup,
    pendingUsd: pending.usd,
    pendingCup: pending.cup,
    closedCount: closed.length,
    lostCount: lost.length,
    closedValue,
    lostValue,
    ticket: closed.length > 0 ? closedValue / closed.length : 0,
    closeRate: closed.length + lost.length > 0 ? closed.length / (closed.length + lost.length) : 0,
  };
}

export function monthlyCommissions(sales: Sale[], count = 6, now = new Date()) {
  const months: { key: string; label: string; usd: number; cup: number }[] = [];

  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: MONTH_LABELS[date.getMonth()],
      usd: 0,
      cup: 0,
    });
  }

  sales.forEach((sale) => {
    if (sale.status !== 'cobrada') {
      return;
    }
    const date = new Date(sale.createdAt);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const month = months.find((item) => item.key === key);
    if (!month) {
      return;
    }
    if (sale.commissionCurrency === 'CUP') {
      month.cup += sale.commission;
    } else {
      month.usd += sale.commission;
    }
  });

  return months;
}

export function supplierStats(suppliers: Supplier[], products: Product[], sales: Sale[]) {
  const closed = sales.filter((sale) => sale.status !== 'perdida');
  const globalValue = closed.reduce((sum, sale) => sum + sale.value, 0);

  return suppliers
    .map((supplier) => {
      const productIds = new Set(products.filter((p) => p.supplierId === supplier.id).map((p) => p.id));
      const supplierSales = closed.filter((sale) => productIds.has(sale.productId));
      const totalSales = supplierSales.reduce((sum, sale) => sum + sale.value, 0);
      const commissions = commissionTotals(
        supplierSales.filter((sale) => sale.status === 'cobrada')
      );

      return {
        id: supplier.id,
        name: supplier.name,
        active: supplier.active,
        note: supplier.note,
        products: productIds.size,
        salesCount: supplierSales.length,
        totalSales,
        commissionUsd: commissions.usd,
        commissionCup: commissions.cup,
        share: globalValue > 0 ? totalSales / globalValue : 0,
      };
    })
    .sort((a, b) => b.totalSales - a.totalSales);
}

export function productStats(products: Product[], sales: Sale[]) {
  const closed = sales.filter((sale) => sale.status !== 'perdida');
  const globalValue = closed.reduce((sum, sale) => sum + sale.value, 0);

  return products
    .map((product) => {
      const productSales = closed.filter((sale) => sale.productId === product.id);
      const totalSales = productSales.reduce((sum, sale) => sum + sale.value, 0);
      const commission = productSales
        .filter(
          (sale) =>
            sale.status === 'cobrada' && sale.commissionCurrency === product.commissionCurrency
        )
        .reduce((sum, sale) => sum + sale.commission, 0);

      return {
        id: product.id,
        name: product.name,
        supplierName: product.supplierName,
        price: product.price,
        baseCommission: product.commission,
        commissionCurrency: product.commissionCurrency,
        salesCount: productSales.length,
        totalSales,
        commission,
        share: globalValue > 0 ? totalSales / globalValue : 0,
      };
    })
    .sort((a, b) => b.totalSales - a.totalSales);
}

export function lossStats(sales: Sale[]) {
  const losses = sales.filter((sale) => sale.status === 'perdida');
  const counts = new Map<string, { count: number; firstIndex: number }>();

  losses.forEach((sale, index) => {
    const reason = sale.reason || 'Otra';
    const current = counts.get(reason);
    if (current) {
      current.count += 1;
    } else {
      counts.set(reason, { count: 1, firstIndex: index });
    }
  });

  const reasons = Array.from(counts.entries())
    .map(([name, { count, firstIndex }]) => ({
      name,
      count,
      firstIndex,
      share: losses.length > 0 ? count / losses.length : 0,
    }))
    .sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      const orderA = REASON_ORDER.get(a.name) ?? LOSS_REASONS.length;
      const orderB = REASON_ORDER.get(b.name) ?? LOSS_REASONS.length;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      return a.firstIndex - b.firstIndex;
    })
    .map(({ name, count, share }) => ({ name, count, share }));

  const lostCommissions = commissionTotals(losses);

  return {
    losses,
    reasons,
    totalValue: losses.reduce((sum, sale) => sum + sale.value, 0),
    lostCommissionUsd: lostCommissions.usd,
    lostCommissionCup: lostCommissions.cup,
    topReason: reasons[0]?.name ?? '',
  };
}
