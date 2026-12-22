import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useData } from '../data/DataContext';
import { commissionTotals, supplierStats } from '../db/aggregate';
import { amount, theme } from '../theme';
import { SupplierForm } from './EntryForms';
import { PrimaryButton } from './forms';
import { Badge, Bar, Card, EmptyNote, ScreenHeader } from './ui';

const SalesBySupplier: React.FC = () => {
  const { suppliers, products, sales } = useData();
  const [formVisible, setFormVisible] = useState(false);

  const stats = supplierStats(suppliers, products, sales);
  const closedSales = sales.filter((sale) => sale.status !== 'perdida');
  const totalSales = closedSales.reduce((sum, sale) => sum + sale.value, 0);
  const paidSales = closedSales.filter((sale) => sale.status === 'cobrada');
  const totals = commissionTotals(paidSales);
  const activeCount = suppliers.filter((supplier) => supplier.active).length;

  return (
    <View style={styles.container}>
      <ScreenHeader subtitle="Origen de tus ventas" title="Proveedores" />

      <PrimaryButton label="Agregar proveedor" onPress={() => setFormVisible(true)} />

      {suppliers.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Empieza por tus proveedores</Text>
          <EmptyNote>
            Registra cada proveedor de tus grupos de WhatsApp. Después podrás agregar sus productos y
            ver cuánto te genera cada uno.
          </EmptyNote>
        </Card>
      ) : (
        <Card style={styles.summary}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Ventas USD</Text>
              <Text
                style={styles.summaryValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {amount(totalSales)}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Comisión USD</Text>
              <Text
                style={styles.summaryValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {amount(totals.usd)}
              </Text>
            </View>
          </View>
          <View style={styles.summaryRule} />
          <View style={styles.summaryRow}>
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Comisión CUP</Text>
              <Text
                style={styles.summaryValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {amount(totals.cup)}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Activos</Text>
              <Text
                style={styles.summaryValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {activeCount} de {suppliers.length}
              </Text>
            </View>
          </View>
        </Card>
      )}

      {stats.map((supplier, index) => (
        <Card key={supplier.id}>
          <View style={styles.rowTop}>
            <View style={styles.nameWrap}>
              <Text style={styles.name} numberOfLines={1}>
                {supplier.name}
              </Text>
              {supplier.note ? (
                <Text style={styles.note} numberOfLines={1}>
                  {supplier.note}
                </Text>
              ) : null}
            </View>
            <Badge
              label={supplier.active ? 'Activo' : 'Pausado'}
              tone={supplier.active ? 'positive' : 'neutral'}
            />
          </View>

          <View style={styles.metrics}>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Ventas USD</Text>
              <Text
                style={styles.metricValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {amount(supplier.totalSales)}
              </Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Comisión USD</Text>
              <Text
                style={styles.metricValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {amount(supplier.commissionUsd)}
              </Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Comisión CUP</Text>
              <Text
                style={styles.metricValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {amount(supplier.commissionCup)}
              </Text>
            </View>
          </View>

          <View style={styles.subMetrics}>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Productos</Text>
              <Text style={styles.metricValue}>{supplier.products}</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Ventas cerradas</Text>
              <Text style={styles.metricValue}>{supplier.salesCount}</Text>
            </View>
          </View>

          <View style={styles.shareRow}>
            <Bar ratio={supplier.share} tone={index === 0 ? 'brand' : 'ink'} />
            <Text style={styles.shareText}>
              {supplier.totalSales > 0
                ? `${Math.round(supplier.share * 100)}% de tus ventas`
                : 'Sin ventas cerradas todavía'}
            </Text>
          </View>
        </Card>
      ))}

      {formVisible ? <SupplierForm onClose={() => setFormVisible(false)} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  emptyCard: {
    marginTop: 8,
    gap: 8,
  },
  emptyTitle: {
    ...theme.type.cardTitle,
    color: theme.colors.ink,
  },
  summary: {
    marginTop: 2,
    padding: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  summaryCol: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  summaryDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: theme.colors.rule,
    marginHorizontal: 10,
  },
  summaryRule: {
    height: 1,
    backgroundColor: theme.colors.rule,
    marginVertical: 10,
  },
  summaryLabel: {
    ...theme.type.micro,
    color: theme.colors.muted,
  },
  summaryValue: {
    ...theme.type.figureMd,
    color: theme.colors.ink,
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
    gap: 2,
  },
  name: {
    ...theme.type.cardTitle,
    color: theme.colors.ink,
  },
  note: {
    ...theme.type.label,
    color: theme.colors.muted,
  },
  metrics: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  subMetrics: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  metric: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  metricLabel: {
    ...theme.type.micro,
    color: theme.colors.muted,
  },
  metricValue: {
    ...theme.type.figureSm,
    color: theme.colors.ink,
  },
  shareRow: {
    marginTop: 14,
    gap: 6,
  },
  shareText: {
    ...theme.type.label,
    color: theme.colors.muted,
  },
});

export default SalesBySupplier;
