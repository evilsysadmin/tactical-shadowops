import {huntAfter,normalizeHunt} from './bounty.js';
import {jobSite} from './worldMap.js';
import {masksWorn} from './balaclava.js';
import {glovesOdd} from './gloves.js';
import {duelReady} from './rivalCrew.js';
import {FERRAN,FERRAN_JOBS,ferranHeat,ferranOffered} from './ferran.js';
import {told} from './jobTales.js';
import {planFee} from './missionPlan.js';
import {normalizeFaces,rememberFaces} from './oldFaces.js';
import {normalizeSpared,rememberSpared} from './spared.js';
import {extraPapersItem} from './contractCache.js';
import {finishItem,isGhostly,normalizeTouch,priced,recordTouch} from './companyRate.js';
import {crossingBurn,papersWorn} from './passports.js';
import {borderStop,stopCost} from './borderStop.js';
import {wasTaken,withRush} from './rushJobs.js';
import {normalizeBlamed,normalizeFramed,normalizeNamed,normalizeScene} from './framing.js';
import {heatIn,normalizeHeat,normalizeHomeward,normalizeChecked,normalizeTraced,settleHeat,trailFor,normalizeLookups} from './heat.js';
import {normalizeTrail} from './linkedCases.js';
import {changerName,foreignMoney,inTheirMoney} from './currency.js';
import {expenseItems,jobExpenses,normalizeExpenses,jobRoute} from './jobExpenses.js';
import {contractFulfilled} from './mercenaryContractRequirements.js';
import {encoreAfter,normalizeEncore,isBrute,normalizeConduct,recordConduct,redemptionDue} from './companyFame.js';
import {normalizeMercenaryStory,discoverMercenaryStory,HELIX_FOLLOWUPS,helixFollowupAvailable,clientAllowsConcessions} from './mercenaryNarrative.js';
// Paid side contracts bind to the existing economy run, never a second wallet.
// Early rates are deliberately modest; free operations remain salvage-funded.
// tier:'street' jobs are underworld work against poorly equipped rivals.
// odd: small change around the corner. There is always one, it never runs out,
// and it says nothing about anybody.
export const SIDE_JOBS=Object.freeze([
 {id:'odd-papers',scenario:'warehouse-v1',client:'Rook',title:'Los papeles de mi primo',brief:'Unos chavales se han quedado una carpeta de mi primo. Son tres y no saben ni atarse los zapatos. Traédmela.',minReputation:0,pay:60,odd:true,crew:'odd'},
 {id:'odd-docks',scenario:'docks-v1',client:'Rook',title:'Género mojado',brief:'Se me ha quedado un albarán en el muelle y hay unos listos cobrando por entrar. No da para más de lo que pago.',minReputation:0,pay:75,odd:true,crew:'odd'},
 {id:'odd-locker',scenario:'warehouse-v1',client:'Rook',title:'Trastero ajeno',brief:'Un trastero, una carpeta y cuatro críos bebiendo cerveza. Lo que llevéis en los bolsillos al salir no lo he visto.',minReputation:0,pay:55,odd:true,crew:'odd'},
 {id:'odd-stall',scenario:'docks-v1',client:'Rook',title:'Favor a un amigo',brief:'Le deben dinero a un amigo y los recibos están en el muelle. Poca cosa. Poco dinero también.',minReputation:0,pay:70,odd:true,crew:'odd'},
 {id:'odd-bar',scenario:'biker-club-v1',client:'Rook',title:'Bar cerrado',brief:'Tres que no son de la banda se han colado en un club vacío y se han hecho fuertes en la nevera. En el despacho hay unos papeles míos.',minReputation:0,pay:65,odd:true,crew:'odd'},
 {id:'odd-van',scenario:'warehouse-v1',client:'Rook',title:'La furgoneta del pan',brief:'Se llevaron una furgoneta de reparto con las facturas dentro. La furgoneta que se la queden. El panadero quiere las facturas.',minReputation:0,pay:60,odd:true,crew:'odd'},
 {id:'odd-lockin',scenario:'docks-v1',client:'Rook',title:'Cerraron con vosotros dentro',brief:'Os mandé a mirar el muelle y han echado la llave con vosotros en el Taller. No hay que traer nada. Con que volváis los dos me doy por servido.',minReputation:0,pay:60,odd:true,crew:'odd',plan:Object.freeze({kind:'breakout',room:'el Taller',quiet:4,starts:[[8,11],[10,11]]})},
 {id:'odd-loudmouth',scenario:'biker-club-v1',client:'Rook',title:'El que habla de más',brief:'Uno cuenta en el bar cosas mías que no debería saber. Ponedlo a dormir antes de que se vaya a contarlo a otro bar. Dormir, he dicho.',minReputation:0,pay:70,odd:true,crew:'odd',requiresNoDead:true,plan:Object.freeze({kind:'hunt',guard:0,name:'El Bocas',room:'el Bar',leaves:8})},
 {id:'rook-warehouse',scenario:'warehouse-v1',client:'Rook',title:'Documentación extraviada',brief:'Un transportista perdió una carpeta con mi nombre y la tienen en un almacén. No la perdió: la vendió. Traédmela y con él ya hablo yo.',minReputation:0,pay:90,tier:'street',crew:'debut'},
 {id:'rook-docks',scenario:'docks-v1',client:'Rook',title:'Manifiesto de carga',brief:'Un barco descargó dos cosas y el manifiesto solo dice una. Lo guardan en Capitanía, como si fuera suyo. Lo quiero antes de que alguien lo lea despacio.',minReputation:10,pay:230,tier:'street'},
 {id:'mantis-helix',scenario:'lab-v1',client:'Mantis',title:'Registro de acceso',brief:'Helix custodia un registro de acceso que nuestro cliente considera propio. Retiradlo. No hace falta que preguntéis de quién es.',minReputation:15,pay:550},
 {id:'iris-consulate',scenario:'consulate-v1',client:'Iris',title:'Valija sin ruido',brief:'Una valija que no debía existir está en el Despacho del Consulado. Si alguien os ve, deja de servirme: entrad y salid como si no hubierais ido.',minReputation:25,pay:780,requiresClean:true},
 {id:'cipher-bank-intel',scenario:'bank-v1',client:'Cipher',title:'Rastro contable',brief:'Dos libros, la misma fecha, cifras distintas. Uno está en la Cámara y el otro en el Archivo. Quiero los dos juntos para verlos discutir.',minReputation:30,pay:740,requiresIntel:true},
 {id:'rook-docks-blackout',scenario:'docks-v1',client:'Rook',title:'Turno a oscuras',brief:'Necesito el muelle a oscuras un rato y los papeles de Capitanía fuera de él. Alguien irá a dar la luz: que no llegue antes de que salgáis.',minReputation:35,pay:370,requiresBreaker:Object.freeze({id:'breaker-workshop',label:'Taller'})},
 {id:'cipher-hotel-recon',scenario:'hotel-v1',client:'Cipher',title:'Plano de vigilancia',brief:'Un huésped cambia de habitación cada noche y alguien le avisa. El ordenador de Seguridad sabe quién. Traed eso y la carpeta de la Suite. Nadie debe notar la visita.',minReputation:35,pay:1120,requiresClean:true,requiresComputer:Object.freeze({id:'computer-security',label:'Seguridad'})},
 {id:'iris-warehouse-rescue',scenario:'warehouse-v1',client:'Iris',title:'Un testigo incómodo',brief:'Un informante está retenido en el Archivo del almacén. Localízalo, libera al civil y extrae a los tres con vida. No hay expediente que recuperar; el saqueo sigue permitido.',minReputation:20,pay:620,rescue:Object.freeze({id:'warehouse-witness',name:'Informante',x:17.5,y:10.5})},
 {id:'cipher-rail-signals',scenario:'rail-yard-v1',client:'Cipher',title:'Último tren',brief:'El puesto de señales guarda un registro de vagones. Defended el transmisor cuatro turnos mientras envía la lista. Vendrán por dos accesos distintos.',minReputation:21,pay:480,siege:true},
 {id:'iris-garage-rescue',scenario:'garage-v1',client:'Iris',title:'La última plaza',brief:'Un testigo espera encerrado en el cuarto de mantenimiento. Sacadlo por la rampa entre los coches y las columnas. Los tres vivos.',minReputation:20,pay:420,tier:'street',rescue:Object.freeze({id:'garage-witness',name:'Testigo',x:2.5,y:13.5})},
 // New work follows an actual successful contract, not a repeat of its fee.
 {id:'rook-warehouse-audit',scenario:'warehouse-v1',client:'Rook',title:'Inventario fantasma',brief:'El manifiesto del muelle no cuadra con nada, así que alguien lleva otro inventario. Está en el Archivo y en el ordenador del Almacén. Cortad la luz de esa zona y que siga cortada cuando os vayáis.',minReputation:12,pay:320,tier:'street',requiresCompletedJob:'rook-docks',requiresComputer:Object.freeze({id:'computer-hall',label:'Almacén'}),requiresBreaker:Object.freeze({id:'breaker-east',label:'Almacén'})},
 // More underworld work before the first professional contract (Helix at 15).
 {id:'rook-docks-debt',scenario:'docks-v1',client:'Rook',title:'Cobro atrasado',brief:'Unos moteros del muelle se han quedado los papeles de un tipo que me debe dinero. Sin papeles no hay deuda. Están en Capitanía. Lo que lleven encima es vuestro.',minReputation:13,pay:240,tier:'street',crew:'bikers'},
 {id:'rook-warehouse-stash',scenario:'warehouse-v1',client:'Rook',title:'Mercancía caliente',brief:'Nos robaron, y encima lo venden barato. Los papeles están en el Archivo; en el Almacén, la lista de quién compra. Quiero las dos cosas. Sobre todo la lista.',minReputation:14,pay:270,tier:'street',requiresIntel:true},
 {id:'rook-docks-radio',scenario:'docks-v1',client:'Rook',title:'Quién da el aviso',brief:'Cada vez que me acerco al muelle ya lo saben. Alguien da el aviso por radio. El ordenador de Oficinas dirá quién; la carpeta de Capitanía, cuánto cobra.',minReputation:14,pay:300,tier:'street',crew:'bikers',requiresComputer:Object.freeze({id:'computer-office',label:'Oficinas'})},
 // Someone, not something: the same muelle, and the papers stay where they are.
 {id:'rook-docks-nephew',scenario:'docks-v1',client:'Rook',title:'Mi sobrino, el listo',brief:'Mi sobrino fue al muelle a cobrar y se lo han quedado. No les falta razón, pero es mi sobrino. Lo tienen en Capitanía. Traedlo entero; de lo otro ya se encarga su madre.',minReputation:12,pay:290,tier:'street',rescue:Object.freeze({id:'docks-nephew',name:'Sobrino',x:15.5,y:10.5})},
 {id:'mantis-bank-ledger',scenario:'bank-v1',client:'Mantis',title:'Cuentas bajo custodia',brief:'El registro de acceso conduce a una cuenta de custodia. Nuestro cliente requiere el expediente de la Cámara, los anexos del Archivo y los datos de Dirección. Completo o nada.',minReputation:18,pay:500,requiresCompletedJob:'mantis-helix',requiresIntel:true,requiresComputer:Object.freeze({id:'computer-office',label:'Dirección'})},
 {id:'iris-consulate-archive',scenario:'consulate-v1',client:'Iris',title:'Identidades prestadas',brief:'El testigo que sacasteis recuerda un cajón del Archivo con pasaportes a medio hacer. Traedme el expediente del Despacho y lo que haya en ese ordenador. Hay gente viviendo con esos nombres: sin ruido.',minReputation:23,pay:740,requiresCompletedJob:'iris-warehouse-rescue',requiresClean:true,requiresComputer:Object.freeze({id:'computer-archive',label:'Archivo'})},
 {id:'cipher-lab-audit',scenario:'lab-v1',client:'Cipher',title:'Cadena de custodia',brief:'Un número solo es un rumor. Con dos fuentes, es una prueba. La segunda está repartida entre la Sala limpia y Biolab. Copiad también el ordenador, y que nadie sepa que alguien ha comparado.',minReputation:33,pay:760,requiresCompletedJob:'cipher-bank-intel',requiresClean:true,requiresIntel:true,requiresComputer:Object.freeze({id:'computer-biolab',label:'Biolab'})},
 // A recovered optional objective can unlock another playable contract.
 {id:'iris-docks-communications',scenario:'docks-v1',client:'Iris',title:'Ecos del Consulado',brief:'Lo que trajisteis del Consulado apunta a una emisora del muelle que repite lo que no debe. Quiero el manifiesto y lo que guardan en Radio. Si os oyen llegar, cambiarán de frecuencia.',minReputation:25,pay:350,requiresCompletedJob:'iris-consulate',requiresPredecessorIntel:true,requiresIntel:true,requiresClean:true},
 // Both patrons seek the same dossier. Committing to either is irreversible.
 {id:'mantis-disputed-file',scenario:'bank-v1',client:'Mantis',title:'Custodia exclusiva',brief:'El expediente de la Cámara y los registros de Dirección deben pasar a nuestro cliente. Y solo a nuestro cliente. La exclusividad va incluida en el precio.',minReputation:18,pay:780,conflictGroup:'disputed-file',requiresComputer:Object.freeze({id:'computer-office',label:'Dirección'})},
 {id:'cipher-disputed-file',scenario:'bank-v1',client:'Cipher',title:'Pruebas independientes',brief:'Otros quieren el expediente de la Cámara para que desaparezca. Yo lo quiero para que exista. Traed también lo del Archivo, y que nadie note la copia.',minReputation:18,pay:600,conflictGroup:'disputed-file',requiresIntel:true,requiresClean:true},
 // The recovered manifest has two incompatible buyers. Each successful handoff opens its own follow-up.
 {id:'rook-dock-ledger',scenario:'docks-v1',client:'Rook',title:'El manifiesto de nadie',brief:'El manifiesto que encontramos no era el único. La copia de Capitanía identifica a mis proveedores. Traédmela solo a mí; descargad también su lista de Oficinas y dejad el Taller a oscuras para que no circule.',minReputation:16,pay:420,tier:'street',conflictGroup:'dock-ledger',requiresCompletedJob:'rook-docks',requiresBreaker:Object.freeze({id:'breaker-workshop',label:'Taller'}),requiresComputer:Object.freeze({id:'computer-office',label:'Oficinas'})},
 {id:'cipher-dock-ledger',scenario:'docks-v1',client:'Cipher',title:'La ruta del dinero',brief:'El manifiesto de Capitanía identifica la ruta de unas transferencias. Quiero la copia y los documentos de Radio. Rook preferiría que nadie los leyera. Sin ruido.',minReputation:16,pay:380,conflictGroup:'dock-ledger',requiresCompletedJob:'rook-docks',requiresIntel:true,requiresClean:true},
 {id:'rook-dock-ledger-followup',scenario:'warehouse-v1',client:'Rook',title:'Una entrega cerrada',brief:'El manifiesto nos dio un almacén. Retirad el expediente del Archivo, descargad los datos del Almacén y dejad esa zona sin luz para que podamos desmontar la ruta.',minReputation:18,pay:480,tier:'street',requiresCompletedJob:'rook-dock-ledger',requiresComputer:Object.freeze({id:'computer-hall',label:'Almacén'}),requiresBreaker:Object.freeze({id:'breaker-east',label:'Almacén'})},
 {id:'cipher-dock-ledger-followup',scenario:'bank-v1',client:'Cipher',title:'Partidas cruzadas',brief:'Las dos listas del muelle señalan cuentas de una misma firma. Necesito el expediente de la Cámara, los anexos del Archivo y los datos de Dirección para demostrarlo.',minReputation:18,pay:700,requiresCompletedJob:'cipher-dock-ledger',requiresIntel:true,requiresComputer:Object.freeze({id:'computer-office',label:'Dirección'})},
 // Each branch follows the same freight network through a different patron.
 {id:'rook-rail-cut',scenario:'rail-yard-v1',client:'Rook',title:'El vagón equivocado',brief:'El almacén llevaba una lista de vagones. Hay uno que nunca se descarga. Defended el transmisor de la caseta hasta que nos pase sus registros; si vienen, es que hemos acertado.',minReputation:18,pay:520,siege:true,requiresCompletedJob:'rook-dock-ledger-followup',storyCase:true,retryable:true},
 {id:'cipher-rail-proof',scenario:'rail-yard-v1',client:'Cipher',title:'El vagón que no existe',brief:'Las cuentas cruzadas pagan por un tren que, según el registro oficial, no existe. Copiad la señal de salida y proteged el transmisor. Quiero saber quién ordena los movimientos.',minReputation:18,pay:520,siege:true,requiresCompletedJob:'cipher-dock-ledger-followup',storyCase:true,retryable:true},
 {id:'rook-garage-witness',scenario:'garage-v1',client:'Rook',title:'El hombre de la caseta',brief:'El registro del tren nos dio un nombre. Tiene miedo de hablar y lo han encerrado en un aparcamiento. Sacadlo por la rampa. Que pueda contarme quién llevaba los vagones.',minReputation:20,pay:480,tier:'street',storyCase:true,retryable:true,requiresCompletedJob:'rook-rail-cut',rescue:Object.freeze({id:'rook-rail-witness',name:'Señalista',x:2.5,y:13.5})},
 {id:'cipher-garage-witness',scenario:'garage-v1',client:'Cipher',title:'Declaración viva',brief:'La transmisión identifica al señalista que certificaba los movimientos falsos. Le han localizado antes que nosotros. Sacadlo vivo del aparcamiento. Su testimonio cierra la cadena de pruebas.',minReputation:20,pay:500,tier:'street',storyCase:true,retryable:true,requiresCompletedJob:'cipher-rail-proof',rescue:Object.freeze({id:'cipher-rail-witness',name:'Señalista',x:2.5,y:13.5})},
 {id:'rook-club-papers',scenario:'biker-club-v1',client:'Rook',title:'Visita al club',brief:'Los moteros tienen en el despacho del club unos papeles que no son suyos y los enseñan como un trofeo. No hay cámaras. No les hacen falta: va todo el mundo armado.',minReputation:12,pay:390,tier:'street',crew:'bikers'},
 {id:'rook-club-lights',scenario:'biker-club-v1',client:'Rook',title:'Avería general',brief:'Los moteros tienen fiesta y yo tengo un amigo que necesita que no se vea nada durante un rato. Cortad la luz desde el Taller, llevaos los papeles del despacho y que nadie la arregle hasta que estéis fuera.',minReputation:13,pay:410,tier:'street',crew:'bikers',requiresBreaker:Object.freeze({id:'breaker-club',label:'Taller'})},
 // The evidence is on a bystander: find, subdue and search, never harm.
 {id:'cipher-mall-courier',scenario:'mall-v1',client:'Cipher',title:'El contable de la galería',brief:'El expediente está en la Joyería. La otra mitad la lleva encima un contable que hace horas extra en las oficinas. No es enemigo de nadie: sujetadlo sin hacerle daño y registradlo antes de que grite.',minReputation:20,pay:830,requiresIntel:true,intelCarrier:true},
 {id:'iris-villa-letters',scenario:'villa-v1',client:'Iris',title:'Cartas sin remite',brief:'El dueño del chalé guarda cartas de alguien que no las escribió para él. Están en su Despacho. El servicio no tiene culpa de nada: que mañana desayunen sin saber que fuisteis.',minReputation:22,pay:360,requiresClean:true},
 {id:'cipher-villa-library',scenario:'villa-v1',client:'Cipher',title:'Primera edición',brief:'Un coleccionista compra libros que no lee y los paga con dinero que no es suyo. Los precios están en el ordenador de la Biblioteca; los recibos, en su Despacho. Que siga creyéndose discreto.',minReputation:24,pay:540,requiresClean:true,requiresComputer:Object.freeze({id:'computer-library',label:'Biblioteca'})},
 {id:'iris-hotel-guest',scenario:'hotel-v1',client:'Iris',title:'Late check-out',brief:'Un hombre lleva cuatro días en una Suite que no ha pedido, con gente en la puerta que no es del hotel. Mañana lo trasladan. Sacadlo esta noche, andando y con vida.',minReputation:27,pay:980,rescue:Object.freeze({id:'hotel-guest',name:'Huésped',x:17.5,y:2.5})},
 {id:'mantis-lab-dark',scenario:'lab-v1',client:'Mantis',title:'Interrupción del servicio',brief:'El contrato de nuestro cliente permite retirar el expediente de la Sala limpia solo en caso de avería eléctrica. Provocadla desde el Vestuario. Debe durar hasta que hayáis salido.',minReputation:22,pay:680,requiresBreaker:Object.freeze({id:'breaker-labs',label:'Vestuario'})},
 {id:'rook-den-strongbox',scenario:'biker-den-v1',client:'Rook',title:'La caja de los moteros',brief:'Los moteros guardan la recaudación y el libro de cuentas en el despacho de su nave. Media banda bebe dentro y la otra media está en la calle, detrás del portón: en cuanto se enteren, entran. Coge la caja y sal antes.',minReputation:14,pay:450,tier:'street',crew:'bikers'},
 {id:'mantis-barracks-roster',scenario:'barracks-v1',client:'Mantis',title:'Lista de guardias',brief:'Nuestro cliente desea saber quién vigila cuando nadie mira. La lista está en Mando, en papel y en el ordenador. La guarnición está bien armada y se cubre entre sí.',minReputation:28,pay:920,requiresComputer:Object.freeze({id:'computer-command',label:'Mando'})},
 // The room has to be held: loud by nature, so it says nothing about the crew's manners.
 {id:'cipher-radio-hold',scenario:'radio-station-v1',client:'Cipher',title:'Cinco minutos en antena',brief:'Tengo un mensaje que mucha gente quiere callar. Llegad al equipo de Emisión, ponedlo en marcha y que nadie lo apague hasta que termine. Vendrán. Elegid bien dónde os cubrís.',minReputation:18,pay:740,siege:true},
 // brute: only offered to a company known for making a mess (companyFame.js).
 {id:'rook-brute-warehouse',scenario:'warehouse-v1',client:'Rook',title:'Que se note',brief:'Una banda se ha instalado en mi almacén. Recupera el expediente del Archivo y deja claro que no fue buena idea.',minReputation:0,pay:220,tier:'street',brute:true,line:0,requiresNeutralized:3},
 {id:'rook-brute-club',scenario:'biker-club-v1',client:'Rook',title:'Última ronda',brief:'Los moteros se ríen de mis avisos. Entra por la puerta, llévate los papeles del despacho y que dejen de reírse.',minReputation:6,pay:380,tier:'street',crew:'bikers',brute:true,line:1,requiresNeutralized:3},
 {id:'rook-brute-docks',scenario:'docks-v1',client:'Rook',title:'Muelle cerrado',brief:'Quiero que el muelle deje de funcionar una temporada. Recupera el manifiesto de Capitanía y haz ruido.',minReputation:10,pay:330,tier:'street',crew:'bikers',brute:true,line:2,requiresNeutralized:3},
 // Asked for in so many words: nobody is to get up again.
 {id:'rook-brute-last',scenario:'biker-club-v1',client:'Rook',title:'No quiero volver a verlos',brief:'Avisé una vez. Avisé dos. Traed los papeles del despacho y no me dejéis a nadie quejándose en el suelo, que luego se curan y vuelven.',minReputation:9,pay:470,tier:'street',crew:'bikers',brute:true,line:3,requiresDead:3},
 {id:'mantis-brute-mall',scenario:'mall-v1',client:'Mantis',title:'Cierre por reforma',brief:'El expediente está en la Joyería. El seguro solo paga si parece obra de aficionados. Confiamos en vuestro estilo.',minReputation:15,pay:600,brute:true,line:0,requiresNeutralized:3},
 {id:'mantis-brute-barracks',scenario:'barracks-v1',client:'Mantis',title:'Demostración de fuerza',brief:'El expediente está en Mando. El documento es secundario: la guarnición debe recordar la visita.',minReputation:20,pay:940,brute:true,line:1,requiresNeutralized:4},
 {id:'mantis-brute-villa',scenario:'villa-v1',client:'Mantis',title:'Sin convalecientes',brief:'El propietario del chalé vende personas. El cliente quiere su expediente, y que su escolta no declare desde un hospital. El servicio doméstico queda fuera del encargo.',minReputation:18,pay:860,brute:true,line:2,requiresDead:3},
 // Against type. gentle: a brute is asked to behave, for once. message: ghosts
 // are asked to be heard. Neither is offered to anybody else.
 {id:'rook-gentle-papers',scenario:'warehouse-v1',client:'Rook',title:'Guante blanco',brief:'Unos papeles con mi firma, en un almacén que no es mío. Recuperad el expediente y que mañana nadie sepa que ha faltado.',minReputation:0,pay:280,tier:'street',gentle:true,requiresClean:true},
 {id:'iris-gentle-suite',scenario:'hotel-v1',client:'Iris',title:'No molestar',brief:'En la suite duerme gente que no ha hecho nada. Recuperad el expediente sin que nadie se despierte.',minReputation:12,pay:620,gentle:true,requiresClean:true},
 {id:'rook-message-docks',scenario:'docks-v1',client:'Rook',title:'Alto y claro',brief:'En el muelle se ríen de mí. Traed el manifiesto de Capitanía y que el que quede en pie lo cuente.',minReputation:8,pay:350,tier:'street',message:true,requiresNeutralized:3,requiresHeadshots:2},
 {id:'mantis-message-mall',scenario:'mall-v1',client:'Mantis',title:'Acuse de recibo',brief:'El cliente desea que cierto grupo entienda su posición. Recuperad el expediente de Joyería. El mensaje es lo demás.',minReputation:18,pay:880,message:true,requiresNeutralized:3,requiresHeadshots:2},
 // encore: more of what surprised them last time (companyFame.js).
 {id:'rook-again-gentle',scenario:'warehouse-expanded-v1',client:'Rook',title:'Como la otra noche',brief:'Mismo trato: un expediente, un almacén y nadie que se entere. Salió bien una vez.',minReputation:0,pay:320,tier:'street',gentle:true,encore:'gentle',requiresClean:true},
 {id:'iris-again-gentle',scenario:'consulate-v1',client:'Iris',title:'Pasos de gato',brief:'Hay un expediente que no debería estar en ese consulado. Sacadlo como la última vez: que por la mañana solo falte el papel.',minReputation:0,pay:680,gentle:true,encore:'gentle',requiresClean:true},
 {id:'cipher-again-gentle',scenario:'lab-v1',client:'Cipher',title:'Segunda muestra',brief:'Un laboratorio, un expediente y ninguna alarma. Si se repite, deja de ser casualidad.',minReputation:0,pay:660,gentle:true,encore:'gentle',requiresClean:true},
 {id:'mantis-again-gentle',scenario:'villa-v1',client:'Mantis',title:'El mismo equipo',brief:'El propietario no debe saber que alguien ha leído su expediente. Se os pide a vosotros, por escrito.',minReputation:0,pay:760,gentle:true,encore:'gentle',requiresClean:true},
 {id:'rook-again-loud',scenario:'biker-den-v1',client:'Rook',title:'La otra cara',brief:'Unos moteros se han quedado con unos papeles míos. Traedlos. Y esta vez no hace falta que os limpiéis los zapatos al entrar.',minReputation:0,pay:360,tier:'street',crew:'bikers',brute:true,encore:'loud',requiresNeutralized:3},
 {id:'mantis-again-loud',scenario:'mall-v1',client:'Mantis',title:'Otra carpeta',brief:'El expediente está en la Joyería. El cliente ha visto lo de anoche y quiere exactamente eso.',minReputation:0,pay:780,brute:true,encore:'loud',requiresNeutralized:3},
 // Combat zones: sent openly as enforcers. Loud by definition, so they never
 // count against the company's name.
 {id:'rook-warehouse-mark',scenario:'warehouse-v1',client:'Rook',title:'Tiene el coche en marcha',brief:'El que vendió mi carpeta duerme en el Archivo y esta noche cambia de país. Aquí no hay papeles que valgan: lo quiero a él en el suelo antes de que salga por la puerta.',minReputation:10,pay:220,tier:'street',plan:Object.freeze({kind:'hunt',guard:3,name:'El Vendedor',room:'el Archivo',leaves:6})},
 {id:'rook-club-locked',scenario:'biker-club-v1',client:'Rook',title:'La reunión salió mal',brief:'Os envié a hablar con los moteros y os han encerrado en su despacho mientras deciden qué hacer. No os han quitado las armas: no os toman en serio. Salid de ahí.',minReputation:10,pay:400,tier:'street',crew:'bikers',plan:Object.freeze({kind:'breakout',room:'el Despacho',quiet:3,starts:[[17,3],[17,4]]})},
 {id:'rook-docks-burn',scenario:'docks-v1',client:'Rook',title:'Cierre definitivo',brief:'Ese muelle ya me ha dado bastantes disgustos. Tres cargas, tres sitios, el orden me da igual. Cuando pongáis la última no os quedéis a mirar.',minReputation:12,pay:330,tier:'street',plan:Object.freeze({kind:'sabotage',fuse:6,charges:[{id:'hall',x:10,y:5,room:'Almacén'},{id:'workshop',x:10,y:9,room:'Taller'},{id:'radio',x:16,y:5,room:'Radio'}].map(Object.freeze)})},
 {id:'mantis-garage-mark',scenario:'garage-v1',client:'Mantis',title:'Plaza 114',brief:'Un intermediario espera en el Carril B a que le traigan un coche. Nuestro cliente prefiere que no llegue a conducirlo. Se irá en cuanto sospeche algo.',minReputation:16,pay:440,plan:Object.freeze({kind:'hunt',guard:3,name:'El Intermediario',room:'el Carril B',leaves:7})},
 {id:'iris-hotel-locked',scenario:'hotel-v1',client:'Iris',title:'Habitaciones separadas',brief:'Os esperaban. A uno lo tienen en la Despensa y al otro en la Lavandería, y dentro de un rato pasarán a preguntar. No me debéis nada de esta noche: solo volved.',minReputation:22,pay:800,plan:Object.freeze({kind:'breakout',room:'uno en la Despensa y otro en la Lavandería',quiet:4,starts:[[2,9],[12,9]]})},
 {id:'cipher-lab-purge',scenario:'lab-v1',client:'Cipher',title:'Borrado seguro',brief:'Lo que guarda ese laboratorio tiene copias en tres salas. Copiar es inútil: hay que quitarles las tres a la vez. Dejad las cargas y marchaos andando, sin correr. Bueno, corriendo.',minReputation:24,pay:820,plan:Object.freeze({kind:'sabotage',fuse:6,charges:[{id:'servers',x:10,y:3,room:'Servidores'},{id:'biolab',x:9,y:11,room:'Biolab'},{id:'security',x:15,y:9,room:'Seguridad'}].map(Object.freeze)})},
 {id:'mantis-barracks-burn',scenario:'barracks-v1',client:'Mantis',title:'Auditoría de explosivos',brief:'El cliente desea comprobar cómo se defiende un cuartel sin armería, sin radio y sin cocina. Lo de la cocina es idea suya. Tienen cerradura y buena puntería.',minReputation:28,pay:980,plan:Object.freeze({kind:'sabotage',fuse:7,charges:[{id:'armory',x:19,y:3,room:'Armería'},{id:'radio',x:10,y:11,room:'Radio'},{id:'kitchen',x:4,y:13,room:'Cocina'}].map(Object.freeze)})},
 // Nothing taken, nobody touched: the best night is the one that never happened.
 {id:'mantis-last-coffee',scenario:'villa-v1',client:'Mantis',title:'El último café',brief:'El propietario desayuna a las siete y a las ocho ya no será un problema. Se os entregan unas gotas, solo para una taza. En la casa hay varias. El ordenador de la Biblioteca conoce sus costumbres.',minReputation:20,pay:540,requiresNoDead:true,requiresClean:true,requiresUntouched:true,plan:Object.freeze({kind:'errand',deed:'poison',right:'cup-dressing',tell:'computer-library',hint:'El ordenador de la Biblioteca dice cuál es la suya.',charges:Object.freeze([{id:'cup-kitchen',x:9,y:2,room:'la Cocina'},{id:'cup-library',x:18,y:3,room:'la Biblioteca'},{id:'cup-dressing',x:9,y:12,room:'el Vestidor'}])})},
 {id:'iris-three-ears',scenario:'consulate-v1',client:'Iris',title:'Tres oídos',brief:'En esa casa se dicen cosas muy bonitas en voz alta y otras muy distintas en voz baja. Me interesan las segundas. Tres micros, tres salas.',minReputation:18,pay:760,requiresClean:true,requiresUntouched:true,plan:Object.freeze({kind:'errand',deed:'bug',charges:Object.freeze([{id:'ear-reception',x:9,y:3,room:'Recepción'},{id:'ear-office',x:15,y:2,room:'el Despacho'},{id:'ear-radio',x:10,y:10,room:'Comunicaciones'}])})},
 {id:'rook-pillow',scenario:'hotel-v1',client:'Rook',title:'Dulces sueños',brief:'Un socio duerme muy tranquilo para lo que me debe. Dejadle esto en la almohada. Que lo encuentre al despertarse y se pregunte por dónde habéis entrado.',minReputation:12,pay:620,requiresClean:true,requiresUntouched:true,plan:Object.freeze({kind:'errand',deed:'scare',charges:Object.freeze([{id:'pillow',x:17,y:2,room:'la Suite'}])})},
 {id:'rook-coast-convoy',scenario:'coast-road-v1',client:'Rook',title:'Se ha caído un árbol',brief:'Esta noche pasan tres coches por la costa. No van a pasar. He mandado a un amigo con una motosierra; lo demás es cosa vuestra. Y rápido, que esa gente también tiene brazos.',minReputation:12,pay:335,plan:Object.freeze({kind:'swoop',haul:'convoy',leaves:10,charges:Object.freeze([{id:'load-tail',x:5,y:6,room:'el coche de cola'},{id:'load-truck',x:11,y:7,room:'el camión'},{id:'load-lead',x:18,y:6,room:'el coche de cabeza'}])})},
 {id:'mantis-two-cases',scenario:'docks-v1',client:'Mantis',title:'Ni para unos ni para otros',brief:'Dos familias cierran un trato en el muelle y se fían tan poco como parece. Uno trae el dinero; el otro, el género. Mi cliente quiere que se vayan a casa sin nada y echándose la culpa.',minReputation:22,pay:520,plan:Object.freeze({kind:'swoop',haul:'exchange',leaves:12,charges:Object.freeze([{id:'case-money',x:17,y:3,room:'las Oficinas'},{id:'case-goods',x:9,y:9,room:'el Taller'}])})},
 {id:'cipher-two-photos',scenario:'lab-v1',client:'Cipher',title:'Para que me crean',brief:'Dicen que ese laboratorio fabrica champú. Hacedme dos fotos y no toquéis nada: si desaparece una sola probeta, mañana habrá solo champú.',minReputation:18,pay:720,requiresClean:true,requiresUntouched:true,plan:Object.freeze({kind:'errand',deed:'photo',charges:Object.freeze([{id:'photo-biolab',x:9,y:11,room:'el Biolab'},{id:'photo-clean',x:17,y:2,room:'la Sala limpia'}])})},
 {id:'iris-give-back',scenario:'warehouse-v1',client:'Iris',title:'Un préstamo sin preguntar',brief:'Alguien cogió prestado un sobre del Archivo de un almacén y ya no lo necesita. Dejadlo donde estaba antes de que lo echen de menos. No, no fui yo.',minReputation:12,pay:300,requiresClean:true,requiresUntouched:true,plan:Object.freeze({kind:'errand',deed:'giveback',charges:Object.freeze([{id:'back-office',x:17,y:10,room:'el Archivo'}])})},
 {id:'cipher-good-copy',scenario:'bank-v1',client:'Cipher',title:'Una copia muy buena',brief:'En la Cámara hay un original. Yo tengo una copia que engañaría a su autor. Cambiad una por otra; cuanto más tarden en notarlo, más vale.',minReputation:22,pay:820,requiresClean:true,requiresUntouched:true,plan:Object.freeze({kind:'errand',deed:'swap',charges:Object.freeze([{id:'original',x:16,y:10,room:'la Cámara'}])})},
 // Six more ways to spend a night.
 {id:'mantis-old-brakes',scenario:'garage-v1',client:'Mantis',title:'Los frenos eran viejos',brief:'El objetivo conduce demasiado deprisa por una carretera con demasiadas curvas. Es cuestión de tiempo. Nuestro cliente no dispone de tanto.',minReputation:14,pay:330,requiresClean:true,requiresUntouched:true,plan:Object.freeze({kind:'errand',deed:'accident',charges:Object.freeze([{id:'his-car',x:9,y:8,room:'la plaza 47'}])})},
 {id:'iris-four-numbers',scenario:'villa-v1',client:'Iris',title:'Cuatro números',brief:'La caja del Despacho es de las antiguas, de las que se abren escuchando. Hacen falta cuatro números, buen oído y que nadie entre a por un libro.',minReputation:16,pay:420,requiresClean:true,requiresUntouched:true,plan:Object.freeze({kind:'errand',deed:'safe',charges:Object.freeze([{id:'old-safe',x:17,y:12,steps:4,room:'el Despacho'}])})},
 {id:'iris-party',scenario:'hotel-v1',client:'Iris',title:'Se ruega etiqueta',brief:'Hay una fiesta en la Suite y vuestros nombres están en la lista. En la puerta cachean a todo el mundo, así que id ligeros. De cerca, alguno notará que no sois primos de nadie.',minReputation:20,pay:860,requiresClean:true,requiresUntouched:true,plan:Object.freeze({kind:'errand',deed:'party',unarmed:true,charges:Object.freeze([{id:'necklace',x:17,y:3,room:'la Suite'}])})},
 {id:'cipher-dark-bank',scenario:'bank-v1',client:'Cipher',title:'Doce minutos a oscuras',brief:'Un fallo en la subestación. Muy oportuno, sí. Las cajas se quedan sin cierre y las cámaras sin ojos hasta que alguien encuentre el interruptor bueno.',minReputation:24,pay:960,plan:Object.freeze({kind:'swoop',haul:'blackout',leaves:12,charges:Object.freeze([{id:'box-director',x:16,y:2,room:'Dirección'},{id:'box-archive',x:6,y:10,room:'el Archivo'},{id:'box-vault',x:16,y:9,room:'la Cámara'}])})},
 {id:'rook-not-alone',scenario:'warehouse-expanded-v1',client:'Rook',title:'No sois los únicos',brief:'El mismo soplo se lo han vendido a dos cuadrillas. A mí me ha costado el doble, que conste. Los otros ya tienen a uno dentro. Traed más que él y quedamos en paz.',minReputation:16,pay:400,plan:Object.freeze({kind:'swoop',haul:'rivals',leaves:16,guard:4,need:2,charges:Object.freeze([{id:'loot-yard',x:22,y:11,room:'el Patio'},{id:'loot-archive',x:16,y:9,room:'el Archivo'},{id:'loot-store',x:9,y:6,room:'el Almacén'}])})},
 {id:'cipher-long-walk',scenario:'mall-v1',client:'Cipher',title:'Un paseo muy largo',brief:'Le llaman el Notario y esta noche ha quedado con alguien. No quiero el sobre ni quiero al Notario. Quiero saber con quién.',minReputation:18,pay:800,requiresClean:true,requiresUntouched:true,plan:Object.freeze({kind:'tail',guard:0,name:'El Notario',meets:'un inspector de policía',need:4,stops:Object.freeze([[13,5],[18,7],[23,9],[22,12]].map(Object.freeze))})},
 {id:'rook-night-mail',scenario:'night-train-v1',client:'Rook',title:'El correo de las tres',brief:'El tren para en un apeadero a esperar vía libre. Diez turnos, doce con suerte. Hay dos sacas que no son cartas de amor. Entrad por la cola y no os quedéis a ver el paisaje.',minReputation:18,pay:430,plan:Object.freeze({kind:'swoop',haul:'train',leaves:12,charges:Object.freeze([{id:'sack-freight',x:20,y:5,room:'el Vagón de carga'},{id:'sack-mail',x:31,y:2,room:'el Vagón correo'}])})},
 {id:'mantis-wet-bales',scenario:'smugglers-cove-v1',client:'Mantis',title:'Mercancía húmeda',brief:'Un proveedor ha cambiado de cliente sin avisar. La mercancía está en la arena y los nuevos dueños, al lado. La patrullera tiene un horario y conviene respetarlo.',minReputation:14,pay:340,plan:Object.freeze({kind:'swoop',haul:'cove',leaves:13,charges:Object.freeze([{id:'bales-west',x:10,y:10,room:'el lado de las rocas'},{id:'bales-mid',x:15,y:11,room:'la orilla'},{id:'bales-boat',x:21,y:10,room:'junto a la barca'}])})},
 {id:'iris-over-the-line',scenario:'mountain-pass-v1',client:'Iris',title:'Al otro lado',brief:'Un amigo necesita saber si por el paso viejo todavía se puede cruzar sin enseñar nada a nadie. La única forma de saberlo es cruzarlo. De noche, claro.',minReputation:14,pay:300,plan:Object.freeze({kind:'breakout',trail:true,quiet:7,room:'el Pinar',starts:Object.freeze([Object.freeze([1,2]),Object.freeze([2,3])])})},
 {id:'cipher-the-mole',scenario:'lab-v1',client:'Cipher',title:'Alguien habla de más',brief:'Uno del laboratorio cobra dos sueldos, y ninguno se lo pago yo. Que aparezcan estos recibos en su taquilla. El ordenador del Biolab sabe quién ficha de madrugada.',minReputation:20,pay:780,requiresClean:true,requiresUntouched:true,plan:Object.freeze({kind:'errand',deed:'mole',right:'locker-store',tell:'computer-biolab',hint:'El ordenador del Biolab dice cuál es la suya.',charges:Object.freeze([{id:'locker-room',x:3,y:5,room:'el Vestuario'},{id:'locker-store',x:5,y:9,room:'el Almacén'},{id:'locker-guard',x:18,y:9,room:'Seguridad'}])})},
 // Two nights: the first one loud, with another man's iron; the second one nobody knows about.
 {id:'rook-gift-noise',scenario:'docks-v1',client:'Rook',title:'El regalo · Primera noche',brief:'Mañana quiero que todo el mundo hable de ese muelle. Armad la de San Quintín, con hierro que no sea vuestro. Ya os diré de quién era. No os preocupéis por lo que digan: de momento, no habéis sido vosotros.',minReputation:16,pay:360,tier:'street',requiresNeutralized:5,chain:'gift'},
 {id:'rook-gift-drawer',scenario:'biker-club-v1',client:'Rook',title:'El regalo · Segunda noche',brief:'Las pistolas de anoche ya tienen dueño, solo que él no lo sabe. Dejadlas en su Despacho sin que os vea nadie. Si sale bien, lo del muelle fue cosa suya. Si no, fue vuestra.',minReputation:16,pay:620,tier:'street',crew:'bikers',requiresCompletedJob:'rook-gift-noise',requiresClean:true,requiresUntouched:true,chain:'gift',plan:Object.freeze({kind:'errand',deed:'plant',charges:Object.freeze([{id:'drawer',x:17,y:3,room:'su Despacho'}])})},
 // One big night, and three errands that make it easier. All of them optional.
 {id:'rook-big-night',scenario:'bank-v1',client:'Rook',title:'La noche grande',brief:'Un banco en Perpiñán, una noche y nadie que pregunte. Quiero lo de la Cámara, lo del Archivo y lo que haya en el ordenador de Dirección. Podéis ir hoy, o hacerme antes unos recados y encontrarlo más fácil. Si los recados salen mal, también se notará.',minReputation:22,pay:1050,requiresIntel:true,requiresComputer:Object.freeze({id:'computer-office',label:'Dirección'})},
 {id:'rook-big-card',scenario:'hotel-v1',client:'Rook',title:'La noche grande · La tarjeta',brief:'El interventor del banco duerme en ese hotel y Seguridad le guarda una copia de todo, el muy confiado. Sacad su expediente de la Suite y copiad el ordenador. Si nadie se entera, su tarjeta seguirá valiendo.',minReputation:20,pay:300,requiresClean:true,requiresComputer:Object.freeze({id:'computer-security',label:'Seguridad'}),eases:'rook-big-night',gives:'key'},
 {id:'rook-big-light',scenario:'mall-v1',client:'Rook',title:'La noche grande · La contrata',brief:'La empresa que cambia las bombillas del banco tiene ahí la oficina. Traedme su contrato y dejadlos a oscuras desde Mantenimiento: cuando no sepan arreglar lo suyo, llamarán a uno mío. Trabaja fatal.',minReputation:20,pay:280,requiresBreaker:Object.freeze({id:'breaker-mall',label:'Mantenimiento'}),eases:'rook-big-night',gives:'lamps'},
 {id:'rook-big-brother',scenario:'docks-v1',client:'Rook',title:'La noche grande · El hermano',brief:'Un vigilante del banco tiene un hermano con deudas, y los moteros lo guardan en Capitanía hasta que pague. Traedlo entero. Su hermano sabrá dormirse a tiempo.',minReputation:20,pay:320,tier:'street',crew:'bikers',rescue:Object.freeze({id:'docks-brother',name:'El hermano',x:15.5,y:10.5}),eases:'rook-big-night',gives:'guard'},
 {id:'rook-other-mess',scenario:'biker-den-v1',client:'Rook',title:'La fregona',brief:'Otra cuadrilla estuvo aquí anoche y se dejó media vida por el suelo: casquillos, una cartera, sangre. Me los recomendaron. Limpiad lo suyo y no dejéis nada vuestro.',minReputation:14,pay:480,tier:'street',crew:'bikers',requiresClean:true,requiresUntouched:true,plan:Object.freeze({kind:'errand',deed:'clean',charges:Object.freeze([{id:'mess-hall',x:9,y:6,room:'el Pasillo'},{id:'mess-bar',x:12,y:10,room:'el Bar'},{id:'mess-office',x:18,y:12,room:'el Despacho'}])})},
 {id:'cipher-villa-mark',scenario:'villa-v1',client:'Cipher',title:'El notario de nadie',brief:'Firma por gente que no existe y esta noche se cambia en el Vestidor para no volver. No quiero sus papeles, los he leído. Lo quiero vivo y dormido: mañana hablará con quien debe.',minReputation:26,pay:540,requiresNoDead:true,plan:Object.freeze({kind:'hunt',guard:3,name:'El Notario',room:'el Vestidor',leaves:8})},
 {id:'rook-den-catch',scenario:'biker-den-v1',client:'Rook',title:'El fiador no duerme',brief:'Puse dinero para que uno saliera a la calle y se ha escondido con sus amigos los moteros, en el Almacén. Traedlo andando o arrastrando. Muerto apenas recupero nada.',minReputation:13,pay:480,tier:'street',crew:'bikers',plan:Object.freeze({kind:'hunt',guard:2,name:'El Fugado',room:'el Almacén',leaves:8,bring:true,deadPays:.4})},
 {id:'mantis-mall-catch',scenario:'mall-v1',client:'Mantis',title:'Se busca, con foto',brief:'Hay un cartel con su cara y una cifra debajo. Se esconde en el Almacén de una galería comercial de Buenos Aires. El cartel no dice en qué estado: nuestro cliente lo redactó a propósito.',minReputation:17,pay:900,plan:Object.freeze({kind:'hunt',guard:2,name:'El del Cartel',room:'el Almacén',leaves:8,bring:true,deadPays:1})},
 {id:'cipher-radio-catch',scenario:'radio-station-v1',client:'Cipher',title:'La voz de las tres',brief:'Da por radio nombres de gente que luego desaparece. Alguien quiere preguntarle quién se los pasa, y los muertos contestan mal. Duerme junto a las Antenas. Lo necesito respirando.',minReputation:21,pay:820,plan:Object.freeze({kind:'hunt',guard:2,name:'El Locutor',room:'las Antenas',leaves:8,bring:true,deadPays:.4})},
 {id:'mantis-town-catch',scenario:'desert-town-v1',client:'Mantis',title:'Recompensa en dólares',brief:'El jefe de una milicia del norte de Irak tiene precio desde hace años y una casa con demasiadas ventanas. Pagan al que lo traiga. Una buena foto también es traerlo.',minReputation:25,pay:1300,crew:'warband',plan:Object.freeze({kind:'hunt',guard:0,name:'El Jefe',room:'la Casa del Jefe',leaves:10,bring:true,deadPays:1})},
 {id:'mantis-war-town',scenario:'desert-town-v1',client:'Mantis',title:'Norte de Irak',brief:'Una milicia ha tomado un pueblo del norte de Irak y vive de los peajes. No hay nada que robar ni nadie a quien engañar: id y acabad con todos.',minReputation:16,pay:690,crew:'warband',combat:true},
 {id:'mantis-war-fort',scenario:'mountain-fort-v1',client:'Mantis',title:'El fortín',brief:'Un señor de la guerra controla un paso en las montañas de Afganistán. El convoy sale mañana. El fortín tiene que estar vacío hoy.',minReputation:22,pay:900,crew:'warband',combat:true},
 {id:'mantis-war-mine',scenario:'sahel-mine-v1',client:'Mantis',title:'A tres días de todo',brief:'Una banda armada se ha quedado con una mina en mitad del Sahel. Nadie va a ir a ayudaros. Tampoco a ellos. No dejéis a ninguno en pie.',minReputation:30,pay:1150,crew:'warband',combat:true},
 {id:'rook-on-time',scenario:'warehouse-expanded-v1',client:'Rook',title:'A la hora en punto',brief:'Los Puntuales han dejado una nota en mi puerta: que tienen la libreta con todo lo que os han quitado y que vayáis a buscarla, si sabéis leer un reloj. No es un descuido, es una cita. Traedme la libreta y que se les quiten las ganas.',minReputation:45,pay:1300,showdown:true,retryable:true},
 ...FERRAN_JOBS,
 ...HELIX_FOLLOWUPS
].map(Object.freeze));
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const jobFor=id=>SIDE_JOBS.find(j=>j.id===id);
// Only settled patron work is evidence. Existing global reputation never
// fabricates past encounters with an individual client.
export const CLIENT_HISTORY_LIMIT=8;
const clientNames=[...new Set(SIDE_JOBS.map(j=>j.client))];
function normalizeClients(raw,settled){
 const clients={};
 for(const client of clientNames){
  const source=raw?.[client];
  if(!source||typeof source!=='object')continue;
  const attempts=count(source.attempts),completed=Math.min(attempts,count(source.completed));
  if(!attempts)continue;
  let previous=count(settled)+1;
  const recent=[];
  for(const entry of (Array.isArray(source.recent)?source.recent.slice(0,CLIENT_HISTORY_LIMIT):[])){
   const job=jobFor(entry?.id);
   if(!job||job.client!==client||!Number.isSafeInteger(entry.run)||entry.run<1||
      entry.run>settled||entry.run>=previous||typeof entry.success!=='boolean'||
      !Number.isSafeInteger(entry.paid)||entry.paid<0||(!entry.success&&entry.paid!==0))continue;
   previous=entry.run;
   recent.push({id:job.id,run:entry.run,success:entry.success,paid:entry.paid});
  }
  clients[client]={attempts,completed,recent:recent.slice(0,attempts)};
 }
 return clients;
}
export function clientHistory(record,client){
 if(!clientNames.includes(client))return null;
 const row=normalizeClients(record?.mercenary?.clients,record?.settled)[client];
 return row?{...row,failed:row.attempts-row.completed}:null;
}
function recordClient(state,job,run,success,fee){
 const row=state.clients?.[job.client]??{attempts:0,completed:0,recent:[]};
 if(row.attempts===Number.MAX_SAFE_INTEGER)return null;
 return {...state.clients,[job.client]:{attempts:row.attempts+1,completed:row.completed+(success?1:0),
  recent:[{id:job.id,run,success,paid:success?fee:0},...row.recent].slice(0,CLIENT_HISTORY_LIMIT)}};
}
// Unlike the bounded client conversation history, closure is permanent per
// catalog ID. Import only evidenced legacy attempts, never infer from totals.
function normalizeClosed(raw,clients,settled){
 const closed={};
 const add=entry=>{
  const job=jobFor(entry?.id);
  if(!job||job.odd||!Number.isSafeInteger(entry.run)||entry.run<1||entry.run>settled||
     typeof entry.success!=='boolean'||!Number.isSafeInteger(entry.paid)||entry.paid<0||
     (!entry.success&&entry.paid!==0))return;
  if(!closed[job.id]||closed[job.id].run<entry.run)
   closed[job.id]={id:job.id,run:entry.run,success:entry.success,paid:entry.paid,...(job.id==='iris-consulate'&&entry.success&&entry.intelSecured===true?{intelSecured:true}:{})};
 };
 for(const job of SIDE_JOBS){
  if(raw&&Object.hasOwn(raw,job.id)&&raw[job.id]?.id===job.id)add(raw[job.id]);
 }
 for(const row of Object.values(clients))for(const entry of row.recent)add(entry);
 return closed;
}
// Read-only historical projection. The recorded fee is gross, before any
// advance/debt deduction; do not present it as a new wallet credit.
export function closedSideJobFiles(record){
 const state=normalizeMercenary(record?.mercenary,record?.issued,record?.settled);
 return Object.values(state.closed??{}).sort((a,b)=>b.run-a.run||a.id.localeCompare(b.id)).map(entry=>{
  const job=jobFor(entry.id);
  return {...entry,client:job.client,title:job.title,scenario:job.scenario};
 });
}
export function sideJobClosure(record,id){
 const row=normalizeMercenary(record?.mercenary,record?.issued,record?.settled).closed?.[id];return row&&!row.success&&jobFor(id)?.retryable?null:row??null;
}
// A commitment is distinct from a settled job: a rejected rival was never
// attempted, and must not affect success, reputation or payment statistics.
const conflictGroups=[...new Set(SIDE_JOBS.map(j=>j.conflictGroup).filter(Boolean))];
function normalizeCommitments(raw,issued){
 const commitments={};
 for(const group of conflictGroups){
  const row=raw?.[group],job=jobFor(row?.id);
  if(job?.conflictGroup===group&&Number.isSafeInteger(row.run)&&row.run>0&&row.run<=issued)
   commitments[group]={id:job.id,run:row.run};
 }
 return commitments;
}
export function sideJobConflict(record,id){
 const job=jobFor(id);
 if(!job?.conflictGroup)return null;
 const rival=SIDE_JOBS.find(j=>j.conflictGroup===job.conflictGroup&&j.id!==id);
 const chosen=normalizeCommitments(record?.mercenary?.commitments,record?.issued)[job.conflictGroup];
 return {rival:{id:rival.id,client:rival.client,title:rival.title,pay:rival.pay},chosen:chosen?.id??null,run:chosen?.run??null};
}
export function sideJobConflictWarning(id){
 const conflict=sideJobConflict(null,id);
 return conflict?'Exclusividad: al desplegar, renuncias permanentemente a '+conflict.rival.client+' · '+conflict.rival.title+' ('+conflict.rival.pay+' €), incluso si fallas. Si entregas las pruebas, el cliente rival podría retirar sus concesiones cuando se entere.':null;
}
// The rival learns of the successful handoff only after two subsequent
// distinct contracts have settled. Free operations and run-number gaps
// cannot accelerate this authored consequence; no extra mutable ledger.
export function patronFallouts(record){
 const state=normalizeMercenary(record?.mercenary,record?.issued,record?.settled),result=[];
 for(const [group,choice] of Object.entries(state.commitments??{})){
  const delivered=state.closed?.[choice.id];
  if(!delivered?.success||delivered.run!==choice.run)continue;
  const chosen=jobFor(choice.id),rival=SIDE_JOBS.find(j=>j.conflictGroup===group&&j.id!==choice.id);
  if(!rival)continue;
  const later=[...new Set(Object.values(state.closed??{}).filter(row=>row.run>choice.run).map(row=>row.run))].sort((a,b)=>a-b);
  const triggered=later.length>=2;
  const message=group==='disputed-file'?(rival.client==='Mantis'?'He sabido quién recibió el expediente del banco. Los anticipos y las contraofertas se acabaron. Si volvemos a trabajar, será pago contra entrega.':'Me han confirmado que entregasteis el expediente a Mantis. No habrá anticipos ni negociaciones. Si queréis otro contrato, será bajo condiciones estrictas.'):
   rival.client==='Rook'?'He sabido dónde acabó el manifiesto. A partir de ahora os pago cuando vea los papeles. Se acabaron los favores.':'La copia del muelle ha desaparecido en manos de Rook. Si volvemos a trabajar, será sin anticipos ni negociación.';
  result.push({group,client:rival.client,chosen:chosen.id,triggered,triggerRun:triggered?later[1]:null,message:triggered?message:null});
 }
 return result;
}
export function disputedPatronFallout(record){
 const fallout=patronFallouts(record).find(row=>row.group==='disputed-file');
 if(!fallout)return null;
 const {group,...legacy}=fallout;return legacy;
}
export function patronFalloutFor(record,client){return patronFallouts(record).find(row=>row.triggered&&row.client===client)??null;}
const activeCosts=(active,job)=>{const costs=normalizeExpenses(active.costs,Number.isSafeInteger(active.fee)&&active.fee>0?active.fee:job.pay);return costs?{costs}:{};};
// The Black Ledger handoff leaves a lasting patron relationship in the wallet.
// The recipient trusts the crew; the rival learns of it only after two later
// settled contracts, mirroring the disputed-file fallout. Evidence-only.
export const CAMPAIGN_CLIENTS=Object.freeze({cipher:'Cipher',iris:'Iris'});
function normalizeCampaignTrust(raw,settled){
 const recipient=raw?.recipient,run=raw?.run;
 if(!Object.hasOwn(CAMPAIGN_CLIENTS,recipient)||!Number.isSafeInteger(run)||run<1||run>settled)return null;
 return {recipient,run};
}
export function campaignTrust(record){return normalizeCampaignTrust(record?.mercenary?.campaignTrust,record?.settled);}
export function campaignRelationship(record,client){
 const trust=campaignTrust(record);
 if(!trust||!['Cipher','Iris'].includes(client))return null;
 if(client===CAMPAIGN_CLIENTS[trust.recipient])return {status:'trusted',concessions:true,message:'Las pruebas que entregaste cerraron el expediente. Cuenta conmigo para lo que venga: anticipos y tarifas negociadas.'};
 const later=[...new Set(Object.values(record?.mercenary?.closed??{}).filter(row=>Number.isSafeInteger(row.run)&&row.run>trust.run).map(row=>row.run))];
 if(later.length<2)return {status:'pending',concessions:true,message:null};
 return {status:'estranged',concessions:false,message:'Me he enterado de a quién entregaste las pruebas de Black Ledger. No hubo confianza para mí. Se acabaron los anticipos y las negociaciones.'};
}
export function campaignFallout(record){
 const trust=campaignTrust(record);
 if(!trust)return null;
 const rival=trust.recipient==='cipher'?'Iris':'Cipher',rel=campaignRelationship(record,rival);
 return rel?.status==='estranged'?{client:rival,chosen:trust.recipient,triggered:true,message:rel.message}:{client:rival,chosen:trust.recipient,triggered:false,message:null};
}
export function grantCampaignTrust(record,recipient,run){
 const state=normalizeMercenary(record?.mercenary,record?.issued,record?.settled);
 if(state.campaignTrust||!Object.hasOwn(CAMPAIGN_CLIENTS,recipient)||!Number.isSafeInteger(run)||run<1||run>(record?.settled??0))return {ok:false,state};
 return {ok:true,state:{...state,campaignTrust:{recipient,run}}};
}
// The drawer does not wait for ever: after this many nights the noise is theirs.
export const GIFT_WAITS=4;
const validGift=(gift,settled)=>Number.isSafeInteger(gift?.run)&&gift.run>0&&gift.run<=settled&&typeof gift.city==='string'&&gift.city.length<40;
// The police have their man: that town stops looking for anybody else.
const giftTaken=(heat,gift)=>{if(!gift)return heat;const {[gift.city]:_,...rest}=heat;return rest;};
export function normalizeMercenary(raw,issued,settled){
 const reputation=Math.min(100,count(raw?.reputation));
 const trust=normalizeCampaignTrust(raw?.campaignTrust,settled);
 const active=raw?.active,job=jobFor(active?.id);
 const clients=normalizeClients(raw?.clients,settled),story=normalizeMercenaryStory(raw?.story,settled),closed=normalizeClosed(raw?.closed,clients,settled);
 const commitments=normalizeCommitments(raw?.commitments,issued);
 const conduct=normalizeConduct(raw?.conduct),touch=normalizeTouch(raw?.touch);
 const heat=normalizeHeat(raw?.heat),trail=normalizeTrail(raw?.trail,settled),lookups=normalizeLookups(raw?.lookups,settled),traced=normalizeTraced(raw?.traced),checked=normalizeChecked(raw?.checked),homeward=normalizeHomeward(raw?.homeward,issued,settled),encore=normalizeEncore(raw?.encore,settled),named=normalizeNamed(raw?.named),framed=normalizeFramed(raw?.framed),blamed=normalizeBlamed(raw?.blamed),scene=normalizeScene(raw?.scene,issued,settled),spared=normalizeSpared(raw?.spared,settled),faces=normalizeFaces(raw?.faces,settled),hunt=normalizeHunt(raw?.hunt,settled);
 return {reputation,...(spared?{spared}:{}),...(Object.keys(faces).length?{faces}:{}),...(hunt?{hunt}:{}),...(trust?{campaignTrust:trust}:{}),...(Object.keys(heat).length?{heat}:{}),...(trail.length?{trail}:{}),...(raw?.raided===settled&&settled>0?{raided:settled}:{}),...(raw?.tip===settled&&settled>0?{tip:settled}:{}),...(raw?.road===settled&&settled>0?{road:settled}:{}),...(lookups?{lookups}:{}),...(checked.length?{checked}:{}),...(traced.length?{traced}:{}),...(homeward?{homeward}:{}),...(named.length?{named}:{}),...(framed.length?{framed}:{}),...(Object.keys(blamed).length?{blamed}:{}),...(scene?{scene}:{}),...(encore?{encore}:{}),...(validGift(raw?.gift,settled)?{gift:{run:raw.gift.run,city:raw.gift.city}}:{}),...(conduct.length?{conduct}:{}),...(touch.length?{touch}:{}),...(Object.keys(commitments).length?{commitments}:{}),...(story.helix?{story}:{}),...(Object.keys(clients).length?{clients}:{}),...(Object.keys(closed).length?{closed}:{}), ...(job&&active.run===issued&&issued>settled?{active:{id:job.id,run:issued,...(Number.isSafeInteger(active.fee)&&active.fee>0?{fee:active.fee}:{}),...(['negotiated','travel'].includes(active.terms)?{terms:active.terms}:{}),...activeCosts(active,job)}}:{})};
}
// Away from home, only the work of that town, and nobody pays for a trip.
export const jobIsHere=(record,job)=>!record?.away||jobRoute(job)?.city===record.away.city;
// What is on offer already carries the price the company can ask for.
export function sideJobOffers(record){const state=normalizeMercenary(record?.mercenary,record?.issued,record?.settled);return [...allOffers(record),...oddJobs(record)].filter(j=>jobIsHere(record,j)).map(j=>withRush(record,priced(state,j)));}
// Work that can be lost without cutting a story short.
export function rushable(record){
 const funded=record?.mercenaryFinance?.advance?.id;
 return sideJobOffers(record).filter(j=>!j.odd&&!j.branch&&!j.encore&&!j.storyCase&&!j.showdown&&!j.conflictGroup&&!j.message&&j.client!==FERRAN&&j.id!==funded&&!opensMore(j)&&!ofBigNight(j)&&(record?.mercenary?.reputation??0)>=j.minReputation);
}
// One at a time, and another one after every operation. An advance keeps its own.
const ODD=SIDE_JOBS.filter(j=>j.odd);
// Each time an errand comes round it is another story.
export const asTold=(job,settled)=>told(job,settled,ODD.length);
export function oddJobs(record){
 const turn=Number.isSafeInteger(record?.settled)&&record.settled>0?record.settled:0;return [asTold(ODD[turn%ODD.length],turn)];
}
function allOffers(record){
 const state=normalizeMercenary(record?.mercenary,record?.issued,record?.settled);
 const brute=isBrute(state.conduct),ghosts=!brute&&isGhostly(state),funded=record?.mercenaryFinance?.advance?.id;
 const remaining=SIDE_JOBS.filter(j=>!j.odd&&(j.id===funded||!wasTaken(record,j.id))&&(j.encore?state.encore?.kind===j.encore&&state.encore.client===j.client||j.id===funded:true)&&(!!j.encore||brute||!(j.brute||j.gentle)||j.id===funded)&&(ghosts||!j.message||j.id===funded)&&(!state.closed?.[j.id]||j.retryable&&!state.closed[j.id].success)&&!(j.conflictGroup&&state.commitments?.[j.conflictGroup])&&!(j.eases&&state.closed?.[j.eases])&&helixFollowupAvailable(state.story,j)&&ferranOffered(j,record)&&(!j.showdown||j.id===funded||duelReady(record))&&(!j.requiresCompletedJob||state.closed?.[j.requiresCompletedJob]?.success===true)&&(!j.requiresPredecessorIntel||state.closed?.[j.requiresCompletedJob]?.intelSecured===true));
 // Typecast: a brute is called for rough work. Now and then, or when there is
 // none left, one ordinary contract turns up as a chance to be seen otherwise.
 if(brute){
  const affordable=j=>state.reputation>=j.minReputation,rough=remaining.filter(j=>!j.encore&&(j.brute||j.combat||j.plan)&&affordable(j));
  const calm=remaining.filter(j=>!j.encore&&!j.brute&&!j.combat&&!j.plan&&!j.branch&&!j.conflictGroup).sort((a,b)=>Number(!!b.gentle&&affordable(b))-Number(!!a.gentle&&affordable(a))||a.minReputation-b.minReputation)[0];
  const chance=calm&&(redemptionDue(record.settled)||!rough.length)?calm.id:null;
  const typecast=remaining.filter(j=>rough.includes(j)||j.storyCase&&affordable(j)||j.showdown||j.branch||!!j.encore||j.id===chance||j.id===funded);
  if(typecast.length)return typecast;
 }
 // He rings once there is a name to ring, and takes nobody else's place.
 const his=remaining.filter(j=>j.client===FERRAN&&state.reputation>=j.minReputation),others=remaining.filter(j=>j.client!==FERRAN);
 const available=others.filter(j=>state.reputation>=j.minReputation);
 if(available.length||!others.length)return [...available,...his];
 // No grinding the same job to unlock the next one: when all currently
 // eligible work has been closed, offer only the lowest remaining tier.
 const nextTier=Math.min(...others.map(j=>j.minReputation));
 return [...others.filter(j=>j.minReputation===nextTier),...his];
}
// The three contracts pinned up in the hideout. Continuations and a brute's way
// back always show; then work that opens further work. The last place rotates
// after every operation, so standalone jobs are not buried by the catalogue.
const opensMore=job=>SIDE_JOBS.some(j=>j.requiresCompletedJob===job.id);
const ofBigNight=job=>!!job.eases||SIDE_JOBS.some(j=>j.eases===job.id);
// What a night is about. Going in, taking a folder and leaving is the plainest.
export function jobKind(job){
 if(job.combat)return 'clean-up';if(job.siege)return 'hold';if(job.rescue)return 'rescue';if(job.plan)return job.plan.deed??job.plan.haul??(job.plan.trail?'crossing':job.plan.kind)??'plan';
 if(job.requiresNeutralized||job.requiresDead||job.brute)return 'rough';if(job.requiresBreaker)return 'dark';if(job.requiresComputer)return 'data';return 'plain';
}
// The last thing this crew did: nobody wants the same night twice running.
export function lastKind(record){
 const last=Object.values(record?.mercenary?.closed??{}).reduce((best,row)=>!best||row.run>best.run?row:best,null),job=last&&SIDE_JOBS.find(j=>j.id===last.id);return job?jobKind(job):null;
}
// The next in line that is unlike what is already on view; failing that, the next.
const unlike=(list,kinds)=>list.find(j=>!kinds.has(jobKind(j)))??list[0];
export function featuredSideJobs(record){
 const brute=isBrute(record?.mercenary?.conduct),rank=j=>j.branch||j.encore||j.storyCase?3:j.message?2:brute&&!j.brute&&!j.combat&&!j.plan?2:opensMore(j)?1:0;
 const sorted=sideJobOffers(record).filter(j=>!j.odd&&j.client!==FERRAN).sort((a,b)=>rank(b)-rank(a)||b.minReputation-a.minReputation);
 const must=sorted.filter(j=>rank(j)>1).slice(0,3),kinds=new Set([lastKind(record),...[recommendedSideJob(record),...must].filter(Boolean).map(jobKind)]),chosen=[...must];
 const take=list=>{const job=unlike(list.filter(j=>!chosen.includes(j)),kinds);if(job){chosen.push(job);kinds.add(jobKind(job));}};
 while(chosen.length<2&&chosen.length<sorted.length)take(sorted);
 if(chosen.length<3){
  const others=sorted.filter(j=>!rank(j)&&!chosen.includes(j)),settled=Number.isSafeInteger(record?.settled)&&record.settled>0?record.settled:0,at=others.length?settled%others.length:0;
  take(others.length?[...others.slice(at),...others.slice(0,at)]:sorted);
 }
 return chosen;
}
// Prefer the earliest available tier, leaving exclusive choices until needed.
// A new crew that comes home hurt hears of something small first.
export const HURT=45;
export function crewIsHurt(record){
 const state=record?.mercenary,wounds=record?.mercenaryWounds;
 return (state?.reputation??0)<15&&!record?.mercenaryFinance?.advance&&!state?.active&&['Vega','Echo'].some(id=>wounds?.[id]>=HURT);
}
export function recommendedSideJob(record){
 const small=crewIsHurt(record)?-1:1,last=lastKind(record);
 const line=[...sideJobOffers(record)].sort((a,b)=>small*(Number(!!a.odd)-Number(!!b.odd))||Number(!!a.conflictGroup)-Number(!!b.conflictGroup)||Number(jobKind(a)===last)-Number(jobKind(b)===last)||a.minReputation-b.minReputation);
 // Only one plain errand is on view, so they take turns at being the one.
 const top=line[0],plain=line.filter(j=>!j.odd&&!j.conflictGroup&&jobKind(j)==='plain'),turn=record?.settled>0?record.settled:0;
 return top&&small>0&&turn&&jobKind(top)==='plain'&&!top.odd&&plain.length?plain[turn%plain.length]:top??null;
}
// An unknown crew hears of few jobs; a good name brings more at the same time.
// Presentation only: sideJobOffers still decides what may be accepted. The rest
// of the catalogue takes turns after every operation.
export const deskSize=reputation=>3+Math.floor(Math.max(0,Math.min(100,reputation||0))/15);
export function deskJobs(record){
 const all=sideJobOffers(record),room=deskSize(record?.mercenary?.reputation),funded=record?.mercenaryFinance?.advance?.id,active=record?.mercenary?.active?.id;
 const chosen=new Set([...featuredSideJobs(record),recommendedSideJob(record),...all.filter(j=>j.branch||j.showdown||Number.isFinite(j.rush)||j.id===funded||j.id===active)].filter(Boolean).map(j=>j.id));
 const rivals=all.filter(j=>j.conflictGroup),pool=all.filter(j=>!j.conflictGroup&&!j.odd&&j.client!==FERRAN);
 // The first seat goes round: a whole kind never hides behind another.
 const turn=Number.isSafeInteger(record?.settled)&&record.settled>0?record.settled:0,line=pool.map((_,i)=>pool[(turn+i)%pool.length]),plainSeen=all.some(j=>chosen.has(j.id)&&!j.odd&&jobKind(j)==='plain');
 const seat=line.find(j=>!chosen.has(j.id)&&(jobKind(j)!=='plain'||!plainSeen));if(seat&&chosen.size<room)chosen.add(seat.id);
 // Two patrons after the same file are always read side by side.
 for(const group of new Set(rivals.map(j=>j.conflictGroup))){const pair=rivals.filter(j=>j.conflictGroup===group);if(pair.some(j=>chosen.has(j.id))||chosen.size+pair.length<=room)for(const j of pair)chosen.add(j.id);}
 // The list that turns is the whole one, so nobody is skipped for ever.
 // One plain errand on view at most, and one of each kind before a second.
 const kinds=new Set(all.filter(j=>chosen.has(j.id)&&!j.odd).map(jobKind)),last=lastKind(record);
 for(const [seats,fits] of [[room,j=>!kinds.has(jobKind(j))&&jobKind(j)!==last],[room,j=>jobKind(j)!=='plain'||!kinds.has('plain')],[Math.min(3,room),()=>true]])
  for(const j of line)if(chosen.size<seats&&!chosen.has(j.id)&&fits(j)){chosen.add(j.id);kinds.add(jobKind(j));}
 // He never waits his turn, nor takes anybody's.
 return all.filter(j=>chosen.has(j.id)||j.odd||j.client===FERRAN);
}
// The one-shot catalog must permit concessions through distinct completed
// jobs, without requiring repeated payments or an unrelated reputation grind.
export function clientConcessionStatus(record,client){
 const history=clientHistory(record,client),last=closedSideJobFiles(record).find(file=>file.client===client);
 const completed=history?.completed??0,failed=history?.failed??0;
 if(!clientAllowsConcessions(record,client))return {advance:false,negotiated:false,reason:'narrative'};
 const fallout=patronFalloutFor(record,client);
 if(fallout)return {advance:false,negotiated:false,reason:'conflict'};
 const campaign=campaignRelationship(record,client);
 if(campaign?.concessions===false)return {advance:false,negotiated:false,reason:'campaign-estranged'};
 if(last?.success===false||failed>completed)return {advance:false,negotiated:false,reason:'trust'};
 if(campaign?.status==='trusted')return {advance:true,negotiated:true,reason:'campaign'};
 return {advance:completed>=1,negotiated:completed>=2,reason:completed>=2?'earned':completed===1?'one-success':'new-client'};
}
// A deterministic counteroffer, not a random reroll. The actual history
// with this client matters independently of the company's global reputation.
export function sideJobQuote(record,id,terms='standard'){
 const job=sideJobOffers(record).find(j=>j.id===id);
 if(!job)return null;
 if(terms==='standard')return {fee:job.pay,terms};
 // Once trusted, the client may pay for the trip instead of a better fee.
 if(terms==='travel')return !record.away&&clientConcessionStatus(record,job.client).advance&&jobRoute(job)?{fee:job.pay,terms}:null;
 if(terms!=='negotiated'||!clientConcessionStatus(record,job.client).negotiated)return null;
 return {fee:Math.floor(job.pay*1.2),terms};
}
export function bindSideJob(record,request,run,guns=[]){
 const state=normalizeMercenary(record.mercenary,record.issued,record.settled);
 const {active:previous,homeward,...history}=state;
 if(homeward)return {ok:false};
 if(request===undefined)return record.away?{ok:false}:{ok:true,state:history};
 if(sideJobClosure(record,request?.id)||previous?.id===request?.id)return {ok:false};
 const job=sideJobOffers(record).find(j=>j.id===request?.id&&j.scenario===request?.scenario);
 const quote=job?sideJobQuote(record,job.id,request.terms??'standard'):null;
 const away=record.away?.city??null;
 const stop=quote&&!away?borderStop(job,guns,run,{fee:quote.fee,wit:request.border?.wit,craft:request.craft,heat:heatIn(state,job),cover:papersWorn(record),masks:masksWorn(record),gloves:glovesOdd(record,jobSite(job)?.city)}):null;
 const costs=quote?normalizeExpenses({...jobExpenses(job,guns,{...quote,away,wallet:record}),stop:stopCost(stop,request.border?.choice)},quote.fee):null;
 return quote?{ok:true,burn:!away&&jobRoute(job)?.watch>0?crossingBurn(stop,!!stop&&request.border?.choice==='talk'&&!stop.talked):0,state:{...history,...(job.conflictGroup?{commitments:{...history.commitments,[job.conflictGroup]:{id:job.id,run}}}:{}),active:{id:job.id,run,fee:quote.fee,...(quote.terms!=='standard'?{terms:quote.terms}:{}),...(costs?{costs}:{})}}}:{ok:false};
}
export function settleSideJob(record,run,report,context){
 const state=normalizeMercenary(record.mercenary,record.issued,record.settled);
 if(!state.active){
  // Free operations and the campaign are talked about just the same. A night
  // with a known site heats its city and leaves a trail like paid work; without
  // a site (legacy recovery, bare tests) the heat only cools, as before.
  const site=typeof context?.scenario==='string'?{scenario:context.scenario}:null;
  const {conduct:before,heat:warm,scene:_old,...kept}=state,touch=recordTouch(state.touch,report),calm=touch.length?{...kept,touch}:kept,conduct=recordConduct(before,report);
  if(!site){
   const heat=settleHeat(warm),rest=Object.keys(heat).length?{...calm,heat}:calm;
   return {ok:true,state:conduct.length?{...rest,conduct}:rest,payment:null,...(conduct.length||before||touch.length||state.touch?{talked:true}:{})};
  }
  const trail=trailFor(state.trail,site,report,run),heat=settleHeat(warm,site,report,{trail,run}),rest=Object.keys(heat).length?{...calm,heat}:calm,withTrail=trail.length?{...rest,trail}:rest;
  return {ok:true,state:conduct.length?{...withTrail,conduct}:withTrail,payment:null,...(conduct.length||before||touch.length||state.touch||trail.length?{talked:true}:{})};
 }
 const job=asTold(jobFor(state.active.id),record.settled);
 if(state.active.run!==run||context?.id!==job.id||context?.scenario!==job.scenario||
    report.funding!=='salvage'||typeof report.success!=='boolean')return {ok:false};
 if(!helixFollowupAvailable(state.story,job))return {ok:false};
 const contractSuccess=contractFulfilled(job,report);
 const reputation=Math.max(0,Math.min(100,state.reputation+(job.odd?contractSuccess?0:-1:contractSuccess?3:-2)));
 const asked=(job.message||job.requiresDead)&&contractSuccess; // noise the client ordered is not a habit
 const first=job.chain==='gift'&&!job.plan&&contractSuccess,second=job.chain==='gift'&&!!job.plan;
 // Noise made in another man's name waits: if the second night goes well it was
 // never theirs, and if it does not, it counts in full.
 const owed=state.gift,lost=owed&&(second?!contractSuccess:run-owed.run>=GIFT_WAITS),before=lost?recordConduct(state.conduct,{success:true,shots:99}):state.conduct;
 const gift=first?{run,city:jobSite(job)?.city??'Barcelona'}:owed&&!second&&!lost?owed:null;
 const conduct=first||job.odd||asked||lost&&second?before??[]:recordConduct(before,report);
 const agreed=state.active.fee??job.pay,fee=planFee(job.plan,report,agreed);
 const touch=job.odd||asked?state.touch??[]:recordTouch(state.touch,report),finish=contractSuccess?finishItem(job,report,fee):null,papers=contractSuccess?extraPapersItem(job,report,fee):null;
 const clients=recordClient(state,job,run,contractSuccess,fee);
 if(!clients)return {ok:false};
 const items=contractSuccess?[{label:'Contrato · '+job.title+(foreignMoney(job)?' · '+inTheirMoney(job,fee):'')+(fee<agreed?' · Llegó muerto':''),credits:fee},...(finish?[finish]:[]),...(papers?[papers]:[]),...expenseItems(job,state.active.costs,changerName(job,record,true))]:[];
 const balance=items.reduce((n,i)=>n+i.credits,0);if(fee<agreed&&balance<0)items.push({label:'El cliente cubre el resto',credits:-balance});
 const story=discoverMercenaryStory(state,job,run,{...report,success:contractSuccess});
 const closed=job.odd?{...state.closed}:{...state.closed,[job.id]:{id:job.id,run,success:contractSuccess,paid:contractSuccess?fee:0,...(job.id==='iris-consulate'&&contractSuccess&&report.intelSecured===true?{intelSecured:true}:{})}};
 const trail=trailFor(state.trail,job,report,run),heat=ferranHeat(giftTaken(settleHeat(state.heat,job,report,{trail,run}),second&&contractSuccess?owed:null),{job,record,run,success:contractSuccess}),encore=encoreAfter({brute:isBrute(state.conduct),ghosts:isGhostly(state),asked,job,report,success:contractSuccess,run})??(job.encore?null:state.encore);
 const faces=rememberFaces(state.faces,report,run),spared=rememberSpared(state.spared,report,run),hunt=normalizeHunt(huntAfter(state.hunt,{job,report,run,heat,faces,reputation,city:jobSite(job)?.city}),run);
 return {ok:true,state:{reputation,...(spared?{spared}:{}),...(Object.keys(faces).length?{faces}:{}),...(hunt?{hunt}:{}),...(Object.keys(heat).length?{heat}:{}),...(trail.length?{trail}:{}),...(state.traced?{traced:state.traced}:{}),...(state.checked?{checked:state.checked}:{}),...(state.named?{named:state.named}:{}),...(state.framed?{framed:state.framed}:{}),...(state.blamed?{blamed:state.blamed}:{}),...(encore?{encore}:{}),...(gift?{gift}:{}),...(conduct.length?{conduct}:{}),...(touch.length?{touch}:{}),clients,closed,...(state.commitments?{commitments:state.commitments}:{}),...(story.helix?{story}:{})},contractSuccess,payment:{items,total:items.reduce((sum,item)=>sum+item.credits,0)}};
}
