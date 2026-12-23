# Diseño de Sales Tracker

## Propósito

Sales Tracker es una aplicación móvil **offline-first** para que un intermediario comercial registre proveedores, productos, ventas y pérdidas, y analice sus comisiones en **USD** y **CUP**. La información se guarda en una base SQLite local (`ventas.db`).

## Funcionalidades

- **Resumen**: comisiones cobradas y pendientes por moneda (USD/CUP), filtros por mes, trimestre o año, ticket promedio, tasa de cierre, gráfico de comisiones mensuales y motivo principal de pérdida.
- **Proveedores**: alta y edición de nombre y nota, eliminación lógica con confirmación y reactivación desde *Ver eliminados*; los proveedores eliminados se ocultan de la lista y de los selectores de nuevos productos y ventas sin borrar datos históricos. Incluye ventas y comisiones asociadas y participación sobre el total.
- **Pérdidas**: registro con motivo (`Precio`, `Competencia`, `Producto`, `Servicio` u `Otra`), explicación opcional cuando el motivo es `Otra`, distribución completa por motivo y últimas salidas.
- **Productos**: catálogo por proveedor, precio en USD, comisión configurable en USD o CUP, ranking por ventas y comisión acumulada.

## Navegación

- Entrada en `App.tsx` (registrada por `index.ts`) con `SQLiteProvider` y `DataProvider`.
- Barra inferior fija con cuatro pestañas: **Resumen**, **Proveedores**, **Pérdidas** y **Productos**.
- El contenido se desplaza en vertical dentro de una columna centrada de hasta 640 px.

## Sistema visual

Definido en `src/theme.ts`:

- **Lienzo y superficies**: `#F4F5F7` (lienzo), `#FFFFFF` (superficie), `#F9FAFB` (superficie atenuada), `#EEF0F3` (superficie hundida).
- **Texto**: `#181A1F` (tinta), `#3B414A` (tinta suave), `#6B7280` (atenuado); sobre placas oscuras, blanco y blanco al 70 %.
- **Bordes**: `#E5E7EB` y `#D1D5DB`.
- **Marca y estados**: `#F4C430` (marca), `#FFF7D6` (marca suave), `#2E7D32` (positivo), `#2563EB` (información), `#D14343` (negativo), `#B45309` (aviso); foco `#2563EB`.
- **Tipografía**: sans-serif del sistema (`System` en iOS, `sans-serif` en Android, pila `Inter`/`Segoe UI`/`Roboto` en web). Las cifras usan `fontVariant: ['tabular-nums']`.
- **Espaciado**: 4, 8, 12, 16, 24 y 32 px. **Radios**: 8, 12, 16, 20 px y píldora (999 px).
- **Importes**: se muestran sin centavos y con la moneda explícita (por ejemplo, `$250.000 USD` o `$37.500 CUP`).

## Accesibilidad

- Las pestañas usan `accessibilityRole="tab"` y `accessibilityState={{ selected }}`.
- Anillos de foco visibles para navegación por teclado en web.
