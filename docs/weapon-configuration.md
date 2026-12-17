# Configuración individual de armamento (contrato inicial)

Tactical conserva un ejemplar por número de serie. La configuración opcional
`{version:1,caliber,magazine}` pertenece a ese ejemplar, no al modelo ni al
operador. Los registros antiguos sin configuración conservan el perfil de
serie. El cambio no altera modelo, número de serie, conservación, apodo,
procedencia, apariencia, historial ni cantidades de inventario.

## Límites de esta entrega

- Calibre y cargador son dos elecciones independientes de balance ficticio.
  Los tokens ligero/servicio/pesado son categorías del juego, no equivalencias
  físicas ni afirmaciones de compatibilidad real.
- No se infiere un calibre real a partir del modelo o de inscripciones.
- La transacción interna exige identificación, estado fuera de operación,
  valor anterior exacto y almacenamiento correcto.
- No se permite editar en la interfaz ni modifica combate, precio o munición todavía.
  No se cobrará por una configuración sin efectos.

## Próxima integración

1. Definir variantes de balance propias del juego y disponibilidad de taller.
2. Capturar configuración del serial en el despliegue comprometido, conservarla
   al reanudar y aplicar un único perfil de estadísticas en ficha y simulación.
3. Separar clasificación de munición de su calidad/lote, con migración
   compatible y reserva/consumo coherentes.
4. Presupuesto y compra atómicos; rechazo de selecciones obsoletas, historial
   intacto y reversión segura. Activar UI solo tras validar todo el recorrido.
5. Arte: reutilizar el renderer individual del PR #867, ampliar modelos
   revisados y mantener fallback honesto; no revelar modelos no identificados.
   Las variantes visuales deben corresponder al estado conocido del ejemplar.

Las configuraciones de juego no representan instrucciones de modificación
de armamento real.

## Proyección de balance (segunda entrega)

`configuredWeaponProfile` es la función pura para futuras vistas y despliegues. Mantiene el comportamiento anterior con configuración de serie, devuelve una clasificación de munición de juego y conserva la suma de carga y reserva. El cargador y el perfil de calibre no se pisan entre sí. Un cargador personalizado no se acumula con el antiguo accesorio de cargador ampliado. No se muestran estadísticas de ejemplares sin identificar. Los perfiles son provisionales y todavía no habilitan cambios en partidas ni compras.

## Dossier individual (tercera entrega)

La ficha del bastidor muestra en lectura el perfil de juego registrado para cada ejemplar identificado. Un registro antiguo se describe como configuración de serie; una configuración distinta se etiqueta explícitamente como no activa en combate. La ficha conserva sus estadísticas actuales sin sustituirlas por una proyección futura. No hay compras, edición, conversiones físicas ni cambios en la simulación. Los ejemplares sin identificar no exponen esta información.
