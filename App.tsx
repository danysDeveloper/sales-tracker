import React, { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import Dashboard from './src/components/Dashboard';
import SalesBySupplier from './src/components/SalesBySupplier';
import CustomerLoss from './src/components/CustomerLoss';
import TopProducts from './src/components/TopProducts';
import { PrimaryButton } from './src/components/forms';
import { DataProvider, useData } from './src/data/DataContext';
import { DATABASE_NAME, migrateDbIfNeeded } from './src/db/schema';
import { theme } from './src/theme';

type TabKey = 'resumen' | 'proveedores' | 'perdidas' | 'productos';

const tabs: { key: TabKey; label: string }[] = [
  { key: 'resumen', label: 'Resumen' },
  { key: 'proveedores', label: 'Proveedores' },
  { key: 'perdidas', label: 'Pérdidas' },
  { key: 'productos', label: 'Productos' },
];

function useWebBaseStyles() {
  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }
    const web = globalThis as typeof globalThis & {
      document?: {
        documentElement: { style: { overflowX: string; backgroundColor: string } };
        body: { style: { overflowX: string; margin: string; backgroundColor: string } };
      };
    };
    const doc = web.document;
    if (!doc) {
      return;
    }
    doc.documentElement.style.overflowX = 'clip';
    doc.documentElement.style.backgroundColor = theme.colors.canvas;
    doc.body.style.overflowX = 'clip';
    doc.body.style.margin = '0';
    doc.body.style.backgroundColor = theme.colors.canvas;
  }, []);
}

function Shell() {
  const { loading, error, reload } = useData();
  const [tab, setTab] = useState<TabKey>('resumen');
  const [focusedTab, setFocusedTab] = useState<TabKey | null>(null);

  if (loading) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.stateTitle}>Cargando tus datos…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.stateTitle}>No se pudieron cargar tus datos</Text>
        <Text style={styles.stateText}>{error}</Text>
        <View style={styles.retry}>
          <PrimaryButton
            label="Reintentar"
            onPress={() => {
              void reload();
            }}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.column}>
          {tab === 'resumen' && <Dashboard />}
          {tab === 'proveedores' && <SalesBySupplier />}
          {tab === 'perdidas' && <CustomerLoss />}
          {tab === 'productos' && <TopProducts />}
        </View>
      </ScrollView>

      <View style={styles.tabBar}>
        <View style={styles.tabBarInner}>
          {tabs.map((item) => {
            const active = tab === item.key;
            return (
              <Pressable
                key={item.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setTab(item.key)}
                onFocus={() => setFocusedTab(item.key)}
                onBlur={() => setFocusedTab((current) => (current === item.key ? null : current))}
                style={({ pressed }) => [
                  styles.tab,
                  pressed ? styles.tabPressed : null,
                  focusedTab === item.key ? theme.focusRingInset : null,
                ]}
              >
                <Text style={[styles.tabLabel, active ? styles.tabLabelActive : null]}>
                  {item.label}
                </Text>
                <View style={[styles.tabMark, active ? styles.tabMarkActive : null]} />
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function App() {
  useWebBaseStyles();

  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
      <DataProvider>
        <StatusBar style="dark" />
        <Shell />
      </DataProvider>
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.canvas,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  stateTitle: {
    ...theme.type.cardTitle,
    fontSize: 20,
    lineHeight: 26,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  stateText: {
    ...theme.type.body,
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.muted,
    textAlign: 'center',
    marginTop: 8,
  },
  retry: {
    marginTop: 16,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: Platform.select({ ios: 64, android: 44, default: 32 }),
    paddingBottom: 24,
    paddingHorizontal: 16,
  },
  column: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  tabBar: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.rule,
    backgroundColor: theme.colors.surface,
    paddingTop: 8,
    paddingBottom: Platform.select({ ios: 30, android: 14, default: 14 }),
    paddingHorizontal: 8,
  },
  tabBarInner: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
    borderRadius: theme.radius.sm,
  },
  tabPressed: {
    opacity: 0.65,
  },
  tabLabel: {
    ...theme.type.label,
    color: theme.colors.muted,
  },
  tabLabelActive: {
    color: theme.colors.ink,
    fontWeight: '600',
  },
  tabMark: {
    height: 3,
    width: 18,
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  tabMarkActive: {
    backgroundColor: theme.colors.brand,
  },
});
