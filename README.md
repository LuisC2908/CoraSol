# CoraSol · Corazón solidario

Plataforma web para una ONG ficticia que difunde campañas comunitarias, registra voluntarios y gestiona donaciones de insumos o dinero.

**Materia:** Interfaz del Usuario · **Instancia:** Segundo Parcial Práctico · **Caso asignado:** 10 – Sistema de Gestión de Voluntariado y Donaciones ONG

- **Prototipo en Figma (mobile):** `PEGAR AQUÍ EL LINK DE FIGMA`
- **Sitio publicado:** `PEGAR AQUÍ EL LINK DE GITHUB PAGES`
- **Autor/a:** `TU NOMBRE`

---

## 1. Identidad de marca

| Elemento | Decisión |
|---|---|
| Nombre | **CoraSol** (de *corazón solidario*) |
| Logo | Corazón terracota con un sol calado en el centro y rayos a su alrededor, acompañado del logotipo «CoraSol» en tipografía serif suave: afecto y calidez. Versiones: horizontal (encabezado), vertical, símbolo (favicon y certificado) y variante clara para fondos oscuros (pie de página) |
| Colores | Coral `#C2411F` (acción principal), sol `#F4A93B` (donar), crema `#FFF7EC` (fondo), cacao `#3A2A22` (texto), salvia `#4F7D5A` (éxito) |
| Tipografías | *Fraunces* (títulos, cercana y humana) y *Nunito* (texto, muy legible) |
| Estética | Paleta cálida, esquinas redondeadas, ilustraciones simples en SVG |

## 2. Requerimientos del caso y dónde se resuelven

| Requerimiento | Pantalla |
|---|---|
| Muestra de proyectos e impacto, con barras de progreso | `index.html`, `proyectos.html`, `campana.html` |
| Registro de voluntarios (disponibilidad, áreas de interés, contacto) | `voluntariado.html` (4 pasos) |
| Gestión de donaciones, resumen de impacto y certificado de agradecimiento | `donar.html` (3 pasos) y `gracias.html` |

### Flujo de navegación (cerrado)

```
Inicio ──► Campañas ──► Detalle ──► Donar ──► Gracias + certificado ──► Inicio
  │            ▲            │
  │            └────────────┴──► Voluntariado ──► Gracias ──► Inicio
  └──► (menú) Inicio · Campañas · Voluntariado · Donar
```

En todas las pantallas hay menú, enlace «Volver», y en los formularios un botón **Cancelar** con modal de confirmación y un botón **Atrás** entre pasos. Nunca queda un punto sin salida.

## 3. Estructura del proyecto

```
corasol/
├── index.html          Inicio
├── proyectos.html      Listado de campañas con búsqueda y filtros
├── campana.html        Detalle de una campaña (?id=...)
├── voluntariado.html   Formulario de voluntariado por pasos
├── donar.html          Formulario de donación por pasos
├── gracias.html        Agradecimiento + certificado imprimible
├── css/
│   ├── base.css         Variables, reset, tipografía, utilidades
│   ├── componentes.css  Botones, tarjetas, formularios, modal, avisos
│   └── paginas.css      Layouts por pantalla y responsive
├── data/
│   └── campanas.json    Datos de las campañas (ficticios), cargados con fetch
├── js/
│   └── main.js          Mejoras con JavaScript
├── img/                 Logo (horizontal, vertical, símbolo, claro, favicon) e ilustraciones SVG
└── docs/guia-figma.md   Guía de componentes y pantallas del prototipo
```

## 3.1 Responsive

Maquetado **mobile-first** con media queries en 560, 640, 820, 900 y 960 px. Se verificó que **no hay scroll horizontal** en 360, 768 y 1280 px. Las grillas pasan de 1 a 2 y 3 columnas, el menú se vuelve hamburguesa en celular y los botones ocupan todo el ancho en pantallas chicas.

## 3.2 Uso de JavaScript (mínimo)

El foco está en HTML y CSS. JavaScript solo se usa como **mejora progresiva** y el sitio sigue siendo navegable sin él:

