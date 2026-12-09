# Spec 04 — `weather-boost`: Tipos Pokémon potenciados por clima (`@portfolio/weather`)

> **Modo demo (ADR-0009):** la app no usa la red. Los datos y el clima son locales (`src/app/demo.ts`); las URL y rutas de API de este documento solo describen el formato que simula esa capa.

## 1. Propósito
Usar `@portfolio/weather` (clima simulado, geolocalización bajo demanda y Lima por defecto, según el ADR-0004 raíz) para mostrar los tipos Pokémon potenciados y filtrarlos en un clic.

## 2. Alcance en FSD
- `features/weather-boost`:
  - Función pura y determinista `getWeatherBoostedTypes(weather): readonly PokemonTypeName[]` con mapeo exhaustivo sobre todas las condiciones de `@portfolio/weather`.
  - Componente `<WeatherBoostBanner />` que recibe el estado del clima (`<WeatherWidget />` está en `widgets/pokeverse-layout`), exhibe los tipos potenciados como chips interactivos y dispara el filtro en `pokemon-catalog`.
  - Indicador de boost (`WeatherBoostBadge`) reutilizable en tarjetas y detalle de Pokémon cuando al menos uno de sus tipos coincide con el clima activo.

## 3. Tabla de mapeo clima -> tipos potenciados

| Condición (`@portfolio/weather`) | Etiqueta UI | Tipos Pokémon potenciados |
| :--- | :--- | :--- |
| `clear` | Despejado | `fire`, `grass`, `ground` |
| `rain` | Lluvia | `water`, `electric`, `bug` |
| `cloudy` | Nublado | `normal`, `fairy` |
| `fog` | Niebla | `ghost`, `dark` |
| `wind` | Viento | `flying`, `dragon`, `psychic` |
| `snow` | Nieve | `ice`, `steel` |
| `storm` | Tormenta | `water`, `electric`, `bug` |

## 4. Reglas de negocio y contrato técnico
1. **Privacidad de ubicación**: al cargar la app se utiliza la ubicación por defecto de `@portfolio/weather` (Lima, Perú) y solo se solicita geolocalización del navegador tras clic explícito en `"Usar mi ubicación"`.
2. **Filtro rápido en un clic**:
   - Clic en un chip de tipo potenciado (ej. `water`) aplica de inmediato ese filtro en `pokemon-catalog`.
   - Clic en `"Filtrar potenciados"` activa el filtro múltiple/combinado de los tipos favorecidos por el clima actual (o alterna su activación si ya estaba activo).
3. **Resiliencia**: si el clima tarda o falla, `pokemon-catalog` nunca queda bloqueado; `<WeatherBoostBanner />` muestra estado de carga o un aviso compacto con reintento manual.

## 5. Criterios de aceptación (Given / When / Then)

### Escenario 1: Cálculo inicial con clima por defecto (Lima)
- **Given** el usuario abre PokeVerse por primera vez sin haber concedido geolocalización.
- **When** `@portfolio/weather` resuelve el clima actual para Lima.
- **Then** `weather-boost` calcula de forma pura los tipos correspondientes a esa condición (por ejemplo, para `clear` muestra `fire`, `grass`, `ground`) sin invocar `navigator.geolocation` automáticamente.

### Escenario 2: Cambio de clima al activar ubicación del visitante
- **Given** el usuario pulsa `"Usar mi ubicación"` en el widget de clima y acepta el permiso.
- **When** `@portfolio/weather` actualiza la condición climática (por ejemplo a `rain`).
- **Then** los tipos potenciados se recalculan automáticamente (`water`, `electric`, `bug`) y los indicadores de boost en las tarjetas Pokémon se actualizan acorde al nuevo clima.

### Escenario 3: Filtro rápido en un clic sobre el catálogo Pokémon
- **Given** el clima actual es `rain` y el banner muestra los chips `water`, `electric` y `bug`.
- **When** el usuario hace clic en el chip `electric` (o en `"Filtrar potenciados"`).
- **Then** `pokemon-catalog` filtra inmediatamente los resultados por ese tipo (o conjunto potenciado), reiniciando a la página 1, y el chip queda marcado con `aria-pressed="true"`.

### Escenario 4: Degradación elegante ante un fallo del clima
- **Given** la consulta del clima falla.
- **When** `useWeather()` entra en estado de error.
- **Then** el banner de clima informa de forma no intrusiva que el clima no está disponible con opción de reintento, mientras el catálogo Pokémon y el explorador de personajes siguen funcionando normalmente.
