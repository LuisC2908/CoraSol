# Guía para armar el prototipo de CoraSol en Figma (Mobile)

Frame base: **iPhone 14 · 390 × 844**. Grilla de columnas: 4 columnas, margen 16, separación 16.

## 1. Estilos

**Colores (Local styles)**

| Nombre | Hex | Uso |
|---|---|---|
| coral/500 | `#C2411F` | Botón primario, enlaces |
| coral/700 | `#A33417` | Hover / pressed |
| coral/100 | `#FDE8DF` | Fondo hover secundario, opción seleccionada |
| sol/500 | `#F4A93B` | Botón «Donar» |
| sol/700 | `#E38F1C` | Hover sol |
| crema | `#FFF7EC` | Fondo de pantallas |
| arena | `#F6E6D2` | Secciones alternadas |
| cacao | `#3A2A22` | Texto principal |
| cacao/suave | `#6B5649` | Texto secundario |
| salvia | `#4F7D5A` | Éxito |
| error | `#B3261E` | Error |
| blanco | `#FFFFFF` | Tarjetas |

**Texto:** títulos en *Fraunces Bold* (H1 32, H2 24, H3 20) y texto en *Nunito* (Body 17, Small 14, Botón 16 ExtraBold). Ambas están en Google Fonts y Figma las incluye.

**Efectos:** sombra de tarjeta `0 6 20 · #7A3E14 al 10 %`. **Radios:** tarjeta 20, campo 12, botón 999.

## 2. Componentes con variantes (Component sets)

Armá cada uno con *Auto layout* y propiedades de variante.

1. **Button** · propiedades: `Tipo` = primary / secondary / sol / ghost / danger · `Estado` = default / hover / pressed / disabled / loading. Alto 44, padding 20.
2. **Input** · `Estado` = default / focus / error / disabled / success. Con label, hint y mensaje de error opcional.
3. **Chip** (día, área) · `Estado` = off / on / hover / focus.
4. **Choice card** (radio grande) · `Estado` = off / on / hover.
5. **Campaign card** · `Estado` = default / hover. Con imagen de color, tag, título, barra de progreso y dos botones. Usa la propiedad de texto para título y porcentaje.
6. **Progress bar** · propiedad numérica 0–100 (ancho del relleno).
7. **Stepper** · `Paso` = 1 / 2 / 3 / 4.
8. **Alert** · `Tipo` = error / éxito / info.
9. **Header** (con menú cerrado y abierto) y **Footer**.
10. **Modal de confirmación** (backdrop + panel).
11. **Quantity selector** (− / número / +).
12. **Certificate** (para la pantalla final).

## 3. Pantallas (frames)

| # | Frame | Contenido clave |
|---|---|---|
| 1 | Inicio | Hero, 3 cifras, 3 campañas destacadas, cómo participar, banda de llamado a la acción |
| 2 | Menú abierto | Header desplegado con enlaces y «Donar» |
| 3 | Campañas | Búsqueda, chips de filtro, lista de tarjetas |
| 4 | Campañas · filtro sin resultados | Estado vacío con «Quitar filtros» |
| 5 | Detalle de campaña | Banda, progreso, historia, necesidades, impacto, botones Donar y Voluntario |
| 6 | Voluntariado · Paso 1 | Datos de contacto |
| 7 | Voluntariado · Paso 1 con errores | Inputs en estado error y alerta |
| 8 | Voluntariado · Paso 2 | Días (chips), franja horaria (choice cards) |
| 9 | Voluntariado · Paso 3 | Áreas de interés y experiencia |
| 10 | Voluntariado · Paso 4 | Resumen y checkbox de aceptación |
| 11 | Voluntariado · Enviando | Botón en estado *loading* |
| 12 | Voluntariado · Éxito | Gracias + próximos pasos |
| 13 | Cancelar | Modal «¿Querés cancelar?» sobre el formulario |
| 14 | Donar · Paso 1 | Campaña, tipo de aporte, cantidad / monto, impacto en vivo |
| 15 | Donar · Paso 2 | Datos y modalidad (retiro / sede o transferencia) |
| 16 | Donar · Paso 3 | Resumen, impacto estimado y confirmación |
| 17 | Gracias + certificado | Impacto y certificado descargable |

## 4. Prototipo (flujo interactivo)

En la pestaña **Prototype** conectá así. Usá *Smart animate* de 200 ms y marcá el frame 1 como punto de inicio.

- **Inicio** → botón «Ver campañas» → *Campañas*; «Quiero ser voluntario/a» → *Voluntariado P1*; menú hamburguesa → *Menú abierto* (y «Cerrar» vuelve).
- **Campañas** → tarjeta o «Ver detalle» → *Detalle*; «Donar» → *Donar P1*; chip filtro → variante activa; filtro sin resultados → frame 4; «Quitar filtros» → vuelve.
- **Detalle** → «Quiero donar» → *Donar P1*; «Quiero ser voluntario/a» → *Voluntariado P1*; «Volver» → *Campañas*.
- **Voluntariado**: P1 → «Siguiente» → P2 → P3 → P4; «Atrás» en cada uno; «Siguiente» sin datos → frame 7 (errores); «Enviar» → *Enviando* (after delay 1 s) → *Éxito*; «Cancelar» → *Modal*; «Seguir completando» vuelve; «Sí, cancelar» → *Inicio*.
- **Donar**: P1 → P2 → P3 con «Siguiente» y «Atrás»; «Confirmar donación» → *Gracias + certificado*; «Cancelar» → *Modal*.
- **Éxito y Gracias**: «Volver al inicio» → *Inicio*; «Ver otras campañas» → *Campañas*.
- Los componentes con variantes (botones, chips, inputs) usan interacciones **While hovering / While pressing** → variante hover / pressed.

## 5. Antes de entregar

- Compartir → **Anyone with the link · Can view**.
- Probar el prototipo con el botón ▶ (Present) desde el frame de inicio y verificar que ningún botón quede sin conexión.
- Nombrar bien las capas (por ejemplo `Voluntariado / Paso 2`) y ordenar las páginas: *Componentes*, *Pantallas*, *Prototipo*.
- Copiar el link en el `README.md`.
