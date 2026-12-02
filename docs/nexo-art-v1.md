# Nexo — arte de equipamiento v1

Arte 2D de familia procedente del mock aprobado. No son imágenes específicas de cada modelo ni especificaciones técnicas.

Publicar el pack WebP en el bucket existente `tactical-shadowops-assets`, prefijo `art/nexo/v1/`, conservando los nombres originales. Los dos archivos originales se verifican en R2, pero no representan armas de serie. Nexo y almacén muestran ambos WebP como ilustraciones promocionales de familia con el aviso visible «accesorios no incluidos». En las vistas de equipamiento real, `pistol.webp` solo se admite para pistolas con silenciador instalado; `smg.webp` no se usa ahí porque contiene varios accesorios. Armería utiliza exclusivamente el accesorio de la ranura seleccionada si coincide el modelo; briefing utiliza las ranuras reales. No se muestran accesorios solo por estar en propiedad. Las estadísticas del catálogo son de serie. El resto del pack queda reservado para futuras familias; no añade equipamiento al juego.

- Base pública: https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/nexo/v1
- Override: `VITE_WEAPON_ART_BASE` (por ejemplo `/art/nexo/v1` para desarrollo local o `off` para desactivarlo).
- Local: extraer el pack en `public/art/nexo/v1/`.
- Validación: comprobar HTTP 200 y tipo image/webp de las dos imágenes; abrir mercado, armería, almacén y briefing; comprobar también fallos de red y que las acciones, precios y asignaciones permanecen intactos.
- Los recortes conservan su fondo oscuro original. No afirmar que tienen transparencia.

No se publican binarios mediante este cambio. El texto y los controles existentes siguen disponibles aunque el CDN no esté provisionado.

Las futuras ilustraciones base y variantes deben tener nombres distintos y declarar la familia y configuración exacta. Las imágenes promocionales de catálogo no certifican la configuración real; si falta una variante fiel en una vista de equipamiento, mantener la representación neutra.
