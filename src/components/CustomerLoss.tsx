import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useData } from '../data/DataContext';
import { lossStats } from '../db/aggregate';
import { amount, money, theme } from '../theme';
import { SaleForm } from './EntryForms';
import { PrimaryButton } from './forms';
import { Badge, Bar, Card, EmptyNote, InkPlate, ScreenHeader, SectionTitle } from './ui';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function shortDate(iso: string) {
  const date = new Date(iso);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

const advice: Record<string, string> = {
  Precio:
    'Antes de bajar el precio, reencuadra el valor: garantía del proveedor, envío incluido y tiempos de entrega.',
  Competencia:
    'Refuerza lo que tu proveedor te da y el otro no: respuesta rápida, garantía y seguimiento.',
  Producto:
    'Revisa disponibilidad y variedad con el proveedor; si falta, ten una alternativa lista.',
  Servicio:
    'Aclara tiempos de entrega y mantén informado al cliente durante todo el proceso.',
};

const CustomerLoss: React.FC = () => {
  const { sales } = useData();
  const [formVisible, setFormVisible] = useState(false);

  const stats = lossStats(sales);
  const insight = advice[stats.topReason] ?? 'Registra el motivo de cada pérdida para detectar patrones.';

  return (
    <View style={styles.container}>
      <ScreenHeader subtitle="Clientes que no cerraron" title="Por qué pierdes ventas" />

      <PrimaryButton label="Registrar pérdida" onPress={() => setFormVisible(true)} />

      <InkPlate>
        <View style={styles.totalTop}>
          <View style={styles.totalText}>
            <Text style={styles.totalLabel}>Valor no cerrado (USD)</Text>
            <Text
              style={styles.totalValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {amount(stats.totalValue)}
            </Text>
          </View>
          <Badge
            label={`${stats.losses.length} ${
              stats.losses.length === 1 ? 'cliente' : 'clientes'
            }`}
            tone="negative"
          />
        </View>
        <View style={styles.lostFigures}>
          <View style={styles.lostFigureCol}>
            <Text style={styles.lostFigureLabel}>Comisión perdida USD</Text>
            <Text
              style={styles.lostFigureValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {amount(stats.lostCommissionUsd)}
            </Text>
          </View>
          <View style={styles.lostFigureCol}>
            <Text style={styles.lostFigureLabel}>Comisión perdida CUP</Text>
            <Text
              style={styles.lostFigureValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {amount(stats.lostCommissionCup)}
            </Text>
          </View>
        </View>
      </InkPlate>

      {stats.reasons.length === 0 ? (
        <Card>
          <EmptyNote>
            Todavía no has registrado pérdidas. Cuando una venta no cierre, regístrala con su motivo
            para descubrir por qué se te escapan.
          </EmptyNote>
        </Card>
      ) : (
        <>
          <Card>
            <SectionTitle>Motivos</SectionTitle>
            {stats.reasons.map((reason, index) => (
              <View key={reason.name} style={styles.reasonRow}>
                <View style={styles.reasonTop}>
                  <Text style={styles.reasonName} numberOfLines={1}>
                    {reason.name}
                  </Text>
                  <View style={styles.reasonMeta}>
                    <Text style={styles.reasonCount} numberOfLines={1}>
                      {reason.count} {reason.count === 1 ? 'cliente' : 'clientes'}
                    </Text>
                    <Text style={styles.reasonShare}>{Math.round(reason.share * 100)}%</Text>
                  </View>
                </View>
                <Bar ratio={reason.share} tone={index === 0 ? 'brand' : 'muted'} />
              </View>
            ))}
          </Card>

          <View style={styles.insight}>
            <Text style={styles.insightTitle}>{stats.topReason} es la fuga principal</Text>
            <Text style={styles.insightText}>{insight}</Text>
          </View>
        </>
      )}

      {stats.losses.length > 0 ? <SectionTitle>Últimas salidas</SectionTitle> : null}
      {stats.losses.map((loss) => (
        <Card key={loss.id} style={styles.lossCard}>
          <View style={styles.lossRow}>
            <View style={styles.lossLeft}>
              <Text style={styles.lossName} numberOfLines={1}>
                {loss.customer}
              </Text>
              <Text style={styles.lossProduct} numberOfLines={1}>
                {loss.productName}, {loss.supplierName}
              </Text>
              <Text style={styles.lossCommission} numberOfLines={1}>
                Comisión perdida: {money(loss.commission, loss.commissionCurrency)}
              </Text>
            </View>
            <View style={styles.lossRight}>
              <Badge
                label={loss.reason || 'Otra'}
                tone={loss.reason === 'Precio' ? 'brand' : 'neutral'}
              />
              <Text
                style={styles.lossValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                {money(loss.value, 'USD')}
              </Text>
            </View>
          </View>
          {loss.reason === 'Otra' && loss.lossNote ? (
            <Text style={styles.lossNote}>
              <Text style={styles.lossNoteLabel}>Explicación: </Text>
              {loss.lossNote}
            </Text>
          ) : null}
          <Text style={styles.lossDate}>{shortDate(loss.createdAt)}</Text>
        </Card>
      ))}

      {formVisible ? <SaleForm onClose={() => setFormVisible(false)} defaultStatus="perdida" /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  totalTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  totalText: {
    flexShrink: 1,
    minWidth: 0,
  },
  totalLabel: {
    ...theme.type.label,
    color: theme.colors.onInkMuted,
    marginBottom: 4,
  },
  totalValue: {
    ...theme.type.figureLg,
    color: theme.colors.onInk,
  },
  lostFigures: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 16,
  },
  lostFigureCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  lostFigureLabel: {
    ...theme.type.label,
    color: theme.colors.onInkMuted,
  },
  lostFigureValue: {
    ...theme.type.figureMd,
    color: theme.colors.onInk,
  },
  reasonRow: {
    marginBottom: 14,
    gap: 6,
  },
  reasonTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  reasonName: {
    ...theme.type.bodyStrong,
    color: theme.colors.ink,
    flexShrink: 1,
  },
  reasonMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reasonCount: {
    ...theme.type.label,
    color: theme.colors.muted,
    fontVariant: ['tabular-nums'],
  },
  reasonShare: {
    ...theme.type.labelStrong,
    color: theme.colors.inkSoft,
    fontVariant: ['tabular-nums'],
    minWidth: 34,
    textAlign: 'right',
  },
  insight: {
    backgroundColor: theme.colors.brandSoft,
    borderRadius: theme.radius.md,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.brand,
    padding: 14,
  },
  insightTitle: {
    ...theme.type.section,
    color: theme.colors.ink,
    marginBottom: 6,
  },
  insightText: {
    ...theme.type.body,
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.inkSoft,
  },
  lossCard: {
    padding: 14,
  },
  lossRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  lossLeft: {
    flexShrink: 1,
    minWidth: 0,
    gap: 2,
  },
  lossName: {
    ...theme.type.bodyStrong,
    color: theme.colors.ink,
  },
  lossProduct: {
    ...theme.type.label,
    color: theme.colors.muted,
  },
  lossCommission: {
    ...theme.type.micro,
    color: theme.colors.muted,
  },
  lossRight: {
    alignItems: 'flex-end',
    gap: 6,
    flexShrink: 0,
  },
  lossValue: {
    ...theme.type.figureSm,
    color: theme.colors.negative,
  },
  lossNote: {
    ...theme.type.body,
    fontSize: 13,
    lineHeight: 19,
    color: theme.colors.inkSoft,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.rule,
  },
  lossNoteLabel: {
    fontWeight: '600',
    color: theme.colors.ink,
  },
  lossDate: {
    ...theme.type.micro,
    color: theme.colors.muted,
    marginTop: 8,
  },
});

export default CustomerLoss;
