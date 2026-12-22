/* =====================================================================
   DATOS PARA PRACTICAR OS TIPOS DE ORACIÓNS (Lingua Galega)
   =====================================================================

   1) FRASES  (window.ORA_FRASES)
   ---------------------------------------------------------------------
   [ "frase completa, cos seus signos", "TIPO", "A ou N", "nota opcional" ]

   TIPO (segundo a actitude de quen fala):
     ENU  enunciativa     (conta ou informa)
     INT  interrogativa   (pregunta)
     EXC  exclamativa     (expresa unha emoción)
     IMP  imperativa      (ordena, pide, aconsella ou prohibe)
     DUB  dubitativa      (expresa dúbida ou probabilidade)
     DES  desiderativa    (expresa un desexo)

   A ou N: afirmativa (A) ou negativa (N). Marca N só se a frase leva
   unha palabra negativa clara (non, nunca, ninguén, nada, ningún, tampouco…).

   En galego só se escribe o signo de peche (? e !). Evita frases ambiguas.
   Cada frase de 8 a 15 palabras.

   2) FRASES PARA ORDENAR  (window.ORA_ORDEN)
   ---------------------------------------------------------------------
   [ "TIPO", "palabras en orde, en minúscula e sen signos", "outras ordes válidas separadas por /", "nota opcional" ]

   Os signos (? ! .) pónos o neno; aquí van só as palabras.
   Se unha frase admite outra orde natural, escríbea no terceiro campo.
   ===================================================================== */

