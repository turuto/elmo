/* =====================================================================
   DATOS PARA PRACTICAR OS VERBOS SER, ESTAR E IR (Lingua Galega)
   =====================================================================

   1) FRASES  (window.VER_FRASES)
   ---------------------------------------------------------------------
   [ "frase con ___ no lugar do verbo", "VERBO", "TEMPO", persoa, "nota opcional" ]

   VERBO:  SER | ESTAR | IR
   TEMPO:  PRE (presente) | PAS (pretérito perfecto) | IMP (pretérito imperfecto) | FUT (futuro)
   persoa: 0 eu · 1 ti · 2 el/ela · 3 nós · 4 vós · 5 eles/elas

   A forma que vai no oco sácase da táboa de formas de app.js: non se escribe aquí.
   Cada frase debe deixar claro o tempo (onte, agora, mañá, cando era pequeno…) e a
   persoa (suxeito), para que só unha forma encaixe. Entre 8 e 15 palabras.

   2) SER OU ESTAR  (window.VER_SERESTAR)
   ---------------------------------------------------------------------
   Mesmo formato, pero só con SER ou ESTAR, e con frases onde o outro verbo
   NON encaixa. A nota explica por que.
   ===================================================================== */

window.VER_FRASES = [
  // ================= SER =================
  // --- presente ---
  ["Agora eu ___ o encargado de repartir os cadernos a toda a clase.", "SER", "PRE", 0],
  ["Ti ___ moi bo debuxando e sempre pintas cores preciosas.", "SER", "PRE", 1],
  ["Hoxe en día a miña tía ___ a directora do noso colexio.", "SER", "PRE", 2],
  ["Nós ___ moi bos amigos e xogamos xuntos todos os días.", "SER", "PRE", 3],
  ["Agora vós ___ os líderes da carreira e ninguén vos alcanza.", "SER", "PRE", 4],
  ["Os meus avós ___ moi simpáticos e sempre nos agasallan con doces.", "SER", "PRE", 5],
  // --- pretérito perfecto ---
  ["Onte eu ___ o primeiro en chegar á escola con este frío.", "SER", "PAS", 0],
  ["Onte ti ___ a protagonista da obra de teatro do colexio.", "SER", "PAS", 1],
  ["A festa do pobo ___ un éxito e vimos moita xente.", "SER", "PAS", 2],
  ["O domingo pasado nós ___ os campións do torneo de xadrez.", "SER", "PAS", 3],
  ["Vós ___ moi valentes cando subistes á torre do castelo.", "SER", "PAS", 4],
  ["Os xogadores do equipo ___ moi aplaudidos ao rematar o partido de onte.", "SER", "PAS", 5],
  // --- pretérito imperfecto ---
  ["Cando eu ___ pequena, tiña un coello que se chamaba Bolboreta.", "SER", "IMP", 0],
  ["De pequeno ti ___ moi tímido, pero agora falas moito.", "SER", "IMP", 1],
  ["Antes a miña rúa ___ un camiño de terra cheo de pedras.", "SER", "IMP", 2],
  ["Cando nós ___ nenos, os veráns pareciannos moito máis longos.", "SER", "IMP", 3],
  ["Vós ___ moi pequenos cando vivistes na casa vella do pobo.", "SER", "IMP", 4],
  ["Os mestres de antes ___ máis severos, pero tamén moi xustos.", "SER", "IMP", 5],
  // --- futuro ---
  ["Mañá eu ___ o capitán do equipo no partido máis importante.", "SER", "FUT", 0],
  ["Cando medres, ti ___ unha cociñeira moi famosa, seguro.", "SER", "FUT", 1],
  ["O próximo verán ___ moito máis caloroso que o do ano pasado.", "SER", "FUT", 2],
  ["Dentro duns anos nós ___ por fin maiores e iremos sós á escola.", "SER", "FUT", 3],
  ["Pasado mañá vós ___ os invitados de honra na festa dos veciños.", "SER", "FUT", 4],
  ["Os exames do mes que vén ___ máis doados que os de agora.", "SER", "FUT", 5],

  // ================= ESTAR =================
  // --- presente ---
  ["Agora eu ___ na biblioteca facendo os deberes de matemáticas.", "ESTAR", "PRE", 0],
  ["Ti ___ moi contento hoxe porque chegan os teus primos.", "ESTAR", "PRE", 1],
  ["Agora mesmo a miña nai ___ cociñando un caldo galego para toda a familia.", "ESTAR", "PRE", 2],
  ["Agora nós ___ moi cansos despois de camiñar toda a mañá polo monte.", "ESTAR", "PRE", 3],
  ["Agora vós ___ moi lonxe da casa, pero chegaredes antes do serán.", "ESTAR", "PRE", 4],
  ["Os nenos ___ no patio xogando ao fútbol neste momento.", "ESTAR", "PRE", 5],
  // --- pretérito perfecto ---
  ["Onte eu ___ toda a tarde na casa da avoa vendo fotos antigas.", "ESTAR", "PAS", 0],
  ["Onte ti ___ dúas horas esperando o autobús baixo a choiva.", "ESTAR", "PAS", 1],
  ["O mes pasado o meu irmán ___ ingresado no hospital durante tres días.", "ESTAR", "PAS", 2],
  ["O verán pasado nós ___ quince días na casa da praia.", "ESTAR", "PAS", 3],
  ["Vós ___ moito tempo no museo, por iso chegastes tan tarde.", "ESTAR", "PAS", 4],
  ["Os turistas ___ onte toda a mañá visitando a catedral.", "ESTAR", "PAS", 5],
  // --- pretérito imperfecto ---
  ["Cando eu ___ enferma, a miña avoa viña á miña casa cada tarde.", "ESTAR", "IMP", 0],
  ["Antes ti ___ sempre na biblioteca á hora do recreo.", "ESTAR", "IMP", 1],
  ["De pequeno, o meu pai ___ todos os veráns na aldea cos avós.", "ESTAR", "IMP", 2],
  ["Cando nós ___ no colexio vello, tiñamos un patio enorme.", "ESTAR", "IMP", 3],
  ["Vós ___ sempre xuntos nas excursións cando erades pequenos.", "ESTAR", "IMP", 4],
  ["Antes os alumnos ___ nunha aula moito máis pequena ca esta.", "ESTAR", "IMP", 5],
  // --- futuro ---
  ["Mañá eu ___ toda a mañá no dentista, así que faltarei á clase.", "ESTAR", "FUT", 0],
  ["O ano que vén ti ___ en primeiro da ESO e coñecerás xente nova.", "ESTAR", "FUT", 1],
  ["A miña avoa ___ aquí na casa ata que remate o verán.", "ESTAR", "FUT", 2],
  ["Esta tarde nós ___ na praia, así que levade a toalla.", "ESTAR", "FUT", 3],
  ["Cando chegue o inverno vós ___ moito tempo ao calor da lareira.", "ESTAR", "FUT", 4],
  ["Os nosos veciños ___ de viaxe durante todo o mes de agosto.", "ESTAR", "FUT", 5],

  // ================= IR =================
  // --- presente ---
  ["Hoxe eu ___ á piscina despois de comer coa miña curmá.", "IR", "PRE", 0],
  ["Ti ___ sempre andando ao colexio porque vives moi preto.", "IR", "PRE", 1],
  ["Neste momento o autobús ___ cheo de nenos que volven da excursión.", "IR", "PRE", 2],
  ["Agora nós ___ á casa dos avós todos os domingos para xantar.", "IR", "PRE", 3],
  ["Agora vós ___ pola rúa principal cara ao mercado do pobo.", "IR", "PRE", 4],
  ["Os meus primos ___ camiño do aeroporto neste momento.", "IR", "PRE", 5],
  // --- pretérito perfecto ---
  ["Onte eu ___ ao cine cos meus amigos e vimos unha película.", "IR", "PAS", 0],
  ["Onte ti ___ ao dentista, así que non viches o partido.", "IR", "PAS", 1],
  ["A miña irmá ___ de campamento a Asturias o verán pasado.", "IR", "PAS", 2],
  ["O sábado nós ___ ao mercado e mercamos froita fresca.", "IR", "PAS", 3],
  ["Vós ___ á montaña con Antón e voltastes moi tarde.", "IR", "PAS", 4],
  ["Os alumnos ___ onte ao museo con toda a clase.", "IR", "PAS", 5],
  // --- pretérito imperfecto ---
  ["Cando eu era pequeno, ___ á aldea cada verán cos avós.", "IR", "IMP", 0],
  ["Antes ti ___ ao colexio en bicicleta todas as mañás.", "IR", "IMP", 1],
  ["De pequeno, o avó ___ todos os días a pescar ao río.", "IR", "IMP", 2],
  ["Cando nós vivíamos na aldea, ___ á fonte buscar auga.", "IR", "IMP", 3],
  ["Cando erades pequenos, vós ___ sempre xuntos ao parque despois da escola.", "IR", "IMP", 4],
  ["Antes os veciños ___ ao mercado a pé, porque non había coches.", "IR", "IMP", 5],
  // --- futuro ---
  ["Mañá eu ___ ao médico coa miña nai para a revisión.", "IR", "FUT", 0],
  ["O verán que vén ti ___ de campamento coa túa clase.", "IR", "FUT", 1],
  ["Cando remate o curso, o meu irmán ___ a Irlanda a aprender inglés.", "IR", "FUT", 2],
  ["Pasado mañá nós ___ á cidade para ver unha exposición.", "IR", "FUT", 3],
  ["Vós ___ ao mar en canto remate o curso e faga bo tempo.", "IR", "FUT", 4],
  ["O ano que vén os meus compañeiros ___ ao instituto novo da cidade.", "IR", "FUT", 5],
];

