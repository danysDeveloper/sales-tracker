# Sales Tracker

Aplicación móvil **offline-first** para gestionar ventas, comisiones en **USD/CUP** y pérdidas como intermediario comercial. Construida con **React Native + Expo** y respaldada por **SQLite local**.

![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=000)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-local-003B57?logo=sqlite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

## Descripción

**Sales Tracker** centraliza en un solo lugar el trabajo diario de un intermediario de ventas: proveedores, catálogo de productos, ventas cobradas y pendientes, y oportunidades perdidas con su motivo y explicación. Toda la información se guarda en el dispositivo, sin cuentas, backend ni conexión a internet.

La interfaz está diseñada con enfoque **mobile-first**, navegación por pestañas inferiores y soporte para web como vista complementaria.

## Capturas

| Resumen | Proveedores |
| --- | --- |
| ![Resumen](docs/screenshots/resumen.png) | ![Proveedores](docs/screenshots/proveedores.png) |

| Pérdidas | Productos |
| --- | --- |
| ![Pérdidas](docs/screenshots/perdidas.png) | ![Productos](docs/screenshots/productos.png) |

## Características principales

- **Resumen financiero**: comisiones cobradas y pendientes separadas por moneda (USD y CUP), filtros por mes, trimestre o año, ticket promedio, tasa de cierre, gráfico de comisiones mensuales y motivo principal de pérdida.
- **Proveedores**: alta, edición de nombre y nota, y eliminación lógica con reactivación desde *Ver eliminados*. Eliminar un proveedor lo oculta de la lista y de los formularios de nuevos productos y ventas, pero conserva sus productos, ventas y comisiones históricas; incluye ventas y comisiones asociadas, participación sobre el total y métricas agregadas.
- **Productos**: catálogo por proveedor, precio en USD, comisión configurable en USD o CUP (el formulario propone CUP por defecto; la base usa USD como valor por defecto para registros migrados), ranking por ventas y comisión acumulada.
- **Registro de ventas**: formulario con selector flotante de producto, cliente, estado (`cobrada`, `pendiente` o `perdida`), valor y comisión heredada del producto (monto y moneda). Si el estado es `perdida`, se solicita el motivo y, para `Otra`, la explicación opcional.
- **Registro de pérdidas**: motivo (`Precio`, `Competencia`, `Producto`, `Servicio` u `Otra`), valor no cerrado, comisión perdida y distribución completa por motivo. Al elegir `Otra` aparece un campo opcional de explicación que se guarda y se muestra en la tarjeta de la pérdida.
- **Monedas explícitas**: cada importe visible identifica su moneda; los valores de venta se manejan en USD y las comisiones se agregan por separado en USD y CUP.
- **100 % local**: persistencia en SQLite (`ventas.db`), sin servicios externos, sin telemetría y sin dependencia de red para funcionar.
- **Migraciones aditivas**: bases existentes conservan sus datos y se actualizan automáticamente al esquema más reciente.

## Tecnologías

| Área | Tecnología |
| --- | --- |
| Framework | Expo SDK 58 / React Native 0.88 |
| Lenguaje | TypeScript 6 (modo estricto) |
| Navegación y UI | Componentes propios, React Native y `expo-status-bar` |
| Persistencia | `expo-sqlite` (SQLite local, WAL) |
| Estado / datos | React Context + repositorio SQLite |
| Calidad | ESLint (`eslint-config-expo`) + TypeScript |
| Distribución | EAS Build (perfil `preview` para APK Android) |

## Arquitectura y estructura

