# Novedades en el aviso de actualización

Cuando una PR cambie algo que un jugador vaya a notar, añade una entrada breve
en `src/playerReleaseJournal.js`. Escribe en castellano pensando en quien juega,
no en quien mantiene el repositorio. Usa un ID estable nuevo, un tipo
(`new`, `improvement` o `fix`) y texto plano de hasta 160 caracteres.
Mantén como máximo las 12 entradas más recientes, ordenadas de más reciente a
más antigua. No añadas notas para refactors sin efecto visible ni copies
mensajes de commits, detalles internos, URLs, secretos o datos personales.

El build versionado incluye `release-notes.json` con su SHA exacto. Infra
verifica el archivo dentro del mismo artefacto protegido. La ventana compara
las novedades con las entradas que conoce el bundle activo; una sesión que
se ha saltado varias actualizaciones puede ver las entradas nuevas retenidas.
Un fallo al leer las notas no impide mostrar la actualización. La recarga,
la sesión y los puntos seguros del juego se comportan igual.

No publiques antes de que Infra admita el archivo opcional (contrato
`docs/player-release-notes.md` del repositorio de infraestructura).

## Decisión obligatoria en PR

Prototype CI comprueba el diff exacto de cada PR contra su base. Si cambia
`src/`, `public/` o `index.html`, incluye un ID nuevo en el journal.
Cuando el cambio sea realmente interno (por ejemplo un refactor sin efecto
en pantalla), declara una única línea en el cuerpo de la PR:

`Player notes: none - Explicación concreta de por qué el jugador no lo nota.`

La excepción es revisable, no se deduce automáticamente del nombre del fichero.
Añádela antes de abrir la PR o en la siguiente actualización de su rama.
Los cambios solo de tests, documentación o CI no necesitan decisión.
No se añaden notas retroactivas como si fueran nuevas en una versión que
ya contiene la mejora; el texto debe acompañar el cambio visible.
