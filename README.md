# ShadowOps: RPG — Black Envelope

Prototipo 0.3 de espionaje táctico cenital, independiente del resto de ShadowOps. Prioridad: diversión, control, feedback y rejugabilidad antes de infraestructura.

## Jugar localmente

```sh
npm install
npm run dev
```

Abre la URL de Vite. Node 20+ recomendado. Pruebas de simulación: `npm test`. Build: `npm run build`.

## Controles

Seleccionar agente (clic o 1/2), pulsar suelo para ordenar desplazamiento, Espacio para pausar/reanudar, 3 para seleccionar todo el equipo, C para activar/desactivar sigilo de la selección, Mayús+clic o Q para encadenar destinos, X para cancelar órdenes de la selección, E para abrir/cerrar una puerta próxima (Alt+clic para elegirla), y R para reiniciar. Las puertas cerradas bloquean visión; los agentes y vigilantes esperan brevemente al cruzarlas. El mobiliario bloquea visión y rutas. Recupera el expediente y extrae ambos agentes en la zona verde. Los conos de vigilancia bloqueados por paredes muestran la detección. Al llenar el medidor de exposición termina la misión.

## Alcance

Phaser + Vite, JavaScript ESM (migración a TypeScript pendiente). Simulación separada del render, sin backend ni autenticación; CI de tests y build. Arte vectorial provisional con siluetas orientadas, iluminación ambiental y feedback de órdenes. Los guardias se detienen al sospechar, investigan durante un tiempo limitado la última posición vista y vuelven a patrullar. Tonos sintetizados. No hay combate ni RPG todavía. El siguiente gate es probar en navegador si la selección, rutas, pausa y detección son satisfactorias antes de añadir sistemas.