window.VER_SERESTAR = [
  // --- presente ---
  ["Agora a miña avoa ___ moi cansa despois de subir tantas escaleiras.", "ESTAR", "PRE", 2, "Estar: como está alguén agora (cansado, contento, enfermo…). Pode cambiar."],
  ["A miña avoa ___ médica e traballa no hospital da cidade desde hai anos.", "SER", "PRE", 2, "Ser: a profesión de alguén."],
  ["O café ___ moi quente agora mesmo, agarda un pouco antes de bebelo.", "ESTAR", "PRE", 2, "Estar: un estado que pode cambiar (agora está quente e logo arrefría)."],
  ["Os meus primos ___ de Ourense, por iso falan tan ben galego.", "SER", "PRE", 5, "Ser: de onde é alguén (a súa orixe)."],
  ["Neste momento eu ___ moi contento porque é o meu aniversario.", "ESTAR", "PRE", 0, "Estar: como me sinto agora. Pode cambiar."],
  ["A mesa do salón ___ de madeira de castiñeiro e pesa moitísimo.", "SER", "PRE", 2, "Ser: de que material está feita unha cousa."],
  ["Neste momento nós ___ no parque agardando a que comece a función.", "ESTAR", "PRE", 3, "Estar: onde se atopa alguén agora."],
  ["Ti ___ moi alta para a túa idade, case tanto coma a mestra.", "SER", "PRE", 1, "Ser: como é alguén (unha cualidade que non cambia de súpeto)."],
  ["A sala ___ chea de xente porque hoxe hai función.", "ESTAR", "PRE", 2, "Estar: un estado que pode cambiar (hoxe está chea, outro día non)."],
  ["Esta sala ___ moi grande, caben máis de douscentas persoas.", "SER", "PRE", 2, "Ser: como é un lugar (o seu tamaño non cambia)."],
  ["Ti ___ na casa da avoa agora mesmo, non si?", "ESTAR", "PRE", 1, "Estar: onde se atopa alguén agora."],
  ["Vós ___ os meus mellores amigos e sempre me axudades.", "SER", "PRE", 4, "Ser: quen é alguén para ti (unha relación)."],
  // --- pretérito perfecto ---
  ["Onte a miña irmá ___ moi enferma e non puido ir ao colexio.", "ESTAR", "PAS", 2, "Estar: como estaba alguén nun momento (un estado)."],
  ["O domingo pasado o concerto ___ no pavillón do pobo e foi un éxito.", "SER", "PAS", 2, "Ser: onde ten lugar un evento (un concerto, unha festa…)."],
  ["O ano pasado Marcos ___ o delegado da clase de cuarto.", "SER", "PAS", 2, "Ser: o cargo ou o papel de alguén."],
  ["O sábado nós ___ toda a tarde no cine esperando a que escampase.", "ESTAR", "PAS", 3, "Estar: onde se atopaba alguén."],
  // --- futuro ---
  ["Mañá o ceo ___ cuberto e choverá ata a noite, din na radio.", "ESTAR", "FUT", 2, "Estar: como está o ceo, un estado que cambia."],
  ["Cando remates a carreira, ti ___ enxeñeira e construirás pontes.", "SER", "FUT", 1, "Ser: a profesión de alguén."],
  ["A semana que vén vós ___ de viaxe e non poderedes vir á festa.", "ESTAR", "FUT", 4, "Estar: onde se atopará alguén (de viaxe)."],
  ["O ano que vén a miña prima ___ a mellor do equipo de baloncesto.", "SER", "FUT", 2, "Ser: como será ou que será alguén (a mellor)."],
];
