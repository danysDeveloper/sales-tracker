import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useData } from '../data/DataContext';
import {
  filterByPeriod,
  lossStats,
  monthlyCommissions,
  Period,
  summarize,
} from '../db/aggregate';
import { amount, money, shortMoney, theme } from '../theme';
import { SaleForm } from './EntryForms';
import { PrimaryButton } from './forms';
import { Badge, Bar, Card, Chip, EmptyNote, InkPlate, ScreenHeader, SectionTitle } from './ui';

const periods: { value: Period; label: string; heroLabel: string }[] = [
  { value: 'mes', label: 'Este mes', heroLabel: 'este mes' },
  { value: 'trimestre', label: 'Trimestre', heroLabel: 'este trimestre' },
  { value: 'año', label: 'Año', heroLabel: 'este año' },
];

const Dashboard: React.FC = () => {
  const { sales, products, loading } = useData();
  const [period, setPeriod] = useState<Period>('mes');
  const [saleFormVisible, setSaleFormVisible] = useState(false);

  const filtered = filterByPeriod(sales, period);
  const summary = summarize(filtered);
  const losses = lossStats(filtered);
  const months = monthlyCommissions(sales, 6);
  const maxUsd = Math.max(1, ...months.map((month) => month.usd));
  const maxCup = Math.max(1, ...months.map((month) => month.cup));
  const noMonthlyCommissions = months.every((month) => month.usd === 0 && month.cup === 0);

  return (
    <View style={styles.container}>
      <ScreenHeader subtitle="Panel personal" title="Tus ventas, en claro." />

      <View style={styles.chips}>
        {periods.map((item) => (
          <Chip
            key={item.value}
            label={item.label}
            active={period === item.value}
            onPress={() => setPeriod(item.value)}
          />
        ))}
      </View>

      <PrimaryButton label="Registrar venta" onPress={() => setSaleFormVisible(true)} />

      <InkPlate style={styles.hero}>
        <Text style={styles.heroLabel}>
          Comisión cobrada, {periods.find((item) => item.value === period)?.heroLabel}
        </Text>
        <View style={styles.heroFigures}>
          <View style={styles.heroFigure}>
            <Text style={styles.heroFigureLabel}>USD</Text>
            <Text
              style={styles.heroFigureValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.55}
            >
              {amount(summary.earnedUsd)}
            </Text>
          </View>
          <View style={styles.heroFigure}>
            <Text style={styles.heroFigureLabel}>CUP</Text>
            <Text
              style={styles.heroFigureValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.55}
            >
              {amount(summary.earnedCup)}
            </Text>
          </View>
        </View>
        <View style={styles.heroMeta}>
          <Badge
            label={`${summary.closedCount} ${
              summary.closedCount === 1 ? 'venta cerrada' : 'ventas cerradas'
            }`}
            tone="positive"
          />
          <Text style={styles.heroMetaText}>
            Por cobrar: {money(summary.pendingUsd, 'USD')} y {money(summary.pendingCup, 'CUP')}
          </Text>
        </View>
        <View style={styles.heroCharts}>
          <View style={styles.heroChartGroup}>
            <Text style={styles.heroChartLabel}>USD</Text>
            <View style={styles.heroBars}>
              {months.map((month, index) => (
                <View key={month.key} style={styles.heroBarSlot}>
                  <View
                    style={[
                      styles.heroBar,
                      {
                        height: Math.max(4, (month.usd / maxUsd) * 36),
                        backgroundColor:
                          index === months.length - 1
                            ? theme.colors.brand
                            : theme.colors.onInkFaint,
                      },
                    ]}
                  />
                </View>
              ))}
            </View>
          </View>
          <View style={styles.heroChartGroup}>
            <Text style={styles.heroChartLabel}>CUP</Text>
            <View style={styles.heroBars}>
              {months.map((month, index) => (
                <View key={month.key} style={styles.heroBarSlot}>
                  <View
                    style={[
                      styles.heroBar,
                      {
                        height: Math.max(4, (month.cup / maxCup) * 36),
                        backgroundColor:
                          index === months.length - 1
                            ? theme.colors.brand
                            : theme.colors.onInkFaint,
                      },
                    ]}
                  />
                </View>
              ))}
            </View>
          </View>
        </View>
      </InkPlate>

      <View style={styles.kpiRow}>
        <Card style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Ticket promedio</Text>
          {summary.ticket > 0 ? (
            <View style={styles.kpiFigureRow}>
              <Text
                style={styles.kpiValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
              >
                {amount(summary.ticket)}
              </Text>
              <Text style={styles.kpiCode}>USD</Text>
            </View>
          ) : (
            <Text
              style={styles.kpiValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.72}
            >
              —
            </Text>
          )}
        </Card>
        <Card style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Tasa de cierre</Text>
          <Text
            style={styles.kpiValue}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.72}
          >
            {summary.closedCount + summary.lostCount > 0
              ? `${Math.round(summary.closeRate * 100)}%`
              : '—'}
          </Text>
        </Card>
        <Card style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Por cobrar</Text>
          <View style={styles.kpiPendingRows}>
            <View style={styles.kpiPendingRow}>
              <Text
                style={styles.kpiPendingValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
              >
                {amount(summary.pendingUsd)}
              </Text>
              <Text style={styles.kpiCode}>USD</Text>
            </View>
            <View style={styles.kpiPendingRow}>
              <Text
                style={styles.kpiPendingValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
              >
                {amount(summary.pendingCup)}
              </Text>
              <Text style={styles.kpiCode}>CUP</Text>
            </View>
          </View>
        </Card>
      </View>

      <Card>
        <SectionTitle>Comisiones por mes</SectionTitle>
        {noMonthlyCommissions ? (
          <EmptyNote>
            Aún no hay comisiones cobradas. Registra tu primera venta para ver la evolución.
          </EmptyNote>
        ) : (
          <View style={styles.chartPanels}>
            <View style={styles.chartPanel}>
              <Text style={styles.chartPanelLabel}>USD</Text>
              <View style={styles.chartCols}>
                {months.map((month) => (
                  <View key={month.key} style={styles.chartSlot}>
                    <Text style={styles.chartValue}>{shortMoney(month.usd)}</Text>
                    <View style={styles.chartTrack}>
                      <View
                        style={[
                          styles.chartBar,
                          {
                            height: Math.max(6, (month.usd / maxUsd) * 72),
                            backgroundColor: theme.colors.ink,
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>
            <View style={styles.chartPanel}>
              <Text style={styles.chartPanelLabel}>CUP</Text>
              <View style={styles.chartCols}>
                {months.map((month) => (
                  <View key={month.key} style={styles.chartSlot}>
                    <Text style={styles.chartValue}>{shortMoney(month.cup)}</Text>
                    <View style={styles.chartTrack}>
                      <View
                        style={[
                          styles.chartBar,
                          {
                            height: Math.max(6, (month.cup / maxCup) * 72),
                            backgroundColor: theme.colors.brand,
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>
            <View style={styles.chartMonths}>
              {months.map((month) => (
                <Text key={month.key} style={styles.chartMonth}>
                  {month.label}
                </Text>
              ))}
            </View>
          </View>
        )}
      </Card>

      <Card>
        <View style={styles.lossHeader}>
          <View style={styles.lossHeaderText}>
            <Text style={styles.lossTitle}>Pérdidas del periodo</Text>
            <Text style={styles.lossSub}>
              {losses.losses.length === 0
                ? 'Sin pérdidas registradas'
                : losses.losses.length === 1
                  ? '1 cliente no cerró'
                  : `${losses.losses.length} clientes no cerraron`}
            </Text>
          </View>
          <View style={styles.lossHeaderRight}>
            <Text style={styles.lossHeaderLabel}>Valor no cerrado (USD)</Text>
            <Text
              style={styles.lossValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {amount(losses.totalValue)}
            </Text>
          </View>
        </View>
        <View style={styles.lossCommissions}>
          <View style={styles.lossCommissionCol}>
            <Text style={styles.lossCommissionLabel}>Comisión perdida USD</Text>
            <Text
              style={styles.lossCommissionValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {amount(losses.lostCommissionUsd)}
            </Text>
          </View>
          <View style={styles.lossCommissionCol}>
            <Text style={styles.lossCommissionLabel}>Comisión perdida CUP</Text>
            <Text
              style={styles.lossCommissionValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {amount(losses.lostCommissionCup)}
            </Text>
          </View>
        </View>
        {losses.reasons.length > 0 ? (
          <>
            <View style={styles.lossBarRow}>
              <Bar ratio={losses.reasons[0].share} tone="negative" height={8} />
            </View>
            <Text style={styles.lossReason}>
              {losses.topReason} es el motivo principal: {losses.reasons[0].count} de{' '}
              {losses.losses.length} {losses.losses.length === 1 ? 'salida' : 'salidas'}.
            </Text>
          </>
        ) : null}
      </Card>

      <EmptyNote>
        {loading
          ? 'Cargando tus datos…'
          : products.length === 0
            ? 'Para registrar una venta primero agrega un proveedor y un producto.'
            : 'Tus datos se guardan en este dispositivo. Nada se envía a internet.'}
      </EmptyNote>

      {saleFormVisible ? <SaleForm onClose={() => setSaleFormVisible(false)} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  hero: {
    padding: 20,
  },
  heroLabel: {
    ...theme.type.label,
    color: theme.colors.onInkMuted,
  },
  heroFigures: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 6,
  },
  heroFigure: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  heroFigureLabel: {
    ...theme.type.label,
    color: theme.colors.onInkMuted,
  },
  heroFigureValue: {
    ...theme.type.figureLg,
    color: theme.colors.onInk,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    flexWrap: 'wrap',
  },
  heroMetaText: {
    ...theme.type.label,
    color: theme.colors.onInkMuted,
    flexShrink: 1,
  },
  heroCharts: {
    gap: 10,
    marginTop: 18,
  },
  heroChartGroup: {
    gap: 6,
  },
  heroChartLabel: {
    ...theme.type.micro,
    color: theme.colors.onInkMuted,
  },
  heroBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    height: 36,
  },
  heroBarSlot: {
    flex: 1,
    alignItems: 'center',
  },
  heroBar: {
    width: 10,
    borderRadius: 5,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    minHeight: 96,
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 16,
  },
  kpiLabel: {
    ...theme.type.micro,
    color: theme.colors.muted,
  },
  kpiValue: {
    ...theme.type.figureMd,
    color: theme.colors.ink,
    flexShrink: 1,
  },
  kpiFigureRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  kpiCode: {
    ...theme.type.micro,
    color: theme.colors.muted,
    flexShrink: 0,
  },
  kpiPendingRows: {
    gap: 2,
  },
  kpiPendingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 4,
  },
  kpiPendingValue: {
    ...theme.type.figureSm,
    color: theme.colors.ink,
    flexShrink: 1,
  },
  chartPanels: {
    gap: 14,
    marginTop: 4,
  },
  chartPanel: {
    gap: 6,
  },
  chartPanelLabel: {
    ...theme.type.micro,
    fontWeight: '600',
    color: theme.colors.muted,
  },
  chartCols: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  chartSlot: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    minWidth: 0,
  },
  chartValue: {
    ...theme.type.micro,
    color: theme.colors.muted,
    fontVariant: ['tabular-nums'],
  },
  chartTrack: {
    height: 72,
    width: '100%',
    justifyContent: 'flex-end',
  },
  chartBar: {
    width: '100%',
    borderRadius: 6,
  },
  chartMonths: {
    flexDirection: 'row',
    gap: 8,
  },
  chartMonth: {
    ...theme.type.micro,
    color: theme.colors.muted,
    flex: 1,
    textAlign: 'center',
  },
  lossHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  lossHeaderText: {
    flexShrink: 1,
    minWidth: 0,
  },
  lossHeaderRight: {
    alignItems: 'flex-end',
    gap: 2,
    flexShrink: 0,
  },
  lossHeaderLabel: {
    ...theme.type.micro,
    color: theme.colors.muted,
  },
  lossTitle: {
    ...theme.type.cardTitle,
    color: theme.colors.ink,
  },
  lossSub: {
    ...theme.type.label,
    color: theme.colors.muted,
    marginTop: 4,
  },
  lossValue: {
    ...theme.type.figure,
    color: theme.colors.negative,
    textAlign: 'right',
  },
  lossCommissions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 14,
  },
  lossCommissionCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  lossCommissionLabel: {
    ...theme.type.micro,
    color: theme.colors.muted,
  },
  lossCommissionValue: {
    ...theme.type.figureSm,
    color: theme.colors.negative,
  },
  lossBarRow: {
    marginTop: 14,
  },
  lossReason: {
    ...theme.type.label,
    lineHeight: 17,
    color: theme.colors.muted,
    marginTop: 8,
  },
});

export default Dashboard;