```text
sales-tracker/
├── App.tsx                  # Entrada: SQLiteProvider, DataProvider y pestañas
├── index.ts                 # Registro del componente raíz de Expo
├── app.json                 # Configuración Expo (iconos, package Android/iOS)
├── eas.json                 # Perfiles de build (APK internal para Android)
├── src/
│   ├── components/          # Resumen, proveedores, pérdidas, productos y formularios
│   ├── data/                # DataContext: carga y mutaciones de datos
│   ├── db/
│   │   ├── schema.ts        # Nombre de BD, DDL y migraciones versionadas
│   │   ├── repo.ts          # Consultas y escrituras parametrizadas
│   │   ├── aggregate.ts     # Cálculos de métricas, comisiones y periodos
│   │   └── types.ts         # Tipos de dominio (Supplier, Product, Sale, etc.)
│   └── theme.ts             # Paleta, tipografía y utilidades de formato de dinero
├── assets/                  # Iconos, splash y favicon
├── docs/screenshots/        # Capturas para documentación
└── LICENSE                  # Licencia MIT
```

### Flujo de datos

1. `App.tsx` inicializa `SQLiteProvider` con la base `ventas.db` y ejecuta `migrateDbIfNeeded` antes de montar la interfaz.
2. `DataProvider` carga proveedores, productos y ventas desde `src/db/repo.ts` y expone operaciones `addSupplier`, `updateSupplier`, `setSupplierActive`, `addProduct` y `addSale`.
3. Las pantallas consumen `useData()` y `src/db/aggregate.ts` para calcular métricas derivadas.
4. Cada alta se inserta con consultas parametrizadas (`?`) y luego se recarga el snapshot local.

## Requisitos

- **Node.js 22.13+ o 24.3+** (se recomienda Node 24 LTS; Expo SDK 58 declara `^22.13.0 || ^24.3.0 || ^26.0.0 || >=27.0.0`).
- **npm 10+** (recomendado npm 11; el proyecto incluye `package-lock.json`).
- **Expo Go** en el teléfono o un emulador Android/iOS para desarrollo.
- **Cuenta Expo gratuita + EAS CLI** solo si vas a compilar un APK en la nube.

## Instalación y desarrollo

```bash
git clone https://github.com/danysDeveloper/sales-tracker.git
cd sales-tracker
npm install
npx expo start
```

Desde la terminal de Expo puedes abrir la app en:

- **Android**: escanea el código QR con Expo Go o pulsa `a` con un emulador conectado.
- **iOS**: escanea el código QR con la cámara o pulsa `i` en macOS con simulador.
- **Web**: pulsa `w` o ejecuta `npm run web`.

### Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm start` / `npx expo start` | Inicia el servidor de desarrollo de Expo. |
| `npm run android` | Inicia Expo apuntando a Android. |
| `npm run ios` | Inicia Expo apuntando a iOS (requiere macOS para simulador). |
| `npm run web` | Ejecuta la versión web. |
| `npm run lint` | Ejecuta ESLint con `eslint-config-expo`. |
| `npx tsc --noEmit` | Verifica tipos TypeScript sin emitir archivos. |

## Uso

1. **Agrega tus proveedores** en la pestaña *Proveedores* (nombre, nota opcional). Puedes editar su nombre y nota, o eliminarlos de la lista sin borrar sus datos: dejan de aparecer en los formularios de productos y ventas nuevos, siguen contando en los resúmenes históricos y pueden reactivarse desde *Ver eliminados*.
2. **Crea productos** en *Productos*: asígnalos a un proveedor, define precio en USD y comisión en USD o CUP.
3. **Registra una venta** desde *Resumen*: elige el producto, completa cliente, estado (`cobrada`, `pendiente` o `perdida`), valor y comisión. El valor y la comisión se prellenan desde el producto y la moneda de comisión se hereda. Si eliges `perdida`, se solicita el motivo y, para `Otra`, la explicación opcional.
4. **Registra una pérdida** desde *Pérdidas*: selecciona el motivo. Si eliges `Otra`, puedes añadir una explicación opcional; se mostrará en la tarjeta de la pérdida.
5. **Analiza resultados** en *Resumen* (periodo, comisiones, ticket promedio, tasa de cierre, gráficos) y en las pestañas de *Proveedores*, *Pérdidas* y *Productos*.

