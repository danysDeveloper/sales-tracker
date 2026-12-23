import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useData } from '../data/DataContext';
import { commissionTotals, supplierStats } from '../db/aggregate';
import type { Supplier } from '../db/types';
import { amount, theme } from '../theme';
import { RemoveSupplierForm, SupplierForm } from './EntryForms';
import { FormError, PrimaryButton, SecondaryButton } from './forms';
import { Badge, Bar, Card, EmptyNote, ScreenHeader, SectionTitle } from './ui';

function actionErrorText(cause: unknown): string {
  return cause instanceof Error
    ? cause.message
    : 'No se pudo actualizar el proveedor. Intenta de nuevo.';
}

const SalesBySupplier: React.FC = () => {
  const { suppliers, products, sales, setSupplierActive } = useData();
  const [formVisible, setFormVisible] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [removingSupplier, setRemovingSupplier] = useState<Supplier | null>(null);
  const [showRemoved, setShowRemoved] = useState(false);
  const [busySupplierId, setBusySupplierId] = useState<number | null>(null);
  const [actionError, setActionError] = useState('');

  const activeSuppliers = suppliers.filter((supplier) => supplier.active);
  const removedSuppliers = suppliers.filter((supplier) => !supplier.active);
  const stats = supplierStats(activeSuppliers, products, sales);
  const closedSales = sales.filter((sale) => sale.status !== 'perdida');
  const totalSales = closedSales.reduce((sum, sale) => sum + sale.value, 0);
  const paidSales = closedSales.filter((sale) => sale.status === 'cobrada');
  const totals = commissionTotals(paidSales);
  const activeCount = activeSuppliers.length;

  const openEdit = (id: number) => {
    const target = suppliers.find((supplier) => supplier.id === id);
    if (target) {
      setEditingSupplier(target);
    }
  };

  const openRemove = (id: number) => {
    const target = suppliers.find((supplier) => supplier.id === id);
    if (target) {
      setRemovingSupplier(target);
    }
  };

  const reactivate = async (supplier: Supplier) => {
    if (busySupplierId !== null) {
      return;
    }
    setActionError('');
    setBusySupplierId(supplier.id);
    try {
      await setSupplierActive(supplier.id, true);
      if (removedSuppliers.length === 1) {
        setShowRemoved(false);
      }
    } catch (cause) {
      setActionError(actionErrorText(cause));
    } finally {
      setBusySupplierId(null);
    }
  };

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

      {suppliers.length > 0 && activeSuppliers.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No tienes proveedores activos</Text>
          <EmptyNote>
            Agrega uno nuevo o revisa los eliminados para reactivar el que necesites.
          </EmptyNote>
        </Card>
      ) : null}

      {actionError ? <FormError message={actionError} /> : null}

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
            <Badge label="Activo" tone="positive" />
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

          <View style={styles.actions}>
            <View style={styles.actionSlot}>
              <SecondaryButton label="Editar" onPress={() => openEdit(supplier.id)} />
            </View>
            <View style={styles.actionSlot}>
              <SecondaryButton
                label="Eliminar"
                tone="danger"
                onPress={() => openRemove(supplier.id)}
              />
            </View>
          </View>
        </Card>
      ))}

      {removedSuppliers.length > 0 ? (
        <View style={styles.removedSection}>
          <SecondaryButton
            label={showRemoved ? 'Ocultar eliminados' : `Ver eliminados (${removedSuppliers.length})`}
            onPress={() => setShowRemoved((current) => !current)}
          />
          {showRemoved ? (
            <View style={styles.removedList}>
              <SectionTitle>{`Proveedores eliminados (${removedSuppliers.length})`}</SectionTitle>
              <EmptyNote>
                No aparecen en la lista ni en los formularios de productos y ventas nuevos. Sus
                productos, ventas y comisiones históricas se conservan.
              </EmptyNote>
              {removedSuppliers.map((supplier) => (
                <Card key={supplier.id} style={styles.removedCard}>
                  <View style={styles.rowTop}>
                    <View style={styles.nameWrap}>
                      <Text style={styles.name} numberOfLines={1}>
                        {supplier.name}
                      </Text>
                      {supplier.note ? (
                        <Text style={styles.note} numberOfLines={2}>
                          {supplier.note}
                        </Text>
                      ) : null}
                    </View>
                    <Badge label="Eliminado" tone="neutral" />
                  </View>
                  <View style={styles.removedAction}>
                    <SecondaryButton
                      label={busySupplierId === supplier.id ? 'Reactivando…' : 'Reactivar'}
                      disabled={busySupplierId !== null}
                      onPress={() => {
                        void reactivate(supplier);
                      }}
                    />
                  </View>
                </Card>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {formVisible ? <SupplierForm onClose={() => setFormVisible(false)} /> : null}
      {editingSupplier ? (
        <SupplierForm
          key={editingSupplier.id}
          supplier={editingSupplier}
          onClose={() => setEditingSupplier(null)}
        />
      ) : null}
      {removingSupplier ? (
        <RemoveSupplierForm
          supplier={removingSupplier}
          onClose={() => setRemovingSupplier(null)}
        />
      ) : null}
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
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  actionSlot: {
    flex: 1,
  },
  removedSection: {
    gap: 12,
  },
  removedList: {
    gap: 12,
  },
  removedCard: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  removedAction: {
    marginTop: 12,
  },
});

export default SalesBySupplier;
