# Nexo — arte de equipamiento v1

Arte 2D de familia procedente del mock aprobado. No son imágenes específicas de cada modelo ni especificaciones técnicas.

Publicar el pack WebP en el bucket existente `tactical-shadowops-assets`, prefijo `art/nexo/v1/`, conservando los nombres originales. El resolver usa `pistol.webp` y `smg.webp` para el catálogo actual. El resto del pack queda reservado para futuras familias; no añade equipamiento al juego.

- Base pública: https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/nexo/v1
- Override: `VITE_WEAPON_ART_BASE` (por ejemplo `/art/nexo/v1` para desarrollo local o `off` para desactivarlo).
- Local: extraer el pack en `public/art/nexo/v1/`.
- Validación: comprobar HTTP 200 y tipo image/webp de las dos imágenes; abrir mercado, armería, almacén y briefing; comprobar también fallos de red y que las acciones, precios y asignaciones permanecen intactos.
- Los recortes conservan su fondo oscuro original. No afirmar que tienen transparencia.

No se publican binarios mediante este cambio. El texto y los controles existentes siguen disponibles aunque el CDN no esté provisionado.
