import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useData } from '../data/DataContext';
import { Currency, LOSS_REASONS, SaleStatus } from '../db/types';
import { money, theme } from '../theme';
import {
  ChipGroup,
  Field,
  FormError,
  ModalShell,
  parseAmount,
  SelectField,
  TextField,
} from './forms';

const statusOptions: { value: SaleStatus; label: string }[] = [
  { value: 'cobrada', label: 'Cobrada' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'perdida', label: 'Pérdida' },
];

const currencyOptions: { value: Currency; label: string }[] = [
  { value: 'CUP', label: 'CUP' },
  { value: 'USD', label: 'USD' },
];

function errorText(cause: unknown): string {
  return cause instanceof Error ? cause.message : 'No se pudo guardar. Intenta de nuevo.';
}

export function SupplierForm({ onClose }: { onClose: () => void }) {
  const { addSupplier } = useData();
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!name.trim() || saving) {
      return;
    }
    setSaving(true);
    setError('');
    try {
      await addSupplier(name, note);
      onClose();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      visible
      title="Nuevo proveedor"
      onClose={onClose}
      onSubmit={submit}
      submitLabel={saving ? 'Guardando…' : 'Guardar proveedor'}
      canSubmit={Boolean(name.trim()) && !saving}
    >
      <Field label="Nombre del proveedor">
        <TextField
          value={name}
          onChangeText={setName}
          placeholder="Ej. TecnoAndes"
          autoCapitalize="words"
        />
      </Field>
      <Field label="Nota (opcional)" hint="Cómo lo contactas, grupo de WhatsApp, horarios…">
        <TextField
          value={note}
          onChangeText={setNote}
          placeholder="Ej. Grupo de WhatsApp, responde en la mañana"
          multiline
        />
      </Field>
      <FormError message={error} />
    </ModalShell>
  );
}

