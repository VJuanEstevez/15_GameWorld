---
name: GameWorld
description: Portal de juegos educativos y de entretenimiento en el navegador, sin registro ni instalación.
colors:
  violet: "#4f46e5"
  violet-soft: "#e6e2fb"
  coral: "#ff5e5b"
  coral-soft: "#ffe3e2"
  amber: "#ffb400"
  amber-soft: "#fff3d6"
  teal: "#00b8a9"
  teal-soft: "#d9f5f2"
  sky: "#2f9ee4"
  sky-soft: "#dcf0fc"
  lime: "#5cb85c"
  lime-soft: "#e2f4e2"
  pink: "#e84a8a"
  pink-soft: "#fde2ee"
  bg: "#f7f7fa"
  surface: "#ffffff"
  border: "#f0e4d4"
  text: "#2d3142"
  text-soft: "#6b7280"
  danger: "#d64545"
  success: "#2e9e5b"
  rank-gold: "#b8860b"
  rank-silver: "#7a8391"
  rank-bronze: "#a05a2c"
  canvas-dark: "#1c1c2e"
  on-accent: "#ffffff"
typography:
  display:
    fontFamily: "Baloo 2, Nunito, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.2
  headline:
    fontFamily: "Baloo 2, Nunito, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "Baloo 2, Nunito, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.02em"
rounded:
  s: "0.5rem"
  m: "1rem"
  l: "1.75rem"
  pill: "62.4375rem"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.5rem"
  "6": "2rem"
  "7": "3rem"
  "8": "4rem"
components:
  button-primary:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: "0.5rem 1.5rem"
  button-primary-hover:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: "0.5rem 1.5rem"
  button-secondary:
    backgroundColor: "{colors.violet-soft}"
    textColor: "{colors.violet}"
    rounded: "{rounded.pill}"
    padding: "0.5rem 1.5rem"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.violet}"
    rounded: "{rounded.pill}"
    padding: "0.5rem 1.5rem"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: "0.5rem 1.5rem"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.m}"
    padding: "1.5rem"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.s}"
    padding: "0.5rem 0.75rem"
  modal:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.m}"
    padding: "1.25rem"
  badge:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.m}"
    padding: "1rem"
  toast:
    backgroundColor: "{colors.text}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.m}"
    padding: "0.75rem 1rem"
  tag:
    backgroundColor: "{colors.violet-soft}"
    textColor: "{colors.violet}"
    rounded: "{rounded.pill}"
    padding: "0.125rem 0.75rem"
---

# Design System: GameWorld

## Overview

**Creative North Star: "The Joyful Playground"**

GameWorld es una zona de juegos educativos y de entretenimiento que se siente como un patio de recreo: colorida, acogedora y llena de energía, pero ordenada. La personalidad es cercana y educativa, pensada para un público general que juega sin registro ni instalación, tanto en escritorio como en móvil. La densidad es media: hay mucho contenido (14 juegos), pero cada pantalla se presenta con aire, tarjetas espaciosas y tipografía grande y legible. La estética evita el minimalismo frío y el aspecto corporativo: prevalecen las esquinas redondeadas, las sombras suaves, los gradientes suaves y una paleta de siete acentos alegres sobre un fondo neutro casi blanco. El texto se mantiene oscuro y de alto contraste sobre fondos claros para cumplir WCAG AA.

**Key Characteristics:**
- Paleta de siete acentos alegres (violeta, coral, ámbar, teal, sky, lima, rosa) sobre fondo neutro `#f7f7fa`.
- Tipografía display Baloo 2 (redondeada, amigable) para títulos y Nunito para cuerpo.
- Esquinas redondeadas en toda la interfaz (8px / 16px / 28px, píldora para botones).
- Sombras suaves y difusas; elevación moderada que aparece en hover y superficies destacadas.
- Movimiento alegre con easing "pop" (cubic-bezier(0.22, 1, 0.36, 1)).
- Accesibilidad primero: foco visible violeta, elementos semánticos nativos, soporte de movimiento reducido.

## Colors

Paleta colorida y alegre: un acento principal violeta acompañado de seis acentos secundarios, sobre neutros cálidos.

