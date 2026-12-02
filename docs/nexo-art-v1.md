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

## Pack complementario v2
Mismo prefijo R2. `pistol-alt-base.webp` se usa como ilustración de familia del Kyonshang ficticio; `pdw-base.webp` como arte de familia compacta del MP7, no representación exacta. `medkit.webp` ilustra el botiquín existente con fallback SVG. El resto del pack queda reservado: `revolver-base.webp`, `shotgun-base.webp`, `bullpup-base.webp`, `body-armor.webp`, `scanner.webp`, `backpack.webp` no tienen objeto correspondiente implementado; `carbine-optic.webp`, `precision-optic.webp`, `lmg-equipped.webp` son configuraciones equipadas y no pueden usarse como arte de serie. No se crean objetos ni cambios de balance en este PR.

## Pack v3
Mismo prefijo R2. `glock-family-v3-base.webp` ilustra la familia Glock (G18/G17), `beretta-family-v3-base.webp` la Beretta 92 y `mp5-family-v3-base.webp` la familia MP5. Son ilustraciones artísticas, no reproducciones técnicas exactas. No se asigna un modelo incorrecto a las pistolas restantes. `p90-family-v3-sight.webp`, `bullpup-v3-optic.webp` y `precision-v3-optic.webp` quedan reservadas: no se ha verificado su correspondencia con una configuración de serie. Las seis restantes (`carbine-v3-base.webp`, `lever-rifle-v3-base.webp`, `magnum-pistol-v3-base.webp`, `revolver-v3-base.webp`, `shotgun-v3-base.webp`, `vector-family-v3-base.webp`) quedan disponibles para futuras familias. Sin cambios de catálogo ni mecánicas.
