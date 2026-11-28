"use strict";

// Cada grupo reúne palabras homófonas (suenan igual, se escriben distinto) o que se confunden con facilidad.
// formas: [palabra, definición, [frases]]. En cada frase, «___» marca el hueco de esa palabra.
// Las frases deben admitir una sola forma del grupo; la definición no debe valer para otra forma.
window.HOM_TEMAS = {
  bv: "b / v",
  h: "Con h y sin h",
  ll: "ll / y",
  conf: "Se confunden",
};

window.HOM_GRUPOS = [
  // ===== b / v =====
  { tema: "bv", formas: [
    ["vaca", "Animal que da leche.", ["Por la mañana la ___ da leche fresca en la granja del abuelo.", "Una ___ pastaba tranquila junto al río mientras caía la tarde."]],
    ["baca", "Estructura sobre el techo del coche para llevar equipaje.", ["Papá colocó las maletas en la ___ del coche antes de salir de viaje.", "La ___ iba tan cargada que apenas cabía la bicicleta de mi hermana."]],
  ] },
  { tema: "bv", formas: [
    ["tubo", "Pieza hueca y alargada por la que pasa un líquido.", ["El fontanero cambió el ___ roto que perdía agua bajo el fregadero.", "Apreté el ___ de pasta de dientes hasta dejarlo completamente vacío."]],
    ["tuvo", "Forma del verbo «tener».", ["Mi hermano ___ que repetir el examen porque llegó tarde a clase.", "Ayer Marta ___ una idea genial para la fiesta del colegio."]],
  ] },
  { tema: "bv", formas: [
    ["bello", "Hermoso, agradable de mirar.", ["Desde la cima de la montaña se veía un paisaje muy ___.", "Aquel cuento tenía un final tan ___ que todos aplaudimos al terminar."]],
    ["vello", "Pelo corto y fino del cuerpo.", ["El ___ de los brazos se le erizó con el frío de la mañana.", "Los melocotones están cubiertos de un ___ suave que pica un poco."]],
  ] },
  { tema: "bv", formas: [
    ["cabo", "Extremo o final de algo, o punta de tierra que entra en el mar.", ["El barco dobló el ___ al amanecer y apareció la costa.", "El faro se alza en el ___ más lejano de la isla."]],
    ["cavo", "Forma del verbo «cavar».", ["Cada primavera ___ un hoyo en el huerto para plantar tomates.", "Si ___ más hondo, quizá encuentre el tesoro de los piratas."]],
  ] },
  { tema: "bv", formas: [
    ["botó", "Saltó una pelota al chocar contra una superficie.", ["La pelota ___ dos veces antes de entrar limpiamente en la canasta.", "El balón ___ contra el poste y salió fuera del campo."]],
    ["votó", "Dio su voto en una elección.", ["Mi tía ___ por primera vez en las elecciones de este año.", "Cada alumno ___ levantando la mano en la elección del delegado."]],
  ] },
  { tema: "bv", formas: [
    ["sabia", "Que sabe mucho y da buenos consejos.", ["Mi abuela es una mujer muy ___ y siempre da buenos consejos.", "La bibliotecaria, ___ y paciente, respondió todas nuestras preguntas."]],
    ["savia", "Líquido que circula por el interior de las plantas.", ["La ___ sube desde las raíces hasta las hojas más altas del árbol.", "El tronco herido dejó escapar un poco de ___ pegajosa."]],
  ] },
  { tema: "bv", formas: [
    ["rebeló", "Se sublevó, se opuso con fuerza a algo.", ["El pueblo se ___ contra el rey cuando volvió a subir los impuestos.", "Cansado de tantas normas, el joven príncipe se ___ y huyó del castillo."]],
    ["reveló", "Dio a conocer algo que estaba oculto.", ["El detective ___ el secreto después de interrogar al sospechoso.", "La carta ___ por fin dónde estaba escondido el tesoro."]],
  ] },
  { tema: "bv", formas: [
    ["hierba", "Planta pequeña y verde que cubre el suelo.", ["Nos tumbamos sobre la ___ fresca del parque a mirar las nubes.", "Las ovejas comen ___ en el prado durante todo el día."]],
    ["hierva", "Forma del verbo «hervir».", ["Espera a que el agua ___ antes de echar la pasta en la olla.", "Apaga el fuego en cuanto la leche ___ para que no se derrame."]],
  ] },
  { tema: "bv", formas: [
    ["basto", "Grosero o de textura áspera.", ["El saco tenía una tela tan ___ que me picaba en las manos.", "Aquel hombre era tan ___ en sus modales que nadie quería sentarse a su lado."]],
    ["vasto", "Muy extenso, muy amplio.", ["El desierto era tan ___ que caminamos un día entero sin ver a nadie.", "El explorador cruzó un ___ territorio de selva y montañas."]],
  ] },

  // ===== con h y sin h =====
  { tema: "h", formas: [
    ["hola", "Palabra que usamos para saludar.", ["Cuando entré en clase, dije «¡___!» con una gran sonrisa.", "Mi vecina me saluda con un ___ cada mañana en el portal."]],
    ["ola", "Onda grande de agua que se forma en el mar.", ["Una ___ enorme derribó el castillo de arena que habíamos construido.", "El surfista esperó una buena ___ para subirse a la tabla."]],
  ] },
  { tema: "h", formas: [
    ["hecho", "Suceso real, o participio del verbo «hacer».", ["Ya he ___ todos los deberes de matemáticas para mañana.", "Lo que cuenta la noticia es un ___ real, no una invención."]],
    ["echo", "Forma del verbo «echar».", ["Siempre ___ un poco de sal al agua cuando cuezo la pasta.", "Cada noche ___ de menos a mis primos del pueblo."]],
  ] },
  { tema: "h", formas: [
    ["haya", "Árbol de tronco liso, o forma del verbo «haber».", ["Espero que no ___ nubes el día de la excursión al campo.", "El bosque de ___ se cubre de hojas doradas en otoño."]],
    ["halla", "Forma del verbo «hallar»: encuentra.", ["Quien ___ un tesoro en la playa debe avisar a la policía.", "El explorador ___ por fin la entrada secreta de la cueva."]],
  ] },
  { tema: "h", formas: [
    ["asta", "Palo en el que se sujeta una bandera, o cuerno de un animal.", ["La bandera ondeaba en lo alto del ___ frente al ayuntamiento.", "El pastor sujetó al toro por el ___ para curarle la herida."]],
    ["hasta", "Palabra que indica el límite de algo.", ["Corrimos ___ llegar a la meta sin parar ni un momento.", "Esperaremos ___ que pare de llover para salir al parque."]],
  ] },
  { tema: "h", formas: [
    ["honda", "Profunda, que tiene mucho fondo.", ["El pozo era tan ___ que no se veía el fondo.", "Sintió una pena muy ___ cuando se despidió de sus amigos."]],
    ["onda", "Ola o movimiento que se extiende por el agua o el aire.", ["Al tirar la piedra al estanque se formó una ___ en el agua.", "La ___ de radio llegó hasta el pueblo vecino."]],
  ] },
  { tema: "h", formas: [
    ["ala", "Parte del cuerpo de un ave que le sirve para volar.", ["El pájaro herido movía un ___ sin poder levantar el vuelo.", "Un ___ del museo estaba cerrado por obras."]],
    ["hala", "Interjección que expresa sorpresa o ánimo.", ["¡___, qué rápido corres, nadie podrá alcanzarte!", "¡___, qué susto me has dado al aparecer de repente!"]],
  ] },
  { tema: "h", formas: [
    ["huso", "Instrumento para hilar, o franja del mundo con la misma hora.", ["Entre España y México hay un ___ horario muy distinto.", "La abuela hilaba la lana con un ___ de madera."]],
    ["uso", "Acción de usar una cosa.", ["El ___ del móvil está prohibido durante las clases.", "Hacemos un ___ responsable del agua en casa."]],
  ] },

  // ===== ll / y =====
  { tema: "ll", formas: [
    ["valla", "Cerca o muro que rodea un lugar.", ["Saltó la ___ del jardín para recuperar la pelota.", "Una ___ de madera rodea el campo de fútbol."]],
    ["vaya", "Forma del verbo «ir».", ["Quiero que ___ contigo a la excursión del viernes.", "Espero que mi hermano ___ al médico esta tarde."]],
    ["baya", "Fruto pequeño y carnoso, como la uva o la grosella.", ["El mirlo picoteaba una ___ roja en el arbusto.", "La grosella es una ___ muy ácida que se usa para hacer mermeladas."]],
  ] },
  { tema: "ll", formas: [
    ["raya", "Línea larga y fina.", ["Con la regla trazó una ___ recta en el folio.", "La ___ del pantalón estaba perfectamente planchada."]],
    ["ralla", "Forma del verbo «rallar»: desmenuzar con un rallador.", ["Mi padre ___ el queso encima de los espaguetis.", "Ella ___ zanahoria para la ensalada con mucho cuidado."]],
  ] },
  { tema: "ll", formas: [
    ["cayó", "Forma del verbo «caer».", ["El jarrón ___ al suelo y se rompió en mil pedazos.", "Una gota de lluvia ___ sobre mi nariz mientras esperaba."]],
    ["calló", "Forma del verbo «callar».", ["Cuando entró la directora, toda la clase se ___ de golpe.", "El niño se ___ para no contar el secreto de su amigo."]],
  ] },
  { tema: "ll", formas: [
    ["malla", "Tejido de hilos formando una red.", ["El balón se quedó enredado en la ___ de la portería.", "Los pescadores repararon la ___ de la red rota."]],
    ["maya", "Del pueblo precolombino que vivió en Centroamérica.", ["La civilización ___ levantó grandes ciudades en la selva.", "En el museo vimos una cerámica ___ de hace mil años."]],
  ] },
  { tema: "ll", formas: [
    ["rayo", "Chispa eléctrica que cae durante una tormenta.", ["Un ___ cayó sobre el viejo roble durante la tormenta.", "El ___ de luz entraba por la rendija de la persiana."]],
    ["rallo", "Forma del verbo «rallar».", ["Cuando hago pizza, ___ mucho queso por encima.", "Siempre ___ el pan duro para preparar pan rallado."]],
  ] },

  // ===== se confunden =====
  { tema: "conf", formas: [
    ["a ver", "Expresión para mirar o comprobar algo.", ["Ven aquí, ___ qué has dibujado en el cuaderno.", "Vamos ___ si ya han llegado los invitados a la fiesta."]],
    ["haber", "Verbo que usamos para formar tiempos compuestos o decir que algo existe.", ["Debería ___ llegado antes, pero perdí el autobús.", "Tiene que ___ alguna forma de resolver este problema."]],
  ] },
  { tema: "conf", formas: [
    ["hay", "Forma del verbo «haber» que indica que algo existe.", ["En la nevera ___ leche, huevos y un poco de queso.", "En mi clase ___ veinte alumnos y dos pizarras."]],
    ["ahí", "Adverbio que señala un lugar cercano.", ["Deja la mochila ___, junto a la puerta del pasillo.", "Mi casa está ___ enfrente, al otro lado de la plaza."]],
    ["ay", "Interjección que expresa dolor o sorpresa.", ["¡___! Me he clavado una espina en el pie.", "¡___, qué susto me has dado en la oscuridad!"]],
  ] },
  { tema: "conf", formas: [
    ["porque", "Palabra que introduce la causa de algo al responder.", ["No fui al parque ___ estaba lloviendo muchísimo.", "Llegué tarde ___ perdí el autobús de las ocho."]],
    ["por qué", "Pregunta por la causa de algo, con tilde.", ["¿___ llegas siempre tarde a clase los lunes?", "No entiendo ___ no quisiste venir con nosotros."]],
    ["porqué", "Sustantivo que significa «motivo» y va con artículo.", ["Nadie conoce el ___ de su repentina decisión.", "Quiero saber el ___ de tanto enfado."]],
  ] },
  { tema: "conf", formas: [
    ["sino", "Palabra que contrapone dos ideas: «no es A, sino B».", ["No quiero té, ___ un vaso de leche fría.", "No es tímido, ___ muy prudente con los desconocidos."]],
    ["si no", "Condición negativa: «en caso de que no».", ["___ estudias, no aprobarás el examen del lunes.", "Avísame ___ puedes venir a la fiesta de mañana."]],
  ] },
  { tema: "conf", formas: [
    ["también", "Palabra que significa «además» o «igualmente».", ["Mi hermana viene a la fiesta y ___ trae a su amiga.", "Aprobé matemáticas con buena nota y ___ lengua este trimestre."]],
    ["tan bien", "Adverbio de cantidad seguido de «bien»: indica mucho grado.", ["Canta ___ que todos le piden otra canción.", "Hizo el examen ___ que sacó un diez."]],
  ] },
  { tema: "conf", formas: [
    ["ha", "Forma del verbo «haber».", ["Mi prima ___ llegado esta mañana desde Bilbao.", "El perro ___ ladrado toda la noche."]],
    ["a", "Palabra que indica dirección, lugar o tiempo.", ["Voy ___ casa de mis abuelos todos los domingos.", "Nos vemos ___ las cinco en la puerta del cine."]],
    ["ah", "Interjección que expresa sorpresa o comprensión.", ["¡___, ya entiendo lo que querías decirme!", "¡___, qué rico huele el pastel que ha hecho la abuela!"]],
  ] },
  { tema: "conf", formas: [
    ["sé", "Forma del verbo «saber» o del verbo «ser».", ["Yo ___ cómo se resuelve este problema de fracciones.", "___ amable con tus compañeros durante el recreo."]],
    ["se", "Pronombre que acompaña a un verbo: «se lava», «se levanta».", ["Mi abuelo ___ levanta siempre muy temprano.", "El niño ___ lavó las manos antes de comer."]],
  ] },
  { tema: "conf", formas: [
    ["té", "Infusión que se hace con las hojas de una planta.", ["Mi abuela bebe ___ con limón por la tarde.", "El ___ verde es mi infusión favorita."]],
    ["te", "Pronombre personal: «te lo dije», «te gusta».", ["Mañana ___ prestaré mi libro de aventuras.", "¿___ gustaría venir a mi cumpleaños el próximo sábado?"]],
  ] },
];