window.ORA_FRASES = [
  // --- Enunciativas ---
  ["A miña irmá maior estuda polas tardes na biblioteca do barrio.", "ENU", "A"],
  ["Mañá pola mañá iremos todos xuntos á praia cos avós.", "ENU", "A"],
  ["O tren procedente de Vigo chegou á estación con dez minutos de atraso.", "ENU", "A"],
  ["Os golfiños saltan alegres xunto ao barco cando navega amodo pola ría.", "ENU", "A"],
  ["Esta tarde non poderei xogar ao fútbol cos meus amigos do colexio.", "ENU", "N"],
  ["Ninguén rematara aínda os exercicios de matemáticas que nos puxo a mestra.", "ENU", "N"],
  ["Na miña clase hai vinte e cinco alumnos e un acuario con tres peixes vermellos.", "ENU", "A"],
  ["O meu avó nunca esquece regar as plantas do balcón antes de almorzar.", "ENU", "N"],
  ["O museo da cidade abre as súas portas todos os días agás os luns.", "ENU", "A"],
  ["Ningún neno do meu equipo se rendeu durante o último partido do campionato.", "ENU", "N"],
  ["Onte atopei debaixo da cama a pelota vermella que perdera.", "ENU", "A"],
  ["A profesora de Lingua explicou con exemplos os tipos de oracións a toda a clase.", "ENU", "A"],

  // --- Interrogativas ---
  ["A que hora comeza mañá a excursión ao museo da ciencia?", "INT", "A"],
  ["Quen deixou aberta a xanela da clase durante o recreo?", "INT", "A"],
  ["Xa remataches os deberes de Lingua que nos mandou a profesora?", "INT", "A"],
  ["Cantos libros liches este verán na casa dos teus avós?", "INT", "A"],
  ["Non queres vir connosco ao cine o sábado pola tarde?", "INT", "N"],
  ["Onde gardaches as zapatillas de deporte que mercaches a semana pasada?", "INT", "A"],
  ["Por que chegaches tan tarde ao adestramento de baloncesto esta mañá?", "INT", "A"],
  ["Aínda non sabes cal destes dous camiños leva ata o pobo?", "INT", "N"],
  ["Apetécheche merendar pan con chocolate ou prefires unha peza de froita?", "INT", "A"],
  ["Pode alguén explicarme como se resolve este problema tan difícil de matemáticas?", "INT", "A"],
  ["Nunca subiches a unha montaña tan alta coma esta?", "INT", "N"],
  ["Virán os teus curmáns pasar as vacacións de verán convosco?", "INT", "A"],

  // --- Exclamativas ---
  ["Que bonito está o xardín da miña avoa na primavera con tantas flores!", "EXC", "A"],
  ["Canto me alegro de que gañases o concurso de debuxo!", "EXC", "A"],
  ["Que susto me levei cando se apagou a luz de repente!", "EXC", "A"],
  ["Ai, nai, que calor fai hoxe na praia ao mediodía!", "EXC", "A"],
  ["Como creceu o teu irmán pequeno desde o verán pasado!", "EXC", "A"],
  ["Que ben cheira o pan recén feito que trouxo papá!", "EXC", "A"],
  ["Nunca vira un solpor tan fermoso coma o de onte!", "EXC", "N"],
  ["Que mágoa que non poidamos ir hoxe de excursión por culpa da choiva!", "EXC", "N"],
  ["Canta xente hai agardando para entrar no parque de atraccións!", "EXC", "A"],
  ["Que golazo marcou o noso dianteiro no último minuto do partido!", "EXC", "A"],

  // --- Imperativas ---
  ["Garda os xoguetes na caixa antes de poñerte a cear.", "IMP", "A"],
  ["Non corras polos corredores do colexio, que alguén pode esvarar.", "IMP", "N"],
  ["Séntate ben e escoita con atención o que explica a profesora!", "IMP", "A", "Leva signo de exclamación, pero dá unha orde: é imperativa."],
  ["Abre a xanela un momento para que entre o aire fresco.", "IMP", "A"],
  ["Non toquedes os cables do ordenador coas mans molladas.", "IMP", "N"],
  ["Lávate ben as mans con auga e xabón antes de comer.", "IMP", "A"],
  ["Deixade de berrar na biblioteca, que hai xente estudando!", "IMP", "A", "Leva signo de exclamación, pero dá unha orde: é imperativa."],
  ["Recollede os vosos cadernos e saíde en fila cara ao patio.", "IMP", "A"],
  ["Non esquezas apagar as luces da clase cando saias o último.", "IMP", "N"],
  ["Pon a mesa mentres eu remato de preparar a comida de hoxe.", "IMP", "A"],
  ["Cruza sempre polo paso de peóns e mira cara aos dous lados.", "IMP", "A"],
  ["Non te rendas agora, que case chegaches á meta!", "IMP", "N", "Leva signo de exclamación, pero dá un ánimo e unha orde: é imperativa."],

  // --- Dubitativas ---
  ["Quizais mañá chova pola tarde e teñamos que suspender a excursión.", "DUB", "A"],
  ["Tal vez a miña curmá veña pasar o fin de semana connosco.", "DUB", "A"],
  ["Posiblemente o autobús chegue algo máis tarde do que di o horario.", "DUB", "A"],
  ["Probablemente este ano iremos de vacacións ao norte, pero aínda non o sabemos.", "DUB", "A"],
  ["Se cadra Lucía xa rematou o debuxo que lle encargou a profesora.", "DUB", "A", "«Se cadra» quere dicir «quizais»: expresa dúbida."],
  ["Quizais non entendesen ben as instrucións do xogo de mesa.", "DUB", "N"],
  ["Seguramente o can se agochou debaixo do sofá para durmir a sesta.", "DUB", "A", "«Seguramente» indica que non estamos de todo seguros: expresa dúbida."],
  ["Tal vez non atopemos entradas para o partido do domingo pola tarde.", "DUB", "N"],
  ["Quizais os meus avós nos visiten durante as próximas festas do Nadal.", "DUB", "A"],
  ["Posiblemente mañá faga moito frío e saiamos de casa con bufanda e luvas.", "DUB", "A"],

  // --- Desiderativas ---
  ["Oxalá aprobes o exame de matemáticas cunha nota moi boa.", "DES", "A"],
  ["Oxalá non chova mañá e poidamos saír xogar ao patio!", "DES", "N", "Leva signo de exclamación, pero expresa un desexo: é desiderativa."],
  ["Que teñas moita sorte na competición de natación deste domingo.", "DES", "A", "Con «que» + verbo (teñas) tamén se expresa un desexo."],
  ["Oxalá os meus amigos poidan vir á miña festa de aniversario o sábado.", "DES", "A"],
  ["Que descanses e que soñes con cousas bonitas esta noite!", "DES", "A", "Leva signo de exclamación, pero expresa un desexo: é desiderativa."],
  ["Oxalá nunca se acabe este verán tan divertido á beira do mar.", "DES", "N"],
  ["Que se poña boa axiña a miña avoa e poida volver para a casa.", "DES", "A", "Con «que» + verbo (se poña) tamén se expresa un desexo."],
  ["Oxalá atopen axiña o gatiño que se perdeu onte no parque.", "DES", "A"],
  ["Oxalá gañemos a final do campionato de xadrez do colexio!", "DES", "A", "Leva signo de exclamación, pero expresa un desexo: é desiderativa."],
  ["Que nunca che falten amigos que te queiran de verdade.", "DES", "N", "Con «que» + verbo (falten) tamén se expresa un desexo."],
];

