# ShadowOps: RPG — Black Envelope

Prototipo 0.1 de espionaje táctico cenital, independiente del resto de ShadowOps. Prioridad: diversión, control, feedback y rejugabilidad antes de infraestructura.

## Jugar localmente

```sh
npm install
npm run dev
```

Abre la URL de Vite. Node 20+ recomendado. Pruebas de simulación: `npm test`. Build: `npm run build`.

## Controles

Seleccionar agente (clic o 1/2), pulsar suelo para ordenar desplazamiento, Espacio para pausar/reanudar, 3 para seleccionar todo el equipo, C para activar/desactivar sigilo de la selección, Mayús+clic o Q para encadenar destinos, X para cancelar órdenes de la selección y R para reiniciar. Recupera el expediente y extrae ambos agentes en la zona verde. Los conos de vigilancia bloqueados por paredes muestran la detección. Al llenar el medidor de exposición termina la misión.

## Alcance

Phaser + Vite, JavaScript ESM (migración a TypeScript pendiente). Simulación separada del render, sin backend ni autenticación; CI de tests y build. Arte geométrico provisional y tonos sintetizados. No hay combate, puertas interactivas ni RPG todavía. El siguiente gate es probar en navegador si la selección, rutas, pausa y detección son satisfactorias antes de añadir sistemas.
