# Nexo — arte de equipamiento

Arte ilustrativo de familia, no representación exacta de cada modelo comercial. El catálogo y el almacén muestran exclusivamente armas de serie, sin accesorios, aunque el jugador tenga unidades equipadas.

Bucket `tactical-shadowops-assets`, prefijo `art/nexo/v1/`:

- `pistol-base.webp` — pistola de serie, 1000 × 242.
- `smg-base.webp` — subfusil de serie, 1000 × 242.
- `pistol.webp` — variante histórica con silenciador, solo en una ranura real con ese accesorio.
- `smg.webp` — variante histórica con múltiples accesorios, no utilizada por el resolver.

Armería y briefing muestran la variante correspondiente a la ranura real. Una variante equipada inexistente queda sin ilustración, con el accesorio real indicado en texto. No sustituir por una imagen de otro accesorio. Si un WebP falla, usar el placeholder neutro, nunca una variante equipada como fallback del catálogo.

Base pública: https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/nexo/v1
Override `VITE_WEAPON_ART_BASE`: URL alternativa o `off`. En local, extraer en `public/art/nexo/v1/`. Verificar las imágenes activas con `node scripts/check-weapon-art.mjs`, y comprobar catálogo, almacén, armería y briefing. Los WebP tienen fondo oscuro, no transparencia.

## Pack complementario v2
Mismo prefijo R2. `pistol-alt-base.webp` se usa como ilustración de familia del Kyonshang ficticio; `pdw-base.webp` como arte de familia compacta del MP7, no representación exacta. `medkit.webp` ilustra el botiquín existente con fallback SVG. El resto del pack queda reservado: `revolver-base.webp`, `shotgun-base.webp`, `bullpup-base.webp`, `body-armor.webp`, `scanner.webp`, `backpack.webp` no tienen objeto correspondiente implementado; `carbine-optic.webp`, `precision-optic.webp`, `lmg-equipped.webp` son configuraciones equipadas y no pueden usarse como arte de serie. No se crean objetos ni cambios de balance en este PR.

## Pack premium v3
Mismo prefijo R2, ocho tarjetas WebP de 440 × 440: `pistol-optic.webp`, `pistol-extended-mag.webp`, `smg-suppressor.webp`, `smg-optic.webp`, `smg-extended-mag.webp`, `accessory-suppressor.webp`, `accessory-optic.webp`, `accessory-extended-mag.webp`. Las variantes equipadas se usan solo cuando coincide el accesorio de la ranura; las tarjetas de accesorios sueltos se muestran en mercado, almacén y asignación. Se conserva `pistol.webp` para la pistola con silenciador. El probe incluye las 17 imágenes activas. No cambia la economía ni el juego.

### Variantes de familia de serie
`glock-family-v3-base.webp` (G18/G17), `beretta-family-v3-base.webp` y `mp5-family-v3-base.webp` (425 × 274, 425 × 274 y 425 × 268 respectivamente). Las variantes equipadas siguen siendo ilustraciones genéricas de categoría; no se atribuyen al modelo concreto. Las demás imágenes del pack de familias quedan reservadas hasta verificar su correspondencia con los objetos y configuraciones del juego.

## Suministros v1
Mismo prefijo R2: `supply-surplus-v1.webp`, `supply-standard-v1.webp`, `supply-premium-v1.webp`, `supply-jammer-v1.webp`. Cuatro ilustraciones transparentes de 440 × 440; los lotes de igual calidad comparten imagen. Los props CSS/SVG originales permanecen visibles hasta que carga el WebP y ante error o `VITE_WEAPON_ART_BASE=off`. El probe comprueba los cuatro assets junto con los existentes. No incluir los binarios en Git. Publicar las cuatro imágenes en R2 antes de fusionar la activación.

## Ilustraciones de modelos identificados
Las imágenes de Glock 17 y Beretta 92 se incluyen localmente y aparecen en las vistas del inventario, armería y briefing. Los modelos Jennings J-22, Rossi Model 68, Star BM y Beretta 81 Cheetah apuntan a sprites WebP 1216 × 856 en `models/` dentro del prefijo R2 de arriba. El resolver común conserva la ilustración del arma de serie y describe los accesorios por separado.

Las fichas de P226, Raven MP-25 y Uzi apuntan a `models/p226.png`, `models/raven-mp25.png` y `models/uzi.png` respectivamente. La publicación en R2 está pendiente: el bucket `tactical-shadowops-assets` pertenece a una cuenta de Cloudflare distinta a la que cubren las credenciales disponibles, y el probe devuelve HTTP 404 para los tres. Hasta publicarlos, el resolver usa la ilustración de familia como fallback. Los drafts locales (`public/art/weapons/generated/*-draft.png`) coinciden en dimensiones con lo declarado y quedan fuera de Git a la espera de subida. El expositor del armero conserva su propio arte.

La ficha de Škorpion vz. 61 utiliza `models/skorpion-card-right-v2.png`, una ilustración transparente orientada hacia la derecha. La imagen pública coincide con el archivo generado; falta revisarla en el juego.

- `models/jennings-j-22.webp`
- `models/rossi-model-68.webp`
- `models/star-bm.webp`
- `models/beretta-81-cheetah.webp`

Las imágenes remotas se incluyen en el probe de salud del arte; las locales no requieren acceso al CDN.
