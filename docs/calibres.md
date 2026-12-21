# Calibres en Tactical

Cada modelo del catálogo tiene una variante de calibre elegida para el juego. El daño y el alcance combinan el perfil del arma con los modificadores de `CALIBER_BALANCE`: son valores de equilibrio, no datos balísticos reales.

Cada enemigo nuevo lleva munición identificada del calibre de su propia arma. Solo se puede sumar al arma activa si comparte ese calibre. Las reservas de un intercambio de armas en el terreno se guardan por calibre; no se convierten al cambiar de arma. Los nuevos registros de campaña conservan las cantidades por calibre y el suministro entre etapas se entrega para el arma principal.

Los registros antiguos sin calibre conservan su comportamiento previo para no descartar recursos. Los lotes de munición de NEXO continúan siendo existencias abstractas y aún no están conectados a la recarga ni a la selección de munición del despliegue. Las cantidades de otros calibres conservadas al devolver un arma recuperada se guardan en la ranura, pero todavía no tienen un control de inventario independiente.

## Hierro callejero

Los rivales de los bajos fondos llevan armas reales baratas de hace décadas, siempre gastadas. Los ID internos se conservan para no romper partidas guardadas:

| ID | Modelo | Calibre | Época |
|---|---|---|---|
| `cobre-9` | Jennings J-22 | .22 LR | años 80 |
| `torque-38` | Rossi 68 (revólver) | .38 Special | años 70 |
| `rata-9` | Škorpion vz. 61 | .32 ACP | años 60 |
| `star-bm` | Star BM | 9 × 19 mm | años 70 |
| `beretta-81` | Beretta 81 | .32 ACP | años 70 |

Sus valores base compensan el modificador de calibre para conservar el equilibrio callejero que ya existía. La mezcla de calibres raros hace que recoger munición dependa del arma activa: con la Raven Arms (.25 ACP) ningún rival callejero aporta cartuchos, salvo que se cambie antes a un arma recuperada del mismo calibre.