### Primary
- **Deep Violet** (#4f46e5): acento principal de marca. Botones primarios, enlaces activos, foco visible, encabezados de tabla y estados seleccionados.

### Secondary
- **Fresh Teal** (#00b8a9): progreso, éxito, temporizadores y estados positivos (temporizador, tarjetas acertadas).

### Supporting Accents
- **Bright Coral** (#ff5e5b): error, vidas perdidas, estados fallidos y bordes de arrastre.
- **Sunny Amber** (#ffb400): advertencias, pistas, selección y logros desbloqueados.
- **Clear Sky** (#2f9ee4): información y estados "dado" en sudoku.
- **Vivid Lime** (#5cb85c): aciertos confirmados, tarjetas emparejadas y teclas acertadas.
- **Playful Pink** (#e84a8a): acento decorativo disponible para variación.

### Neutral
- **Warm Canvas** (#f7f7fa): fondo general de la página.
- **Pure Surface** (#ffffff): tarjetas, modales, inputs y superficies elevadas.
- **Soft Border** (#f0e4d4): bordes y divisores cálidos.
- **Deep Ink** (#2d3142): texto principal.
- **Muted Ink** (#6b7280): texto secundario, pistas y metadatos.
- **Danger** (#d64545): mensajes de error y estados críticos.
- **Success** (#2e9e5b): confirmación de éxito.
- **Rank Gold/Silver/Bronze** (#b8860b / #7a8391 / #a05a2c): posiciones del podio en la clasificación.
- **Canvas Dark** (#1c1c2e): fondo de juegos arcade (canvas).

### Named Rules
**The One Voice Rule.** El violeta principal es el único acento de acción; los demás colores expresan estado (éxito, error, advertencia), no jerarquía de interacción.

## Typography

**Display Font:** Baloo 2 (con fallback Nunito, system-ui, sans-serif)
**Body Font:** Nunito (con fallback system-ui, sans-serif)

**Character:** Baloo 2 aporta una calidez redondeada y amigable a los títulos; Nunito ofrece legibilidad y cercanía en el cuerpo. Ambas son sans-serif redondeadas, coherentes con el tono lúdico.

### Hierarchy
- **Display** (800, 2rem, 1.2): títulos de página y encabezados principales.
- **Headline** (700, 1.5rem, 1.2): títulos de sección y de juego.
- **Title** (700, 1.2rem, 1.2): subtítulos y nombres de tarjeta.
- **Body** (400, 1rem, 1.5): texto general, párrafos y controles.
- **Label** (700, 0.9rem, 1.4, letter-spacing 0.02em): etiquetas, metadatos y botones pequeños.

### Named Rules
**The Rounded Type Rule.** Los títulos siempre usan la fuente display; el cuerpo nunca la usa. No mezclar pesos arbitrarios.

## Layout

El layout se centra en una columna principal de ancho máximo 70rem (`main`), con padding horizontal de 1rem y vertical de 3rem. Las vistas usan rejillas responsivas con `auto-fill`/`auto-fit` y breakpoints a 48rem. El espaciado sigue una escala de 8 pasos de 0.25rem a 4rem. La densidad es cómoda: tarjetas con padding 1.5rem y gaps de 1rem. El drawer de navegación es un panel lateral fijo de hasta 20rem. Los modales tienen ancho máximo 28rem.

## Elevation & Depth

Sistema híbrido: capas tonales (fondos suaves de color para estados) más sombras difusas para elevación e interacción. Las superficies base son planas; las sombras aparecen en hover, modales y paneles elevados.

### Shadow Vocabulary
- **Soft** (`0 0.125rem 0.5rem rgb(45 49 66 / 0.1)`): tarjetas en reposo y badges.
- **Medium** (`0 0.5rem 1.25rem rgb(45 49 66 / 0.14)`): botones en hover, tarjetas elevadas, canvas.
- **Large** (`0 1rem 2.5rem rgb(45 49 66 / 0.18)`): drawer de navegación y modales.

### Named Rules
**The Flat-By-Default Rule.** Las superficies son planas en reposo; las sombras aparecen solo como respuesta a estado (hover, elevación, foco).

## Shapes

Forma redondeada y amigable: esquinas de 8px (s), 16px (m) y 28px (l), y píldora para botones, tags y chips. Los inputs usan 8px. Los modales y tarjetas usan 16px. Los contenedores de juego usan 28px. No hay esquinas afiladas salvo divisores y bordes de tabla. Los botones y tags son siempre píldora.

## Components

### Buttons
- **Shape:** píldora (62.4375rem), padding 0.5rem 1.5rem.
- **Primary:** fondo violeta, texto blanco. Hover: elevación + sombra media.
- **Secondary:** fondo violeta suave, texto violeta.
- **Ghost:** transparente con borde violeta.
- **Danger:** fondo rojo peligro.
- **Estados:** disabled con opacidad 0.5 y sin transformación.

### Cards
- **Corner Style:** 16px (m).
- **Background:** superficie blanca.
- **Shadow Strategy:** sombra suave en reposo, media en hover.
- **Border:** borde suave 0.1875rem en tarjetas de juego con color de juego.
- **Internal Padding:** 1.5rem.

### Inputs / Fields
- **Style:** borde suave 0.125rem, fondo superficie, radio 8px.
- **Focus:** borde violeta, sin outline (outline movido al foco visible global).

### Navigation
- **Style:** drawer lateral nativo `<dialog>`, ancho hasta 20rem, sombra grande. Enlaces en píldora con hover violeta suave. Activo con fondo violeta y texto blanco.
- **Mobile:** botón flotante fijo con sombra media.

### Badges (Achievements)
- **Style:** tarjeta con borde suave, radio 16px, sombra suave. Desbloqueado con borde ámbar y gradiente ámbar-suave. Bloqueado con opacidad 0.55 y escala de grises.

### Toasts
- **Style:** fondo texto oscuro, texto blanco, radio 16px, sombra media. Variantes: badge (gradiente ámbar-coral), success (verde), error (rojo).

### Tags / Chips
- **Style:** píldora, fondo violeta suave, texto violeta, tamaño pequeño.

### Modal
- **Style:** radio 16px, sombra grande, ancho máximo 28rem, backdrop semitransparente.

## Do's and Don'ts

### Do:
- **Do** usar el violeta principal como único color de acción; los demás acentos expresan estado.
- **Do** mantener esquinas redondeadas en todos los elementos interactivos.
- **Do** usar elementos semánticos nativos (dialog, nav, button) antes que ARIA.
- **Do** mantener foco visible violeta de 0.2rem con offset 0.15rem.
- **Do** respetar `prefers-reduced-motion` con animaciones de 0.15s.

### Don't:
- **Don't** usar Tailwind ni frameworks CSS; solo CSS nativo con variables.
- **Don't** introducir nuevos acentos fuera de la paleta establecida.
- **Don't** usar sombras en reposo en superficies planas.
- **Don't** usar esquinas afiladas en botones o tarjetas.
- **Don't** fabricar testimonios, métricas o case studies.