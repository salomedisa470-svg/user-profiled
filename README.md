# USER_PR0F1L3D · ¿Algoritmo o persona?

**INVESTIGA. ANALIZA. DESCUBRE.**

Experiencia web interactiva en la que el participante asume el papel de un algoritmo y reconstruye la identidad de una persona desconocida a partir de su huella digital. Su objetivo es que el público reflexione sobre la recopilación de datos, el perfilamiento, la personalización algorítmica y la autonomía digital.

Hecha con React y Vite. No necesita API keys ni servicios externos. Todas las ilustraciones son SVG propios y las fuentes Inter e IBM Plex Mono vienen incluidas. Space Grotesk se carga desde Google Fonts y, si no está disponible, el sitio usa una fuente de respaldo.

## Recorrido (11 etapas)

| # | Etapa | Qué hace el participante |
|---|-------|--------------------------|
| 01 | Acceso restringido | Escaneo de huella e inicio de la investigación |
| 02 | Briefing | Lee la misión, las reglas y la puntuación (puede escribir un nombre clave) |
| 03 | Centro de control | Ve el progreso, el expediente, el mapa, el gráfico de actividad y los módulos |
| 04 | Recolección de pistas | Desencripta 4 fuentes de datos y deduce el patrón de cada una |
| 05 | Análisis | Responde 5 preguntas (opción múltiple y verdadero/falso) y clasifica 9 datos |
| 06 | Simulador del algoritmo | Construye el perfil. Puede pedir pistas que cuestan puntos |
| 07 | Personalización del feed | Elige y ordena 6 contenidos. Se miden la relevancia, la diversidad y los anuncios |
| 08 | Identidad | Elige entre 4 candidatos. Cada error descarta a un candidato y resta puntos |
| 09 | Revelación | Ve la evidencia, compara su perfil con la persona real y lee «lo que el algoritmo no vio» |
| 10 | Reflexión final | Responde preguntas de opinión y elige compromisos |
| 11 | Resultados | Ve su puntuación sobre 10, su rango, el desglose, sus logros y puede reiniciar |

El progreso se guarda en `sessionStorage` mientras dure la sesión del navegador.

## Estructura

```
src/
  data/caseData.js      ← TODO el contenido (pistas, preguntas, candidatos, textos). Edita aquí.
  state/game.jsx        ← estado global, puntuación y desbloqueos
  components/           ← iconos, avatares SVG, mapa, huella, globo, UI común, sonidos
  screens/              ← una pantalla por etapa
  styles/global.css     ← sistema visual (paleta, tipografías, diseño adaptable)
public/fonts            ← fuentes locales
```

## Desarrollo local

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```

## Publicar en Netlify

**Opción A: GitHub + Netlify (se actualiza sola)**
1. Crea un repositorio en GitHub (por ejemplo, `user-profiled`) y sube todo el contenido de esta carpeta.
2. En Netlify, entra en **Add new site → Import an existing project → GitHub** y elige el repositorio.
3. Netlify lee `netlify.toml` automáticamente: el comando de compilación es `npm run build` y la carpeta de publicación es `dist`. Haz clic en **Deploy**.

**Opción B: arrastrar y soltar (inmediata)**
Entra en https://app.netlify.com/drop y descomprime `user-profiled-dist.zip` y arrastra la carpeta `dist` que aparece.

Personas, lugares y datos del caso son ficticios.