window.ORA_ORDEN = [
  // --- Enunciativas ---
  ["ENU", "o sábado pola tarde iremos ao cine", "iremos ao cine o sábado pola tarde"],
  ["ENU", "a miña avoa prepara a comida todos os domingos", "todos os domingos a miña avoa prepara a comida"],
  ["ENU", "o can dorme tranquilo xunto á cheminea", "xunto á cheminea o can dorme tranquilo"],
  ["ENU", "hoxe non almorcei nada na casa", "non almorcei nada na casa hoxe / na casa non almorcei nada hoxe"],

  // --- Interrogativas ---
  ["INT", "onde deixaches a miña mochila nova"],
  ["INT", "cantos anos cumpres o mes que vén"],
  ["INT", "queres vir connosco á praia", "queres vir á praia connosco"],
  ["INT", "por que chegaches tan tarde ao colexio hoxe", "por que hoxe chegaches tan tarde ao colexio / por que chegaches hoxe tan tarde ao colexio"],

  // --- Exclamativas ---
  ["EXC", "que bonito está o xardín da miña avoa"],
  ["EXC", "canto me alegro de verte outra vez"],
  ["EXC", "que susto me levei con ese ruído"],
  ["EXC", "que boa está a torta de chocolate"],

  // --- Imperativas ---
  ["IMP", "garda os xoguetes na caixa agora mesmo", "agora mesmo garda os xoguetes na caixa / garda agora mesmo os xoguetes na caixa"],
  ["IMP", "lávate as mans antes de comer", "antes de comer lávate as mans"],
  ["IMP", "non corras polos corredores do colexio", "polos corredores do colexio non corras"],
  ["IMP", "pecha a porta cando saias da casa", "cando saias da casa pecha a porta"],

  // --- Dubitativas ---
  ["DUB", "quizais mañá chova pola tarde", "mañá quizais chova pola tarde"],
  ["DUB", "tal vez a miña curmá veña este fin de semana", "a miña curmá tal vez veña este fin de semana / tal vez veña a miña curmá este fin de semana"],
  ["DUB", "se cadra xa remataron o traballo", "se cadra remataron xa o traballo"],
  ["DUB", "posiblemente o autobús chegue un pouco tarde", "o autobús posiblemente chegue un pouco tarde / posiblemente chegue o autobús un pouco tarde"],

  // --- Desiderativas ---
  ["DES", "oxalá aprobes o exame de matemáticas"],
  ["DES", "que teñas moita sorte no partido", "que teñas no partido moita sorte"],
  ["DES", "oxalá os meus amigos poidan vir á miña festa", "oxalá poidan vir os meus amigos á miña festa"],
  ["DES", "que soñes con cousas bonitas esta noite", "que esta noite soñes con cousas bonitas"],
];
