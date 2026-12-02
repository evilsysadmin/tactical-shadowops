# Nexo — arte de equipamiento

Arte ilustrativo de familia, no representación exacta de cada modelo comercial. El catálogo y el almacén muestran exclusivamente armas de serie, sin accesorios, aunque el jugador tenga unidades equipadas.

Bucket `tactical-shadowops-assets`, prefijo `art/nexo/v1/`:

- `pistol-base.webp` — pistola de serie, 1000 × 242.
- `smg-base.webp` — subfusil de serie, 1000 × 242.
- `pistol.webp` — variante histórica con silenciador, solo en una ranura real con ese accesorio.
- `smg.webp` — variante histórica con múltiples accesorios, no utilizada por el resolver.

Armería y briefing muestran la variante correspondiente a la ranura real. Una variante equipada inexistente queda sin ilustración, con el accesorio real indicado en texto. No sustituir por una imagen de otro accesorio. Si un WebP falla, usar el placeholder neutro, nunca una variante equipada como fallback del catálogo.

Base pública: https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/nexo/v1
Override `VITE_WEAPON_ART_BASE`: URL alternativa o `off`. En local, extraer en `public/art/nexo/v1/`. Verificar las tres imágenes activas con `node scripts/check-weapon-art.mjs`, y comprobar catálogo, almacén, armería y briefing. Los WebP tienen fondo oscuro, no transparencia.
