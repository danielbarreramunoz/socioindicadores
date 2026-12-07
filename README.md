# SocioIndicadores 📊

Dashboard interactivo para explorar y comparar **indicadores socioeconómicos por país y periodo presidencial**, con datos en vivo del **Banco Mundial (API v2)**. Sin API key ni backend propio.

> 🇨🇱 Incluye los mandatos chilenos desde 1960 (Alessandri → Kast), más Argentina, EE. UU., Perú y México. Cualquier otro país funciona con mandatos personalizados guardados en tu navegador.

## ✨ Funcionalidades

- **🔍 Explorador por país y pilar** — 9 KPIs con último dato, variación y sparkline; evolución histórica agrupada en 4 pilares (Economía, Empleo, Educación, Seguridad). Bandas presidenciales en el fondo de cada gráfico.
- **🏛️ Comparativa de mandatos** — promedio del periodo, valor inicial → final, variación neta y gráfico de barras. Haz clic en una barra para ver el **detalle anual** de ese mandato.
- **🌍 Comparativa entre países** — hasta 4 países con trayectorias superpuestas por indicador.
- **📚 Fuentes y metodología** — trazabilidad por indicador: código WDI, dataset de origen y fecha de actualización.
- **⬇️ Exportación** — CSV y JSON de la vista filtrada, directo desde el navegador.
- **🌙 Modo oscuro / claro** — con persistencia y respeto a la preferencia del sistema.
- **📱 Responsive** — sidebar en escritorio, navegación por pestañas en móvil.

## 🛠️ Stack

- **Next.js 16** (App Router) + **TypeScript** estricto
- **Tailwind CSS v4** · **Recharts 3** · **Lucide React**
- Datos: `https://api.worldbank.org/v2/` (fetch directo, caché en `sessionStorage`)

## 🚀 Puesta en marcha

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build
```

## 📁 Estructura

```
socioindicadores/
├── app/                  # Layout + página principal
├── components/           # Dashboard, gráficos, tablas, filtros, sidebar
│   ├── Dashboard.tsx
│   ├── EvolutionChart.tsx
│   ├── PeriodCompare.tsx
│   ├── CountryCompare.tsx
│   └── ...
├── data/
│   ├── indicators.ts     # 9 indicadores WDI + metadatos de fuente
│   └── presidents.ts     # Mandatos precargados por país (ISO3)
├── services/
│   └── worldBank.ts      # Capa tipada de la API v2 + caché
├── lib/                  # stats, csv, terms (localStorage), theme, regions
└── types/                # Contratos TypeScript
```

## 📊 Indicadores (Banco Mundial WDI)

| Pilar | Indicador | Código |
|---|---|---|
| Economía | Crecimiento del PIB (% anual) | `NY.GDP.MKTP.KD.ZG` |
| Economía | Inflación IPC (% anual) | `FP.CPI.TOTL.ZG` |
| Economía | PIB per cápita (USD) | `NY.GDP.PCAP.CD` |
| Empleo | Desempleo (% fuerza laboral) | `SL.UEM.TOTL.ZS` |
| Empleo | Empleo vulnerable (% empleo) | `SL.EMP.VULN.ZS` |
| Educación | Gasto público en educación (% PIB) | `SE.XPD.TOTL.GD.ZS` |
| Educación | Finalización secundaria (%) | `SE.SEC.CMPT.LO.ZS` |
| Seguridad | Homicidios (c/100k hab.) | `VC.IHR.PSRC.P5` |
| Seguridad | Índice de Gini | `SI.POV.GINI` |

Rango por defecto **1960–hoy**; la cobertura real varía por indicador (cada gráfico la declara). Los `null` se muestran como “Sin registro” e interpolados en los gráficos. Los mandatos usan rangos `[inicio, fin)`: el año de traspaso cuenta para el gobierno entrante.

## 🤝 Contribuir

¡PRs bienvenidos! Ideas: más países precargados, promedio OCDE, modo comparación de pilares, tests E2E.

## 📄 Licencia

MIT — los datos pertenecen al Banco Mundial (CC BY 4.0).
