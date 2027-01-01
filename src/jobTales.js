// The same small errand told differently every time it comes round. Only the
// story changes: what has to be done is always the papers, and whoever keeps
// them is always three people who should be somewhere else.
const T=(title,brief)=>Object.freeze({title,brief});
export const JOB_TALES=Object.freeze({
 'odd-papers':[
  T('Los papeles de mi primo','Unos chavales se han quedado una carpeta de mi primo. Son tres y no saben ni atarse los zapatos. Traédmela.'),
  T('Herencia en disputa','Una familia se pelea por un testamento y lo tienen los sobrinos, en un almacén. Los sobrinos no leen. Traedlo antes de que aprendan.'),
  T('El gestor se ha ido','Un gestor desaparece y deja media ciudad sin declaraciones. Tres listos guardan los archivadores y cobran por mirar. Yo no pago por mirar.'),
  T('Carné de conducir','Alguien aprobó un examen al que no fue. La prueba está en una carpeta y la carpeta la tienen tres críos. No preguntéis quién era.')],
 'odd-docks':[
  T('Género mojado','Se me ha quedado un albarán en el muelle y hay unos listos cobrando por entrar. No da para más de lo que pago.'),
  T('Pescado de anteayer','Cuarenta cajas de merluza y un papel que dice de qué barco salieron. Interesa el papel. La merluza ya no le interesa a nadie.'),
  T('Contenedor equivocado','Abrieron el contenedor que no era y ahora presumen. Dentro iba un manifiesto. Lo demás eran flotadores, os lo juro.'),
  T('Turno de noche','El vigilante de siempre está de baja y han puesto a tres primos suyos. Es la mejor noche del año para recoger un papel.')],
 'odd-locker':[
  T('Trastero ajeno','Un trastero, una carpeta y tres críos bebiendo cerveza. Lo que llevéis en los bolsillos al salir no lo he visto.'),
  T('Divorcio civilizado','Ella se quedó el piso y él se llevó las escrituras a un almacén. Ella paga. Él tiene tres amigos. Civilizado no va a ser.'),
  T('Colección completa','Un señor muy serio ha perdido un álbum de cromos. Va dentro de una carpeta. Ha llorado por teléfono. Haced el favor.'),
  T('Local de ensayo','Una banda ensaya en mi almacén sin pagar. Son tres y solo saben una canción. Traedme el contrato y dejo de oírla.')],
 'odd-stall':[
  T('Favor a un amigo','Le deben dinero a un amigo y los recibos están en el muelle. Poca cosa. Poco dinero también.'),
  T('Feria suspendida','Han cerrado la feria y el de los autos de choque quiere su licencia. La guardan en el muelle tres que no pagaron ni un viaje.'),
  T('Rifa amañada','Tocó un jamón que no existía. El talonario está en Capitanía y hay cien vecinos preguntando. Lo quiero antes que ellos.'),
  T('Bicicletas','Robaron treinta bicicletas y apuntaron cada una en un cuaderno. Quien apunta, pierde. Id a por el cuaderno.')],
 'odd-bar':[
  T('Bar cerrado','Tres que no son de la banda se han colado en un club vacío y se han hecho fuertes en la nevera. En el despacho hay unos papeles míos.'),
  T('Barra libre','El dueño del club está de boda y ha dejado al cuñado. El cuñado ha llamado a dos amigos. Entrad al despacho y salid sin brindar.'),
  T('La máquina de tabaco','La recaudación de una máquina se apunta en una libreta. La libreta está en el despacho y los que la vigilan van por la tercera ronda.'),
  T('Karaoke','Noche de karaoke en un club sin licencia. Tres cantantes, ningún público. La licencia falsa está en el despacho y lleva mi sello.')],
 'odd-van':[
  T('La furgoneta del pan','Se llevaron una furgoneta de reparto con las facturas dentro. La furgoneta que se la queden. El panadero quiere las facturas.'),
  T('Mudanza rápida','Una mudanza salió un martes y no llegó nunca. En el almacén están el sofá, el piano y una carpeta. Con la carpeta me basta.'),
  T('Uniforme del colegio','Doscientos uniformes, un albarán y un director al borde del llanto. Traed el albarán. Que los críos vayan en chándal.'),
  T('Televisores','Vendieron televisores que eran solo la caja. La lista de compradores está en el Archivo. Me interesa saber quién se lo creyó.')],
 'odd-lockin':[
  T('Cerraron con vosotros dentro','Os mandé a mirar el muelle y han echado la llave con vosotros en el Taller. No hay que traer nada. Con que volváis los dos me doy por servido.'),
  T('Inventario nocturno','Entrasteis a contar cajas y el encargado se fue a cenar con la llave. Los tres que vigilan no saben que estáis. Mejor que no lo sepan.'),
  T('La siesta','Os quedasteis dormidos en el Taller. No voy a preguntar. Ahora hay tres tipos entre vosotros y la calle. Salid.'),
  T('Puerta equivocada','Esa no era la puerta del baño. Ya está cerrada y dentro trabajan tres que no dan explicaciones. Volved enteros y nos reímos.')],
 'odd-loudmouth':[
  T('El que habla de más','Uno cuenta en el bar cosas mías que no debería saber. Ponedlo a dormir antes de que se vaya a contarlo a otro bar. Dormir, he dicho.'),
  T('Una ronda a mi nombre','Hay un tipo bebiendo a mi cuenta desde el martes. Que esta ronda sea la última. Sin funerales: todavía me tiene que pagar.'),
  T('El árbitro','Pitó un penalti que no era y yo había apostado. Está en el bar, celebrándolo. Un susto y a dormir. El domingo vuelve a pitar.'),
  T('Cuñado','El marido de mi hermana presume de conocerme. Que se eche una siesta en el suelo del bar y se le pase. Si se muere, me toca a mí contárselo a ella.')]
});
export const taleOf=(id,turn)=>{const list=Object.hasOwn(JOB_TALES,id??'')?JOB_TALES[id]:null;return list?list[(Number.isSafeInteger(turn)&&turn>0?turn:0)%list.length]:null;};
// `settled` is how many operations were over when the errand was offered, so it
// reads the same on the table, on the bill and in the client's memory.
export const told=(job,settled,round=1)=>{const tale=taleOf(job?.id,Math.floor((Number.isSafeInteger(settled)&&settled>0?settled:0)/Math.max(1,round)));return tale?{...job,...tale}:job;};