export function ProductForm({ onClose }: { onClose: () => void }) {
  const { suppliers, addProduct } = useData();
  const [name, setName] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [supplierPanelOpen, setSupplierPanelOpen] = useState(false);
  const [priceText, setPriceText] = useState('');
  const [commissionCurrency, setCommissionCurrency] = useState<Currency>('CUP');
  const [commissionText, setCommissionText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const price = parseAmount(priceText);
  const commission = parseAmount(commissionText);
  const canSubmit = Boolean(name.trim() && supplierId && price > 0) && !saving;

  const submit = async () => {
    if (!canSubmit) {
      return;
    }
    setSaving(true);
    setError('');
    try {
      await addProduct({
        name,
        supplierId: Number(supplierId),
        price,
        commission,
        commissionCurrency,
      });
      onClose();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      visible
      title="Nuevo producto"
      onClose={onClose}
      onSubmit={submit}
      submitLabel={saving ? 'Guardando…' : 'Guardar producto'}
      canSubmit={canSubmit}
    >
      {suppliers.length === 0 ? (
        <Text style={styles.warning}>
          Primero registra un proveedor en la pestaña Proveedores.
        </Text>
      ) : null}

      <Field label="Nombre del producto">
        <TextField
          value={name}
          onChangeText={setName}
          placeholder="Ej. Audífonos inalámbricos"
          autoCapitalize="sentences"
        />
      </Field>

      <Field label="Proveedor" elevated={supplierPanelOpen}>
        <SelectField
          options={suppliers.map((supplier) => ({
            value: String(supplier.id),
            label: supplier.name,
          }))}
          value={supplierId}
          onChange={setSupplierId}
          onVisibilityChange={setSupplierPanelOpen}
          placeholder="Selecciona un proveedor"
          emptyMessage="No hay proveedores disponibles."
        />
      </Field>

      <Field
        label="Precio de venta (USD)"
        hint={price > 0 ? money(price, 'USD') : 'Solo números, sin puntos'}
      >
        <TextField
          value={priceText}
          onChangeText={setPriceText}
          placeholder="Ej. 250000"
          keyboardType="number-pad"
        />
      </Field>

      <Field label="Moneda de la comisión">
        <ChipGroup
          options={currencyOptions}
          value={commissionCurrency}
          onChange={(next) => setCommissionCurrency(next as Currency)}
        />
      </Field>

      <Field
        label="Tu comisión por venta"
        hint={
          commission > 0
            ? money(commission, commissionCurrency)
            : 'Puede quedar en 0 y editarla en cada venta'
        }
      >
        <TextField
          value={commissionText}
          onChangeText={setCommissionText}
          placeholder="Ej. 37500"
          keyboardType="number-pad"
        />
      </Field>

      <FormError message={error} />
    </ModalShell>
  );
}

export function SaleForm({
  onClose,
  defaultStatus = 'pendiente',
}: {
  onClose: () => void;
  defaultStatus?: SaleStatus;
}) {
  const { products, addSale } = useData();
  const [productId, setProductId] = useState('');
  const [productPanelOpen, setProductPanelOpen] = useState(false);
  const [customer, setCustomer] = useState('');
  const [status, setStatus] = useState<SaleStatus>(defaultStatus);
  const [reason, setReason] = useState('');
  const [lossNote, setLossNote] = useState('');
  const [valueText, setValueText] = useState('');
  const [commissionText, setCommissionText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const selectProduct = (nextId: string) => {
    setProductId(nextId);
    const product = products.find((item) => String(item.id) === nextId);
    if (product) {
      setValueText(String(Math.round(product.price)));
      setCommissionText(String(Math.round(product.commission)));
    }
  };

  const value = parseAmount(valueText);
  const commission = parseAmount(commissionText);
  const selectedProduct = products.find((item) => String(item.id) === productId);
  const commissionCurrency: Currency = selectedProduct?.commissionCurrency ?? 'CUP';
  const needsReason = status === 'perdida';
  const canSubmit =
    Boolean(productId && customer.trim() && value > 0) && (!needsReason || Boolean(reason)) && !saving;

  const submit = async () => {
    if (!canSubmit) {
      return;
    }
    setSaving(true);
    setError('');
    try {
      await addSale({
        productId: Number(productId),
        customer,
        status,
        reason: needsReason ? (reason as (typeof LOSS_REASONS)[number]) : '',
        lossNote: needsReason && reason === 'Otra' ? lossNote.trim() : '',
        value,
        commission,
        commissionCurrency,
      });
      onClose();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      visible
      title={needsReason ? 'Registrar pérdida' : 'Registrar venta'}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={saving ? 'Guardando…' : 'Guardar'}
      canSubmit={canSubmit}
    >
      {products.length === 0 ? (
        <Text style={styles.warning}>
          Primero registra un proveedor y un producto para poder registrar ventas.
        </Text>
      ) : null}

      <Field label="Producto" elevated={productPanelOpen}>
        <SelectField
          options={products.map((product) => ({
            value: String(product.id),
            label: `${product.name} (${product.supplierName})`,
          }))}
          value={productId}
          onChange={selectProduct}
          onVisibilityChange={setProductPanelOpen}
          placeholder="Selecciona un producto"
          emptyMessage="No hay productos disponibles."
        />
      </Field>

      <Field label="Cliente" hint="Nombre o alias con el que lo reconoces">
        <TextField
          value={customer}
          onChangeText={setCustomer}
          placeholder="Ej. Andrea M."
          autoCapitalize="words"
        />
      </Field>

      <Field label="Estado de la venta">
        <ChipGroup
          options={statusOptions}
          value={status}
          onChange={(next) => setStatus(next as SaleStatus)}
        />
      </Field>

      {needsReason ? (
        <Field label="Motivo de la pérdida">
          <ChipGroup
            options={LOSS_REASONS.map((item) => ({ value: item, label: item }))}
            value={reason}
            onChange={setReason}
          />
        </Field>
      ) : null}

      {needsReason && reason === 'Otra' ? (
        <Field label="Explicación (opcional)" hint="Cuéntanos brevemente qué pasó">
          <TextField
            value={lossNote}
            onChangeText={setLossNote}
            placeholder="Ej. Eligió otra marca por el tiempo de entrega"
            multiline
            numberOfLines={3}
          />
        </Field>
      ) : null}

      <Field
        label="Valor de la venta (USD)"
        hint={value > 0 ? money(value, 'USD') : 'Solo números'}
      >
        <TextField
          value={valueText}
          onChangeText={setValueText}
          placeholder="Ej. 250000"
          keyboardType="number-pad"
        />
      </Field>

      <Field
        label={selectedProduct ? `Tu comisión (${commissionCurrency})` : 'Tu comisión'}
        hint={
          commission > 0
            ? money(commission, commissionCurrency)
            : 'Se prellena desde el producto'
        }
      >
        <TextField
          value={commissionText}
          onChangeText={setCommissionText}
          placeholder="Ej. 37500"
          keyboardType="number-pad"
        />
      </Field>

      <FormError message={error} />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  warning: {
    ...theme.type.label,
    color: theme.colors.warning,
    backgroundColor: theme.colors.warningSoft,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
});
