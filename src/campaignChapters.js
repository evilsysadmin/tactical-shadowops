// Pure chapter data, shared by the game and the save-image validator so the
// latter never pulls the whole loadout/difficulty subtree into the container.
export const CAMPAIGN_STAGES=Object.freeze([
 Object.freeze({scenario:'lab-v1',name:'Helix',brief:'Un aviso anónimo sitúa el origen de Black Ledger en Helix. Recuperad el expediente del laboratorio y buscad cualquier copia que identifique a quien financia las pruebas.'}),
 Object.freeze({scenario:'bank-v1',name:'Banco Aurelia',brief:'Lo recuperado en Helix apunta al Banco Aurelia. Necesitamos el expediente de custodia y sus anexos: los pagos pueden identificar la ruta por la que sale el material.'}),
 Object.freeze({scenario:'consulate-v1',name:'El Consulado',brief:'Los pagos del Banco Aurelia se mueven bajo cubierta diplomática. El Consulado guarda los nombres y los pasaportes a medio hacer. Recuperad el expediente del Despacho: que nadie note la visita.'}),
 Object.freeze({scenario:'rail-yard-v1',name:'La ruta de carga',brief:'Los nombres del Consulado delatan una ruta de mercancía que no existe sobre el papel. El patio de trenes registra los movimientos reales. Defended el transmisor hasta que envíe la lista de vagones.'}),
 Object.freeze({scenario:'docks-v1',name:'Muelle 9',brief:'La ruta de carga termina en Muelle 9. Recuperad el manifiesto final y las comunicaciones de Radio. Habrá que decidir en manos de quién dejamos las pruebas.'})
]);