- Menú desplegable en celular.
- Búsqueda y filtros por causa en el listado.
- Carga de las campañas desde `data/campanas.json` con `fetch`: tarjetas de inicio y de campañas, página de detalle, selector y cálculo de impacto en donar, y certificado. Si la carga falla, se muestra un mensaje con opción de reintentar.
- Formularios por pasos con validación en vivo y mensajes de error.
- Cálculo del impacto estimado y resumen antes de confirmar.
- Desplegables propios con bordes redondeados (la lista nativa del navegador no se puede redondear). Se manejan con teclado (flechas, Enter, Esc, letras) y con lector de pantalla; sin JS se usa el `<select>` nativo.
- Mensaje de agradecimiento y certificado personalizados.

El modal de cancelación usa solo CSS (`:target`).

## 4. Justificación de heurísticas de Nielsen

### Heurística 1 · Visibilidad del estado del sistema

*El usuario siempre debe saber qué pasa.*

- **Barras de progreso** en cada campaña muestran cuánto se recaudó y cuánto falta (ej.: «720 de 1.000 kg · 72 %»).
- **Indicador de pasos** en los formularios: «Paso 2 de 4 · Disponibilidad», con barra de avance.
- **Impacto en vivo** en la donación: al cambiar la cantidad o el monto se actualiza «ayudás a 15 personas».
- **Retroalimentación al enviar:** el botón pasa a «Enviando…» con un indicador de carga antes de la pantalla de agradecimiento.
- **Estados hover, focus y activo** en botones, tarjetas, chips y menú; la página actual queda marcada en el menú (`aria-current`).
- Contador de resultados al filtrar («2 campañas encontradas»).

### Heurística 2 · Prevención de errores

*Es mejor evitar el error que mostrar un mensaje.*

- Campos con tipo y restricciones adecuadas: `type="email"`, `type="tel"`, `type="date"` con fecha mínima de hoy, rangos numéricos y `autocomplete`.
- **Campos obligatorios** marcados con asterisco y explicados al comienzo.
- **Validación por paso:** no se puede avanzar si falta algo; los errores aparecen junto al campo, con un texto concreto («Usá solo números, por ejemplo 11 5555-1234») y un aviso general.
- Los bloques que no aplican se ocultan: si elegís *Dinero* desaparece la cantidad de insumos, y la dirección solo se pide si elegís *retiro a domicilio*.
- Selector de cantidad con botones − y +, y montos rápidos, para no tipear de más.
- **Pantalla de resumen** antes de confirmar y **modal de confirmación** al cancelar para no perder datos por accidente.

### Heurística 3 · Consistencia y estándares

*Mismas cosas, mismo aspecto y comportamiento.*

- Un único sistema de componentes (botones primario, secundario, sol y peligro; tarjetas; chips; avisos) reutilizado en todas las pantallas y en el Figma.
- Mismo encabezado, pie y botón «Donar» siempre visibles, y mismo patrón de pasos en voluntariado y donación.
- Convenciones conocidas: enlace subrayado, ✓ para éxito, ⚠ para error, color rojo solo para errores.
- Vocabulario coherente («Campañas», «Donar», «Ser voluntario/a») en menú, botones y títulos.

### Heurística 4 · Control y libertad del usuario

- Botones **Atrás** y **Cancelar** en cada paso, enlace **Volver** en las pantallas internas y salida a Inicio al final de cada flujo.
- Se puede cerrar el modal con la tecla Esc y quitar filtros con un botón.
- Si un enlace de campaña es inválido, aparece un mensaje con una salida clara en lugar de una página rota.

### Heurística 5 · Reconocimiento antes que recuerdo

- Cada campaña tiene un ícono y color por causa, para identificarlas de un vistazo.
- Las opciones se muestran como chips y tarjetas seleccionables, no se pide recordar valores.
- El resumen final repite todos los datos cargados.

### Accesibilidad (complemento)

Enlace «Saltar al contenido», foco visible, `aria-live` en resultados y mensajes de error, etiquetas asociadas a cada campo, contraste de color revisado y respeto de `prefers-reduced-motion`.

## 5. Cómo correr el proyecto

Como los datos se leen con `fetch`, hay que verlo desde un servidor (no abriendo el archivo con doble clic): en GitHub Pages, o en local con `python -m http.server` y entrando a `http://localhost:8000`. Para publicarlo en GitHub Pages:

1. Subir la carpeta a un repositorio.
2. En **Settings → Pages**, elegir la rama `main` y la carpeta `/ (root)`.

> Datos, cifras, organización y contacto son **ficticios** y se usan solo con fines académicos.