## Base de datos y migraciones

La base local se llama `ventas.db` y usa `PRAGMA user_version` para versionar el esquema. La versión actual es **3**.

| Tabla | Columnas principales |
| --- | --- |
| `suppliers` | `id`, `name`, `note`, `active`, `created_at` |
| `products` | `id`, `name`, `supplier_id`, `price`, `commission`, `commission_currency` (default `USD`), `created_at` |
| `sales` | `id`, `product_id`, `customer`, `status` (`cobrada`/`pendiente`/`perdida`), `reason`, `value`, `commission`, `commission_currency` (default `USD`), `loss_note` (default `''`), `created_at` |

- **v2**: añade `commission_currency` a `products` y `sales`; los registros existentes quedan en USD.
- **v3**: añade `loss_note` a `sales`; la nota solo se persiste cuando el estado es `perdida` y el motivo es `Otra`, recortando espacios.
- **Eliminación lógica de proveedores**: *Eliminar* solo cambia `suppliers.active` a `0`; no se ejecuta `DELETE` ni se modifican productos o ventas relacionados. Los proveedores inactivos se ocultan de la lista principal y de los selectores de nuevos registros, y pueden reactivarse con `active = 1`.
- Los valores por defecto `USD` de la base aplican a registros existentes y migrados; el formulario de productos propone `CUP` para las altas nuevas.
- La migración es **aditiva y autorreparable**: verifica las columnas faltantes aunque `user_version` ya esté actualizado, no borra filas ni reescribe datos y no toca bases con versión superior.
- Los importes visibles se muestran sin centavos y con su moneda; los cálculos de comisiones se agrupan por USD y CUP.

## Compilar un APK Android

El proyecto incluye `eas.json` con un perfil `preview` que genera un **APK instalable** (distribución interna) en lugar de un AAB de tienda.

```bash
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

- La primera vez, EAS solicita inicializar el proyecto en tu cuenta Expo y generar un keystore gestionado; acepta los valores por defecto.
- Al finalizar, EAS muestra un enlace de descarga y la build queda en tu panel de Expo.
- El identificador Android configurado es `com.danysdeveloper.salestracker`.
- Para instalar el APK en un teléfono Android: cópialo al dispositivo, permite la instalación desde esa fuente y ábrelo para completar la instalación.

## Privacidad y datos

- **No hay backend, login ni sincronización en la nube**: los proveedores, productos y ventas viven únicamente en la base SQLite del dispositivo.
- La app no envía datos a servidores propios ni de terceros y no requiere conexión a internet para operar.
- En Android se desactiva el respaldo automático de la app (`android.allowBackup: false`), por lo que sus datos no se incluyen en Google Drive. En iOS, el sistema podría incluir los datos en copias de seguridad del dispositivo según la configuración del usuario.
- Desinstalar la app o borrar sus datos elimina la base local del dispositivo; no existe todavía exportación ni respaldo propio desde la app.

## Alcance actual y limitaciones

- Gestión local para un único dispositivo; no hay sincronización multidispositivo.
- No incluye exportación a PDF/Excel ni integración con servicios de mensajería.
- Las pérdidas registradas no se editan ni eliminan desde la interfaz.
- El APK se distribuye fuera de Google Play; para publicar en la tienda se necesitaría un AAB y una cuenta de desarrollador.

## Contribuir

1. Crea una rama desde `main`.
2. Mantén los cambios enfocados y ejecuta `npx tsc --noEmit` y `npm run lint`.
3. Si modificas el esquema SQLite, añade una migración aditiva y pruebas para versiones anteriores.
4. Abre un Pull Request describiendo el cambio y su verificación.

## Licencia

Distribuido bajo licencia **MIT**. Consulta [`LICENSE`](LICENSE) para más detalles.

---

Desarrollado por [danysDeveloper](https://github.com/danysDeveloper).
