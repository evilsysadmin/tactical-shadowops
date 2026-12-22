# Fichas y calibre de las armas

La ficha del almacén muestra el calibre de la variante del juego y, cuando hay una fuente, medidas aproximadas de una variante de referencia. No se asigna un año de fabricación inventado a los ejemplares existentes. Los valores de daño, alcance y capacidad siguen siendo valores del juego. Las fuentes y la variante de cada medida están en `src/weaponReferenceDetails.js`.

## Conversión en el taller

La ranura histórica `sidearm` representa en este juego una Beretta 92 FS compatible; `glock17` representa una G17 Gen5. El taller permite convertir ejemplares identificados y libres entre 9 × 19 mm y .22 LR. Beretta documenta kits para variantes compatibles en su [manual](https://www.beretta.com/content/dam/beretta-usa/user-manuals/90-Series-operators-manual-rev-0003.pdf); Advantage Arms lista la G17 Gen5 en su [tabla de compatibilidad](https://www.advantagearms.com/mm5/merchant.mvc?Screen=CTGY&Category_Code=FitTable). No se ofrece .45 ACP ni ninguna conversión para modelos sin compatibilidad documentada.

La conversión conserva el número de serie y su historial, mueve una unidad entre los recuentos de variantes en una única escritura y deja cada lote de munición en su calibre original. El perfil resultante usa únicamente los lotes de su calibre al desplegar y devolver munición. No se puede convertir durante una operación, con una asignación ambigua al modelo, sin identificar, con piezas modificadas cuya compatibilidad no se conoce ni sobre un ejemplar especial. Los precios y estadísticas de combate son balance del juego.

Algunos rivales de calle pueden llevar una 92 FS ya configurada para .22 LR y cartuchos de ese calibre. El resultado depende de la semilla de la operación y queda fijado al crearse el encuentro.
