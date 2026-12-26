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
