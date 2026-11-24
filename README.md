# ShadowOps: RPG — Black Envelope

Prototipo 0.5 de espionaje táctico cenital, independiente del resto de ShadowOps. Prioridad: diversión, control, feedback y rejugabilidad antes de infraestructura.

## Jugar localmente

```sh
npm install
npm run dev
```

Abre la URL de Vite. Node 20+ recomendado. Pruebas de simulación: `npm test`. Build: `npm run build`.

## Controles

Seleccionar agente (clic o 1/2), pulsar suelo para ordenar desplazamiento, Espacio para pausar/reanudar, 3 para seleccionar todo el equipo, C para activar/desactivar sigilo de la selección, Mayús+clic o Q para encadenar destinos, X para cancelar órdenes de la selección, E para abrir/cerrar una puerta próxima (Alt+clic para elegirla), y R para reiniciar. Las puertas cerradas bloquean visión; los agentes y vigilantes esperan brevemente al cruzarlas. El mobiliario bloquea visión y rutas. Recupera el expediente y extrae ambos agentes en la zona verde. Los conos de vigilancia bloqueados por paredes muestran la detección. Al llenar el medidor de exposición se activa el combate; la misión falla si un agente queda fuera de combate. Pulsa un vigilante visible y cercano para ordenar un ataque; las órdenes de movimiento o detener cancelan el ataque. Se puede completar sin combatir.

## Alcance

Phaser + Vite, JavaScript ESM (migración a TypeScript pendiente). Simulación separada del render, sin backend ni autenticación; CI de tests y build. Arte vectorial provisional con siluetas orientadas, iluminación ambiental y feedback de órdenes. Los guardias se detienen al sospechar, investigan durante un tiempo limitado la última posición vista y vuelven a patrullar. Tonos sintetizados. Combate arcade inicial con salud, cadencia abstracta, trazos e impactos. Rutas de agentes suavizadas con margen de colisión, pasos explícitos en puertas y rotación visual interpolada. Debriefing con rango, puntuación y récord local (prioriza sigilo y salud por encima de tiempo). No hay progresión RPG todavía. El siguiente gate es probar en navegador si la selección, rutas, pausa y detección son satisfactorias antes de añadir sistemas.
