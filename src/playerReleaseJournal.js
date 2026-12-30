// Curated newest-first journal. Add a stable ID for each player-facing PR.
// Reuse the ID only for the same change; never copy raw commit messages.
export const PLAYER_RELEASE_JOURNAL=Object.freeze([
 {id:'combat-order',kind:'improvement',text:'El orden de combate sale en columna, con quien actúa resaltado. Reparar un arma la limpia a la vista, y sin analizar también enseña su desgaste.'},
 {id:'wounds-that-stay',kind:'new',text:'Las heridas dejan huella: un brazo tocado apunta peor, una pierna te frena y un crítico al pecho sangra. Los rivales también hacen críticos.'},
 {id:'false-papers',kind:'new',text:'Pasaportes falsos: La Chata y Grillo los venden. Elegís quiénes sois antes de cruzar una frontera, y cada cruce los quema un poco.'},
 {id:'dead-or-wounded',kind:'new',text:'Heridos y muertos ya no son lo mismo: los muertos disparan el calor. Quien quiera puede rematar. Encargos nuevos y mejor contados.'},
 {id:'nexo-counter',kind:'improvement',text:'Nexo atiende en el mismo mostrador que los demás contactos, y en la trastienda arregla y analiza vuestras armas.'},
 {id:'chata-madrid',kind:'improvement',text:'La Chata se muda a Madrid, a un autobús nocturno y sin aduanas. Nexo os la presenta cuando le cumplís tres trabajos.'},
 {id:'gun-past',kind:'new',text:'Las armas de segunda mano traen pasado. Quiroga, un subinspector con gastos, mira sus antecedentes y os deja leer lo que sabe la policía.'},
 {id:'worn-look',kind:'improvement',text:'Las armas se ven como están: con uso, con óxido o hechas una pena. Cada una con sus propias manchas.'},
 {id:'city-heat',kind:'new',text:'Cada ciudad recuerda el ruido que hacéis, de 0 a 10. Barcelona también: si os calentáis demasiado en casa, la policía viene a la guarida.'},
 {id:'old-papers',kind:'new',text:'Los periódicos leídos van a la hemeroteca, el archivador bajo el banco. Y traen nota de prensa de la policía, retratos robot y breves.'},
 {id:'sheet-back',kind:'improvement',text:'El cierre cabe entero en la hoja. Y la esquina doblada le da la vuelta: detrás está contada la noche, a mano.'},
 {id:'shared-rounds',kind:'improvement',text:'Si falta munición se reparte: nadie sale sin una bala mientras el compañero lleva recambios. Y la cuenta del trabajo se lee de un vistazo.'},
]);
