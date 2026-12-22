import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useData } from '../data/DataContext';
import { commissionTotals, productStats } from '../db/aggregate';
import { amount, money, theme } from '../theme';
import { ProductForm } from './EntryForms';
import { PrimaryButton } from './forms';
import { Bar, Card, EmptyNote, InkPlate, ScreenHeader, SectionTitle } from './ui';

const TopProducts: React.FC = () => {
  const { suppliers, products, sales } = useData();
  const [formVisible, setFormVisible] = useState(false);

  const stats = productStats(products, sales);
  const closedSales = sales.filter((sale) => sale.status !== 'perdida');
  const totalSales = closedSales.reduce((sum, sale) => sum + sale.value, 0);
  const paidSales = closedSales.filter((sale) => sale.status === 'cobrada');
  const totals = commissionTotals(paidSales);
  const top = stats[0];
  const hasSales = totalSales > 0;

  return (
    <View style={styles.container}>
      <ScreenHeader subtitle="Qué se vende" title="Productos" />

      <PrimaryButton label="Agregar producto" onPress={() => setFormVisible(true)} />

      {products.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Aún no tienes productos</Text>
          <EmptyNote>
            {suppliers.length === 0
              ? 'Primero registra un proveedor en la pestaña Proveedores y luego agrega sus productos con precio y comisión.'
              : 'Agrega los productos que publicas con su precio y la comisión que ganas por venta.'}
          </EmptyNote>
        </Card>
      ) : (
        <>
          {hasSales && top ? (
            <InkPlate>
              <Text style={styles.topLabel}>Tu categoría más fuerte</Text>
              <Text style={styles.topName} numberOfLines={1}>
                {top.name}
              </Text>
              <View style={styles.topMeta}>
                <Text style={styles.topShare}>{Math.round(top.share * 100)}% de tus ventas</Text>
                <Text
                  style={styles.topCommission}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                >
                  {money(top.commission, top.commissionCurrency)} en comisión
                </Text>
              </View>
            </InkPlate>
          ) : (
            <Card>
              <EmptyNote>
                Los productos están listos. Cuando registres ventas verás aquí tu ranking real.
              </EmptyNote>
            </Card>
          )}

          <Card>
            <SectionTitle>Ranking por ventas</SectionTitle>
            {stats.map((product, index) => (
              <View
                key={product.id}
                style={[styles.row, index === stats.length - 1 ? null : styles.rowBorder]}
              >
                <Text style={styles.rank}>{index + 1}</Text>
                <View style={styles.rowBody}>
                  <View style={styles.rowTop}>
                    <View style={styles.nameWrap}>
                      <Text style={styles.name} numberOfLines={1}>
                        {product.name}
                      </Text>
                      <Text style={styles.supplier} numberOfLines={1}>
                        {product.supplierName}
                      </Text>
                    </View>
                    <Text
                      style={styles.sales}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.75}
                    >
                      {money(product.totalSales, 'USD')}
                    </Text>
                  </View>
                  <Bar
                    ratio={product.share}
                    tone={index === 0 && hasSales ? 'brand' : 'ink'}
                  />
                  <View style={styles.commissionRow}>
                    <Text style={styles.commission} numberOfLines={1}>
                      {product.salesCount} {product.salesCount === 1 ? 'venta' : 'ventas'}
                    </Text>
                    <Text
                      style={[styles.commission, styles.commissionAmount]}
                      numberOfLines={1}
                    >
                      {money(product.commission, product.commissionCurrency)} de comisión
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </Card>

          {hasSales ? (
            <Card>
              <View style={styles.footerRow}>
                <View style={styles.footerCol}>
                  <Text style={styles.footerLabel}>Ventas USD</Text>
                  <Text
                    style={styles.footerValue}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}
                  >
                    {amount(totalSales)}
                  </Text>
                </View>
                <View style={styles.footerCol}>
                  <Text style={styles.footerLabel}>Comisión USD</Text>
                  <Text
                    style={styles.footerValue}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}
                  >
                    {amount(totals.usd)}
                  </Text>
                </View>
                <View style={styles.footerCol}>
                  <Text style={styles.footerLabel}>Comisión CUP</Text>
                  <Text
                    style={styles.footerValue}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}
                  >
                    {amount(totals.cup)}
                  </Text>
                </View>
              </View>
            </Card>
          ) : null}
        </>
      )}

      {formVisible ? <ProductForm onClose={() => setFormVisible(false)} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  emptyCard: {
    marginTop: 2,
    gap: 8,
  },
  emptyTitle: {
    ...theme.type.cardTitle,
    color: theme.colors.ink,
  },
  topLabel: {
    ...theme.type.label,
    color: theme.colors.onInkMuted,
  },
  topName: {
    ...theme.type.plateTitle,
    color: theme.colors.onInk,
    marginTop: 4,
  },
  topMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
    flexWrap: 'wrap',
  },
  topShare: {
    ...theme.type.label,
    color: theme.colors.onInkMuted,
  },
  topCommission: {
    ...theme.type.figureMd,
    color: theme.colors.brand,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.rule,
  },
  rank: {
    ...theme.type.figureSm,
    color: theme.colors.muted,
    width: 20,
    fontWeight: '600',
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  nameWrap: {
    flexShrink: 1,
    minWidth: 0,
  },
  name: {
    ...theme.type.bodyStrong,
    color: theme.colors.ink,
  },
  supplier: {
    ...theme.type.label,
    color: theme.colors.muted,
  },
  sales: {
    ...theme.type.figureSm,
    color: theme.colors.ink,
    textAlign: 'right',
    flexShrink: 0,
  },
  commissionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  commission: {
    ...theme.type.micro,
    color: theme.colors.muted,
    fontVariant: ['tabular-nums'],
  },
  commissionAmount: {
    flexShrink: 1,
    textAlign: 'right',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
  },
  footerCol: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  footerLabel: {
    ...theme.type.micro,
    color: theme.colors.muted,
  },
  footerValue: {
    ...theme.type.figureMd,
    color: theme.colors.ink,
  },
});

export default TopProducts;
