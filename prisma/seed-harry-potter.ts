// Script de importación masiva: carga el universo de Harry Potter (7 libros)
// como historia de prueba para estresar la aplicación con datos reales.
// Ejecutar con: npx tsx --env-file=.env prisma/seed-harry-potter.ts

import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const GAP = 1000;
const pos = (n: number) => n * GAP;

type SceneDef = {
  title: string;
  content: string;
  inWorldTime?: string;
  characters?: { key: string; arcNote?: string }[];
  themes?: string[];
  threads?: { key: string; progressNote?: string }[];
  world?: string[];
};

const SCENES_B1: SceneDef[] = [
  {
    title: "El niño que sobrevivió",
    content:
      "Hagrid entrega al bebé Harry, único superviviente del ataque de Voldemort, a los Dursley en Privet Drive por orden de Dumbledore, confiando en la protección de sangre de su tía Petunia.",
    inWorldTime: "31 de octubre / 1 de noviembre",
    characters: [
      { key: "hagrid", arcNote: "Cumple la orden de Dumbledore aunque le rompe el corazón dejarlo." },
      { key: "dumbledore", arcNote: "Decide proteger a Harry mediante el anonimato, no con la verdad." },
      { key: "mcgonagall" },
    ],
    themes: ["sacrificio", "amor-protector"],
    world: ["reliquias"],
  },
  {
    title: "La carta de Hogwarts",
    content:
      "Tras años de maltrato y desprecio por parte de los Dursley, Harry recibe cientos de cartas de Hogwarts que su tío intenta impedir que lea, hasta que Hagrid aparece en persona para entregársela.",
    inWorldTime: "verano antes de primer año",
    characters: [{ key: "harry", arcNote: "Descubre por primera vez que no es 'anormal', sino un mago." }, { key: "hagrid" }],
    themes: ["identidad"],
  },
  {
    title: "El Callejón Diagón y la varita de Ollivander",
    content:
      "Hagrid lleva a Harry a comprar sus materiales escolares; en Ollivanders, la varita de acebo con pluma de fénix lo elige a él, hermana de la varita que le dio a Voldemort su cicatriz.",
    inWorldTime: "agosto, verano antes de primer año",
    characters: [{ key: "harry" }, { key: "hagrid" }],
    world: ["diagon"],
  },
  {
    title: "El Expreso de Hogwarts y la Selección",
    content:
      "En el tren Harry conoce a Ron y Hermione; el Sombrero Seleccionador lo envía a Gryffindor tras considerar brevemente Slytherin. Draco Malfoy le ofrece su amistad y Harry la rechaza.",
    inWorldTime: "1 de septiembre",
    characters: [
      { key: "harry", arcNote: "Primera elección consciente: rechaza a Malfoy y elige el bando de Ron." },
      { key: "ron", arcNote: "Encuentra en Harry al primer amigo que lo ve a él, no a su apellido." },
      { key: "hermione" },
      { key: "draco", arcNote: "Su primer rechazo por parte de Harry siembra la rivalidad de los siete años." },
    ],
    themes: ["identidad", "amistad"],
    world: ["gryffindor", "slytherin", "sombrero"],
  },
  {
    title: "El troll de Halloween",
    content:
      "Un troll suelto en las mazmorras casi mata a Hermione; Harry y Ron la salvan, y los tres se convierten en amigos inseparables a partir de ese momento.",
    inWorldTime: "31 de octubre, primer año",
    characters: [
      { key: "harry" },
      { key: "ron", arcNote: "Su primer acto de coraje genuino, no impulsado por miedo a quedar mal." },
      { key: "hermione", arcNote: "Aprende que romper las reglas (mentir para cubrirlos) también puede ser leal." },
    ],
    themes: ["amistad"],
  },
  {
    title: "El partido de Quidditch y la escoba embrujada",
    content:
      "Durante el primer partido de Harry como buscador, su escoba parece poseída; Hermione, sospechando de Snape, le prende fuego accidentalmente a la túnica del profesor equivocado.",
    inWorldTime: "noviembre, primer año",
    characters: [{ key: "harry" }, { key: "hermione" }, { key: "snape" }],
    world: ["quidditch", "gryffindor"],
  },
  {
    title: "El Espejo de Oesed",
    content:
      "Harry descubre el Espejo de Oesed y ve a sus padres reflejados; Dumbledore le advierte que los hombres se han consumido ante ese espejo, deseando lo imposible.",
    inWorldTime: "diciembre, primer año",
    characters: [
      { key: "harry", arcNote: "Confronta por primera vez, de forma visual, su deseo secreto de una familia." },
      { key: "dumbledore" },
    ],
    themes: ["identidad"],
  },
  {
    title: "Las pruebas bajo la trampilla",
    content:
      "Harry, Ron y Hermione superan a Fluffy (el perro de tres cabezas), un ajedrez mágico gigante y un enigma de lógica de Snape para llegar hasta la Piedra Filosofal.",
    inWorldTime: "junio, primer año",
    characters: [
      { key: "harry" },
      { key: "ron", arcNote: "Se sacrifica en el ajedrez mágico para que los otros avancen." },
      { key: "hermione", arcNote: "Resuelve el enigma lógico de Snape con su conocimiento." },
    ],
    themes: ["amistad", "sacrificio"],
    threads: [{ key: "ascenso-caida", progressNote: "Primer enfrentamiento indirecto con un fragmento del poder de Voldemort." }],
    world: ["piedra-filosofal"],
  },
  {
    title: "El enfrentamiento con Quirrell y la caída de la Piedra Filosofal",
    content:
      "Harry descubre que es el profesor Quirrell, poseído por Voldemort, quien busca la Piedra. La protección de amor de su madre quema a Quirrell al contacto; Dumbledore llega a tiempo y destruye la Piedra después.",
    inWorldTime: "junio, primer año",
    characters: [
      { key: "harry", arcNote: "Primera confrontación directa (aunque indirecta) con Voldemort." },
      { key: "voldemort" },
      { key: "dumbledore" },
    ],
    themes: ["sacrificio", "amor-protector", "poder"],
    threads: [{ key: "ascenso-caida", progressNote: "Voldemort, reducido a un espíritu parasitario, fracasa en su primer intento de regresar al poder." }],
    world: ["piedra-filosofal"],
  },
];

const SCENES_B2: SceneDef[] = [
  {
    title: "Dobby advierte a Harry",
    content:
      "Un elfo doméstico llamado Dobby aparece en Privet Drive advirtiendo a Harry de no volver a Hogwarts, pues un gran peligro lo espera, y sabotea su correo para aislarlo de sus amigos.",
    inWorldTime: "verano antes de segundo año",
    characters: [{ key: "dobby", arcNote: "Su primer y arriesgado intento de proteger a Harry, en secreto de su amo." }, { key: "harry" }],
    threads: [{ key: "camara-secretos", progressNote: "Primera advertencia, ignorada, del peligro que se avecina." }],
  },
  {
    title: "El rescate en el Ford Anglia y La Madriguera",
    content:
      "Ron y sus hermanos rescatan a Harry en un coche volador encantado; Harry pasa el resto del verano en La Madriguera, sintiendo por primera vez lo que es una familia.",
    inWorldTime: "verano, antes de segundo año",
    characters: [{ key: "ron" }, { key: "harry", arcNote: "Experimenta por primera vez la calidez de una familia numerosa." }, { key: "molly" }, { key: "arthur" }],
    themes: ["amistad"],
    world: ["madriguera"],
  },
  {
    title: "El Sauce Boxeador golpea el coche",
    content:
      "Al no poder cruzar la barrera de la plataforma 9¾, Harry y Ron vuelan el coche encantado de los Weasley hasta Hogwarts y chocan contra el Sauce Boxeador, ganándose un castigo de Snape.",
    inWorldTime: "1 de septiembre, segundo año",
    characters: [{ key: "harry" }, { key: "ron" }, { key: "snape" }],
  },
  {
    title: "Lockhart y el club de duelo: Harry habla pársel",
    content:
      "En el club de duelo, Draco invoca una serpiente contra Harry, que la detiene hablando pársel sin saberlo; toda la escuela empieza a sospechar que Harry es el heredero de Slytherin.",
    inWorldTime: "otoño, segundo año",
    characters: [{ key: "harry", arcNote: "Descubre una habilidad que lo acerca, incómodamente, a Voldemort." }, { key: "draco" }],
    threads: [{ key: "camara-secretos" }],
  },
  {
    title: "El diario de Tom Ryddle",
    content:
      "Ginny, sin saberlo el resto, escribe en un viejo diario encontrado en sus libros usados; el diario responde y la manipula poco a poco, revelándose (a Harry, más adelante) como un fragmento de la memoria de Tom Ryddle.",
    inWorldTime: "otoño, segundo año",
    characters: [
      { key: "ginny", arcNote: "Cae bajo el control del diario, sin poder recordar después lo que hizo." },
      { key: "voldemort", arcNote: "Su fragmento de dieciséis años manipula a Ginny para reabrir la Cámara." },
    ],
    threads: [{ key: "camara-secretos", progressNote: "El diario resulta ser un Horrocrux, aunque nadie lo sabe todavía." }, { key: "horrocruxes" }],
  },
  {
    title: "Los ataques y la petrificación de Hermione",
    content:
      "Una serie de alumnos son hallados petrificados; Hermione, tras identificar al basilisco como la criatura responsable, queda también petrificada con la prueba en la mano.",
    inWorldTime: "invierno-primavera, segundo año",
    characters: [{ key: "hermione", arcNote: "Su inteligencia la pone en peligro, pero también resuelve el misterio." }],
    themes: ["prejuicio"],
    threads: [{ key: "camara-secretos" }],
    world: ["basilisco"],
  },
  {
    title: "Aragog y el Bosque Prohibido",
    content:
      "Siguiendo arañas asustadas, Harry y Ron encuentran a Aragog, la acromántula que Hagrid crio en secreto, quien confirma que él nunca abrió la Cámara de los Secretos.",
    inWorldTime: "primavera, segundo año",
    characters: [{ key: "harry" }, { key: "ron" }, { key: "hagrid", arcNote: "Su testimonio, aunque indirecto, empieza a limpiar su nombre." }],
    world: ["bosque-prohibido"],
  },
  {
    title: "Ginny es arrastrada a la Cámara de los Secretos",
    content:
      "Poseída por el diario, Ginny es llevada a la Cámara de los Secretos; Ron y Harry se enteran y bajan a rescatarla mientras Lockhart, encargado de acompañarlos, intenta huir y falla.",
    inWorldTime: "junio, segundo año",
    characters: [{ key: "ginny" }, { key: "ron", arcNote: "Enfrenta el terror de perder a su hermana menor." }, { key: "harry" }],
    threads: [{ key: "camara-secretos" }],
  },
  {
    title: "El basilisco, la espada de Gryffindor y la destrucción del diario",
    content:
      "Harry mata al basilisco con la espada de Gryffindor (entregada por Fawkes) y apuñala el diario con un colmillo, destruyendo el Horrocrux y liberando a Ginny y al fragmento de alma que la controlaba.",
    inWorldTime: "junio, segundo año",
    characters: [
      { key: "harry", arcNote: "Su primer acto de coraje verdaderamente solitario, sin el trío completo." },
      { key: "ginny" },
      { key: "voldemort", arcNote: "Pierde, sin saberlo aún del todo Harry, su primer Horrocrux." },
    ],
    themes: ["sacrificio"],
    threads: [{ key: "camara-secretos", progressNote: "Resuelto: el heredero era Tom Ryddle, no Hagrid ni Harry." }, { key: "horrocruxes", progressNote: "Primer Horrocrux destruido, aunque nadie sabe todavía qué son en realidad." }],
    world: ["basilisco"],
  },
  {
    title: "La libertad de Dobby",
    content:
      "Harry engaña a Lucius Malfoy para que le entregue a Dobby un calcetín escondido en el diario, liberándolo de la servidumbre de los Malfoy para siempre.",
    inWorldTime: "junio, segundo año",
    characters: [
      { key: "dobby", arcNote: "Obtiene la libertad gracias a la astucia de Harry, sellando su devoción hacia él." },
      { key: "lucius", arcNote: "Humillado al perder tanto al elfo como el plan del diario." },
      { key: "harry" },
    ],
  },
];

const SCENES_B3: SceneDef[] = [
  {
    title: "La tía Marge y la huida de Harry",
    content:
      "Harry infla accidentalmente (con magia involuntaria) a su insoportable tía Marge tras un insulto a sus padres, y huye de Privet Drive de madrugada, temiendo la expulsión.",
    inWorldTime: "verano antes de tercer año",
    characters: [{ key: "harry" }],
  },
  {
    title: "El Autobús Noctámbulo y el Caldero Chorreante",
    content:
      "Harry escapa en el Autobús Noctámbulo y descubre, alarmado, que todo el mundo mágico habla de la fuga de Sirius Black, un peligroso mortífago que se cree busca matarlo.",
    inWorldTime: "verano antes de tercer año",
    characters: [{ key: "harry" }, { key: "sirius", arcNote: "Su fuga de Azkaban lo presenta al mundo (y a Harry) como el villano equivocado." }],
    threads: [{ key: "inocencia-sirius", progressNote: "Sirius escapa de Azkaban, aparentemente para cazar a Harry." }],
  },
  {
    title: "Los dementores en el expreso",
    content:
      "Dementores abordan el Expreso de Hogwarts buscando a Sirius Black; Harry se desmaya al revivir la muerte de su madre, y el profesor Lupin lo rescata con un hechizo Patronus.",
    inWorldTime: "1 de septiembre, tercer año",
    characters: [{ key: "harry", arcNote: "Confronta por primera vez el recuerdo directo de la muerte de Lily." }, { key: "lupin" }],
    themes: ["muerte"],
  },
  {
    title: "Clases con Lupin y el Boggart",
    content:
      "El profesor Lupin enseña al trío a enfrentar un boggart; el miedo más profundo de Harry resulta ser un dementor, no Voldemort, algo que Lupin encuentra revelador.",
    inWorldTime: "otoño, tercer año",
    characters: [{ key: "harry" }, { key: "lupin", arcNote: "Empieza a ganarse la confianza de Harry como el mejor profesor que ha tenido." }],
  },
  {
    title: "Hogsmeade y el Mapa del Merodeador",
    content:
      "Fred y George le regalan a Harry el Mapa del Merodeador, robado años atrás, permitiéndole colarse en secreto a Hogsmeade sin saber que sus propios padres ayudaron a crearlo.",
    inWorldTime: "otoño, tercer año",
    characters: [{ key: "harry" }, { key: "fred" }, { key: "george" }],
    world: ["mapa-merodeador"],
  },
  {
    title: "Buckbeak y Hagrid",
    content:
      "Hagrid, ahora profesor de Cuidado de Criaturas Mágicas, presenta al hipogrifo Buckbeak; tras un incidente con Draco, el Ministerio condena al animal a muerte, para consternación de Hagrid.",
    inWorldTime: "invierno, tercer año",
    characters: [{ key: "hagrid", arcNote: "Su primer gran desafío como profesor, y su fe ciega en las criaturas que ama." }, { key: "draco" }, { key: "hermione" }],
  },
  {
    title: "Sirius Black es visto: la persecución",
    content:
      "Sirius es avistado varias veces dentro del castillo; Ron descubre que su rata Scabbers ha desaparecido, sin saber que Sirius perseguía en realidad a la rata, no a Harry.",
    inWorldTime: "primavera, tercer año",
    characters: [{ key: "sirius" }, { key: "ron", arcNote: "Pierde, sin saberlo aún, a su mascota de años: en realidad Peter Pettigrew disfrazado." }],
    threads: [{ key: "inocencia-sirius" }],
  },
  {
    title: "La Casa de los Gritos: la verdad sobre Pettigrew y Sirius",
    content:
      "Sirius y Lupin revelan la verdad: Pettigrew (Scabbers) traicionó a los Potter y sigue vivo; Sirius es inocente. Snape los interrumpe, convencido de que Sirius quiere matar a Harry.",
    inWorldTime: "primavera, tercer año",
    characters: [
      { key: "harry", arcNote: "Descubre que su padrino es inocente y que un traidor vivió doce años bajo su propia mesa." },
      { key: "sirius", arcNote: "Por fin puede contar su versión de la historia, doce años después." },
      { key: "lupin" },
      { key: "pettigrew", arcNote: "Descubierto, suplica por su vida apelando a la vieja amistad de los Merodeadores." },
      { key: "snape", arcNote: "Su odio hacia James lo ciega ante la verdad frente a sus ojos." },
    ],
    themes: ["identidad"],
    threads: [{ key: "inocencia-sirius", progressNote: "La verdad sale a la luz, aunque Pettigrew escapa antes de poder ser juzgado." }],
  },
  {
    title: "El Giratiempo y el rescate de Buckbeak y Sirius",
    content:
      "Dumbledore sugiere a Hermione usar en secreto su Giratiempo; ella y Harry retroceden en el tiempo, salvan a Buckbeak de la ejecución y ayudan a Sirius a escapar volando antes de que los dementores lo atrapen.",
    inWorldTime: "primavera, tercer año",
    characters: [
      { key: "hermione", arcNote: "Rompe sus propias reglas sobre el tiempo por lealtad a sus amigos." },
      { key: "harry", arcNote: "Produce un Patronus corpóreo (un ciervo) al creer, por un instante, que es su padre quien lo salva." },
      { key: "sirius" },
      { key: "dumbledore" },
    ],
    themes: ["amistad", "identidad"],
    threads: [{ key: "inocencia-sirius", progressNote: "Sirius escapa de una ejecución injusta, aunque sigue siendo un fugitivo para el resto del mundo." }],
    world: ["giratiempo"],
  },
];

const SCENES_B4: SceneDef[] = [
  {
    title: "La Copa Mundial de Quidditch y la Marca Tenebrosa",
    content:
      "Tras la final de la Copa Mundial, mortífagos enmascarados aterrorizan el campamento y alguien invoca la Marca Tenebrosa, sembrando el pánico: la primera señal pública de que Voldemort sigue teniendo apoyo.",
    inWorldTime: "verano antes de cuarto año",
    characters: [{ key: "harry" }, { key: "ron" }, { key: "hermione" }, { key: "arthur" }],
    threads: [{ key: "ascenso-caida", progressNote: "Primera señal pública de que quedan mortífagos leales dispuestos a mostrarse." }],
  },
  {
    title: "El Torneo de los Tres Magos y el cáliz de fuego",
    content:
      "Hogwarts recibe a Beauxbatons y Durmstrang para el Torneo de los Tres Magos; el Cáliz de Fuego escupe, imposiblemente, un cuarto nombre además de los tres campeones: Harry Potter.",
    inWorldTime: "octubre, cuarto año",
    characters: [
      { key: "harry", arcNote: "Entra en un torneo peligroso sin haberlo pedido, sospechoso ante toda la escuela." },
      { key: "cedric" },
      { key: "fleur" },
      { key: "krum" },
      { key: "ron", arcNote: "Su envidia hacia Harry sale a la superficie, dañando temporalmente su amistad." },
      { key: "dumbledore" },
    ],
    themes: ["identidad"],
    threads: [{ key: "torneo" }],
  },
  {
    title: "La primera prueba: los dragones",
    content:
      "Harry, ayudado por un consejo anónimo de Moody, usa su escoba para enfrentar a un colacuerno húngaro y recuperar un huevo de oro con la primera pista del torneo.",
    inWorldTime: "noviembre, cuarto año",
    characters: [{ key: "harry" }, { key: "moody" }, { key: "hagrid" }],
    threads: [{ key: "torneo" }],
  },
  {
    title: "El Baile de Navidad",
    content:
      "Harry y Ron llegan sin pareja adecuada al Baile de Navidad, mientras Hermione asiste radiante junto a Viktor Krum, revelando fricciones sentimentales dentro del trío.",
    inWorldTime: "25 de diciembre, cuarto año",
    characters: [
      { key: "hermione", arcNote: "Se muestra por primera vez como algo más que 'la chica de los libros' ante todo Hogwarts." },
      { key: "ron", arcNote: "Sus celos hacia Krum revelan sentimientos que ni él mismo reconoce todavía." },
      { key: "krum" },
      { key: "harry" },
      { key: "fleur" },
    ],
  },
  {
    title: "La segunda prueba: el lago negro",
    content:
      "Harry rescata no solo a Ron (lo que 'más extrañaría') sino también a la hermana pequeña de Fleur, ganando puntos por 'valentía moral excepcional' aunque llegue de último en tiempo.",
    inWorldTime: "febrero, cuarto año",
    characters: [{ key: "harry", arcNote: "Su instinto de proteger a otros pesa más que ganar la prueba." }, { key: "ron" }, { key: "fleur" }],
    themes: ["sacrificio"],
    threads: [{ key: "torneo" }],
  },
  {
    title: "La tercera prueba: el laberinto",
    content:
      "En el laberinto final, Harry y Cedric deciden tomar juntos el trofeo como empate; el trofeo resulta ser un traslador que los transporta a un cementerio, no a la victoria.",
    inWorldTime: "junio, cuarto año",
    characters: [
      { key: "harry", arcNote: "Su decisión de compartir la victoria con Cedric refleja su carácter, en contraste con Voldemort." },
      { key: "cedric" },
    ],
    themes: ["amistad"],
    threads: [{ key: "torneo" }],
  },
  {
    title: "El traslador al cementerio y la muerte de Cedric",
    content:
      "En el cementerio de los Ryddle, Peter Pettigrew mata a Cedric con una maldición asesina por orden de Voldemort, en un abrir y cerrar de ojos, por ser 'el repuesto' innecesario.",
    inWorldTime: "junio, cuarto año",
    characters: [
      { key: "cedric", arcNote: "Muere sin haber hecho nada malo, la primera muerte sin sentido que Harry presencia de cerca." },
      { key: "pettigrew", arcNote: "Ejecuta la orden sin dudar, demostrando de nuevo su falta de coraje moral." },
      { key: "voldemort" },
    ],
    themes: ["muerte", "sacrificio"],
    threads: [{ key: "ascenso-caida" }],
  },
  {
    title: "El renacimiento de Voldemort",
    content:
      "Usando la sangre de Harry, un hueso de su padre y la mano cortada de Pettigrew, Voldemort recupera un cuerpo propio y convoca a sus mortífagos para anunciar su regreso.",
    inWorldTime: "junio, cuarto año",
    characters: [
      { key: "voldemort", arcNote: "Recupera un cuerpo físico tras trece años reducido a un espíritu." },
      { key: "pettigrew", arcNote: "Sacrifica su propia mano por Voldemort, ganándose (temporalmente) su favor." },
      { key: "harry", arcNote: "Se enfrenta a Voldemort cara a cara por primera vez desde bebé." },
      { key: "lucius" },
      { key: "bellatrix" },
    ],
    themes: ["poder"],
    threads: [{ key: "ascenso-caida", progressNote: "Voldemort recupera un cuerpo físico y reúne de nuevo a sus mortífagos." }],
  },
  {
    title: "El regreso con el cuerpo de Cedric y la negación de Fudge",
    content:
      "Harry regresa vía traslador con el cuerpo de Cedric y la noticia del regreso de Voldemort; el Ministro Fudge se niega a creerlo, sembrando la negación oficial que definirá el año siguiente.",
    inWorldTime: "junio, cuarto año",
    characters: [{ key: "harry", arcNote: "Es la primera vez que un adulto en el poder decide no creerle." }, { key: "dumbledore" }, { key: "moody" }],
    themes: ["poder"],
    threads: [{ key: "ascenso-caida" }, { key: "orden-fenix" }],
  },
];

const SCENES_B5: SceneDef[] = [
  {
    title: "Los dementores en Privet Drive",
    content:
      "Dementores atacan a Harry y a su primo Dudley en Privet Drive; Harry los repele con un Patronus, pero es acusado por el Ministerio de usar magia fuera de la escuela, negando el ataque.",
    inWorldTime: "verano antes de quinto año",
    characters: [{ key: "harry", arcNote: "Vive en carne propia la negación oficial: el Ministerio prefiere culparlo antes que admitir el peligro." }],
    themes: ["poder"],
  },
  {
    title: "Grimmauld Place y la Orden del Fénix",
    content:
      "Harry es llevado al cuartel secreto de la Orden del Fénix en la casa de Sirius; descubre que la organización trabaja en secreto contra Voldemort mientras el Ministerio lo niega todo.",
    inWorldTime: "verano, antes de quinto año",
    characters: [{ key: "harry" }, { key: "sirius", arcNote: "Se siente atrapado en la casa que odia, útil solo como anfitrión, no como combatiente." }, { key: "lupin" }, { key: "moody" }, { key: "molly" }, { key: "arthur" }],
    world: ["grimmauld", "orden-fenix-org"],
  },
  {
    title: "El juicio de Harry en el Ministerio",
    content:
      "El Ministerio somete a Harry a un juicio disciplinario por defenderse de los dementores; gracias al testimonio de Dumbledore, es absuelto por escaso margen.",
    inWorldTime: "agosto, antes de quinto año",
    characters: [{ key: "harry" }, { key: "dumbledore", arcNote: "Interviene públicamente por primera vez en defensa abierta de Harry." }],
    world: ["ministerio"],
  },
  {
    title: "Umbridge toma el control de Hogwarts",
    content:
      "Dolores Umbridge, impuesta por el Ministerio como profesora de Defensa, prohíbe la práctica de hechizos y poco a poco se convierte en Alta Inquisidora, socavando la autoridad de Dumbledore.",
    inWorldTime: "septiembre, quinto año",
    characters: [{ key: "umbridge", arcNote: "Impone su ideología de negación oficial con crueldad burocrática." }, { key: "mcgonagall", arcNote: "Ve erosionada su autoridad sin poder impedirlo abiertamente." }, { key: "harry" }],
    themes: ["poder"],
    world: ["ministerio", "hogwarts"],
  },
  {
    title: "El Ejército de Dumbledore",
    content:
      "Harry, presionado por Hermione y Ron, acepta enseñar Defensa Contra las Artes Oscuras en secreto a un grupo de alumnos, formando el Ejército de Dumbledore.",
    inWorldTime: "otoño, quinto año",
    characters: [
      { key: "harry", arcNote: "Descubre que puede ser un líder, no solo 'el niño que sobrevivió'." },
      { key: "hermione" }, { key: "ron" }, { key: "neville", arcNote: "Encuentra en el ED el primer espacio donde puede destacar." },
      { key: "ginny", arcNote: "Demuestra un talento y una seguridad que sorprende incluso a Harry." },
      { key: "luna" },
    ],
    themes: ["amistad", "identidad"],
    threads: [{ key: "orden-fenix" }],
  },
  {
    title: "Visiones a través de la conexión con Voldemort",
    content:
      "Harry empieza a tener visiones a través de la mente de Voldemort, incluyendo el ataque de la serpiente Nagini contra el señor Weasley, que le salva la vida a Arthur al alertar a tiempo.",
    inWorldTime: "invierno, quinto año",
    characters: [{ key: "harry", arcNote: "Su conexión con Voldemort empieza a asustarlo, temiendo convertirse en un arma." }, { key: "voldemort" }, { key: "arthur" }],
    themes: ["identidad"],
  },
  {
    title: "La expulsión de Dumbledore y el escape de Buckbeak",
    content:
      "Umbridge, tras descubrir el Ejército de Dumbledore, intenta arrestar a Dumbledore; él escapa volando sobre Fawkes, dejando a Umbridge instalada como directora de Hogwarts.",
    inWorldTime: "primavera, quinto año",
    characters: [{ key: "dumbledore", arcNote: "Elige el exilio antes que dejarse capturar, confiando en que Harry puede resistir sin él." }, { key: "umbridge" }, { key: "mcgonagall" }],
    themes: ["poder"],
  },
  {
    title: "El viaje al Departamento de Misterios",
    content:
      "Creyendo (por una visión implantada por Voldemort) que Sirius está siendo torturado, Harry lleva al Ejército de Dumbledore al Ministerio, cayendo en una trampa tendida por los mortífagos.",
    inWorldTime: "junio, quinto año",
    characters: [
      { key: "harry", arcNote: "Su impulsividad y su miedo a perder a Sirius lo llevan directo a una trampa." },
      { key: "hermione" }, { key: "ron" }, { key: "neville" }, { key: "luna" }, { key: "ginny" },
    ],
    themes: ["amistad"],
    world: ["ministerio"],
  },
  {
    title: "La batalla en el Ministerio y la muerte de Sirius",
    content:
      "En la batalla que sigue, Bellatrix Lestrange mata a Sirius, que cae a través del Velo; Dumbledore llega a tiempo para enfrentar a Voldemort directamente, revelando su regreso ante todo el Ministerio.",
    inWorldTime: "junio, quinto año",
    characters: [
      { key: "sirius", arcNote: "Muere protegiendo a Harry, tras apenas un año sintiéndose de nuevo útil y libre." },
      { key: "bellatrix" },
      { key: "harry", arcNote: "Su primera pérdida irreversible de alguien que amaba como familia." },
      { key: "voldemort" }, { key: "dumbledore" },
    ],
    themes: ["muerte", "sacrificio"],
    threads: [{ key: "ascenso-caida", progressNote: "El Ministerio finalmente admite, ante testigos irrefutables, que Voldemort ha regresado." }, { key: "orden-fenix" }],
  },
];

const SCENES_B6: SceneDef[] = [
  {
    title: "Dumbledore recluta a Slughorn",
    content:
      "Dumbledore convence al retirado profesor Slughorn de volver a enseñar Pociones en Hogwarts, con el objetivo oculto de que confíe en Harry lo suficiente como para revelarle un recuerdo clave.",
    inWorldTime: "verano antes de sexto año",
    characters: [{ key: "dumbledore", arcNote: "Empieza, por fin, a incluir a Harry directamente en la estrategia contra Voldemort." }, { key: "slughorn" }, { key: "harry" }],
    threads: [{ key: "horrocruxes" }],
  },
  {
    title: "El Príncipe Mestizo",
    content:
      "Harry hereda un libro de Pociones usado, anotado por un misterioso 'Príncipe Mestizo' cuyos trucos lo hacen destacar en clase, sin saber que las anotaciones son de un joven Severus Snape.",
    inWorldTime: "otoño, sexto año",
    characters: [{ key: "harry" }, { key: "snape" }],
  },
  {
    title: "Los recuerdos de Tom Ryddle en el Pensadero",
    content:
      "Dumbledore y Harry revisan juntos, en el Pensadero, recuerdos de la infancia de Tom Ryddle: el orfanato, la visita de Dumbledore y la apertura de la Cámara de los Secretos.",
    inWorldTime: "otoño-invierno, sexto año",
    characters: [{ key: "dumbledore" }, { key: "harry", arcNote: "Empieza a entender a Voldemort no como un monstruo abstracto, sino como una elección humana." }, { key: "voldemort" }],
    themes: ["identidad"],
    threads: [{ key: "horrocruxes" }],
  },
  {
    title: "El amor de Ron y el Felix Felicis",
    content:
      "Ron, envenenado accidentalmente por una poción de amor destinada a él, sobrevive gracias a la rápida intervención de Slughorn y Harry, mientras su relación con Hermione se tensa por celos cruzados.",
    inWorldTime: "invierno, sexto año",
    characters: [{ key: "ron", arcNote: "Su cercanía con la muerte pone en perspectiva lo que realmente le importa." }, { key: "hermione", arcNote: "Sus celos hacia Ron revelan por fin sentimientos que llevaba años negando." }, { key: "slughorn" }],
    themes: ["amistad"],
  },
  {
    title: "El recuerdo modificado de Slughorn",
    content:
      "Usando Felix Felicis, Harry logra que Slughorn le entregue el recuerdo real (no el modificado) de la conversación en la que un joven Voldemort le preguntó sobre dividir el alma en siete partes.",
    inWorldTime: "primavera, sexto año",
    characters: [{ key: "slughorn", arcNote: "Finalmente enfrenta la culpa que ocultó durante décadas." }, { key: "harry" }, { key: "voldemort" }],
    themes: ["redencion"],
    threads: [{ key: "horrocruxes", progressNote: "Se confirma que Voldemort dividió su alma en siete Horrocruxes." }],
  },
  {
    title: "Draco y el armario evanescente",
    content:
      "Draco, presionado por Voldemort para matar a Dumbledore como castigo a su familia, repara en secreto un armario evanescente que permitiría a los mortífagos entrar a Hogwarts.",
    inWorldTime: "durante todo el sexto año",
    characters: [{ key: "draco", arcNote: "Cargar con una misión que no quiere lo está destrozando por dentro." }, { key: "lucius" }, { key: "voldemort" }],
    themes: ["identidad"],
  },
  {
    title: "La cueva y el falso Horrocrux",
    content:
      "Dumbledore y Harry viajan a una cueva costera para recuperar un Horrocrux; Dumbledore bebe una poción torturadora para superar sus defensas, y Harry descubre después que el guardapelo recuperado es falso.",
    inWorldTime: "junio, sexto año",
    characters: [{ key: "dumbledore", arcNote: "Se debilita gravemente, dejando a Harry solo frente a lo que viene." }, { key: "harry", arcNote: "Sostiene solo, por primera vez, el peso de proteger a Dumbledore." }],
    themes: ["sacrificio"],
    threads: [{ key: "horrocruxes", progressNote: "Descubren que alguien más (R.A.B.) ya sustrajo el Horrocrux real antes que ellos." }],
  },
  {
    title: "La Torre de Astronomía: la muerte de Dumbledore",
    content:
      "Draco desarma a Dumbledore en la Torre de Astronomía pero no logra matarlo; Snape llega y lanza el maleficio asesino él mismo, cumpliendo un pacto que Dumbledore había pedido de antemano.",
    inWorldTime: "junio, sexto año",
    characters: [
      { key: "dumbledore", arcNote: "Elige morir en sus propios términos, protegiendo tanto a Draco como el secreto de Snape." },
      { key: "draco", arcNote: "Es incapaz, en el último momento, de convertirse en un asesino." },
      { key: "snape", arcNote: "Cumple la orden más difícil de su vida como espía, sacrificando su reputación para siempre." },
      { key: "harry", arcNote: "Presencia impotente la muerte de su mentor, sin entender aún la verdad de Snape." },
    ],
    themes: ["muerte", "sacrificio", "redencion"],
    threads: [{ key: "ascenso-caida" }],
    world: ["mortifagos"],
  },
  {
    title: "El funeral de Dumbledore y el plan de los Horrocruxes",
    content:
      "Tras el funeral de Dumbledore, Harry decide no regresar a Hogwarts para séptimo año: junto a Ron y Hermione, partirá a buscar y destruir los Horrocruxes restantes de Voldemort.",
    inWorldTime: "junio, sexto año",
    characters: [{ key: "harry", arcNote: "Asume, por decisión propia, la misión que Dumbledore dejó incompleta." }, { key: "ron" }, { key: "hermione" }, { key: "ginny" }],
    themes: ["amistad", "sacrificio"],
    threads: [{ key: "horrocruxes" }, { key: "ascenso-caida" }],
  },
];

const SCENES_B7: SceneDef[] = [
  {
    title: "La huida de Privet Drive y la Batalla de los Siete Potter",
    content:
      "La Orden del Fénix escolta a Harry fuera de Privet Drive usando Poción Multijugos para crear siete señuelos; los mortífagos atacan en el aire, y George pierde una oreja mientras Hedwig muere protegiendo a Harry.",
    inWorldTime: "finales de julio",
    characters: [
      { key: "harry", arcNote: "La guerra deja de ser abstracta: sus amigos empiezan a pagar un precio real por protegerlo." },
      { key: "george", arcNote: "Pierde una oreja, un primer aviso de lo que la guerra le costará." },
      { key: "moody", arcNote: "Muere en la emboscada, una pérdida silenciosa entre tantas otras." },
      { key: "voldemort" },
    ],
    themes: ["sacrificio"],
    threads: [{ key: "ascenso-caida" }],
  },
  {
    title: "La boda de Bill y Fleur, interrumpida",
    content:
      "En medio de la celebración de la boda de Bill y Fleur, llega la noticia de la caída del Ministerio en manos de Voldemort; el trío huye de inmediato para iniciar su cacería de Horrocruxes.",
    inWorldTime: "principios de agosto",
    characters: [{ key: "bill" }, { key: "fleur", arcNote: "Su boda, pensada como un respiro de alegría, marca en realidad el inicio abierto de la guerra." }, { key: "harry" }, { key: "ron" }, { key: "hermione" }],
    themes: ["poder"],
  },
  {
    title: "El Ministerio infiltrado y el guardapelo Horrocrux",
    content:
      "Disfrazados con Poción Multijugos, el trío se infiltra en el Ministerio (ahora controlado por Voldemort) y recupera el guardapelo Horrocrux de Dolores Umbridge, quien lo había robado a su vez.",
    inWorldTime: "agosto-septiembre",
    characters: [{ key: "harry" }, { key: "hermione", arcNote: "Su planificación meticulosa hace posible el robo bajo la nariz del régimen." }, { key: "ron" }, { key: "umbridge" }],
    threads: [{ key: "horrocruxes", progressNote: "Recuperan el guardapelo, aunque no logran destruirlo de inmediato." }],
    world: ["ministerio"],
  },
  {
    title: "El cuento de Beedle el Bardo y las Reliquias de la Muerte",
    content:
      "Durante meses de acampada errante y tensión creciente, Hermione descubre en un libro de cuentos infantiles la leyenda de las Reliquias de la Muerte, que Harry empieza a relacionar con Dumbledore y Grindelwald.",
    inWorldTime: "otoño-invierno",
    characters: [{ key: "hermione" }, { key: "harry", arcNote: "Empieza a sentirse tentado por el poder de las Reliquias, distrayéndose de la misión de los Horrocruxes." }, { key: "ron", arcNote: "Su frustración por la falta de progreso lo lleva a abandonar temporalmente a sus amigos." }],
    themes: ["identidad", "poder"],
    threads: [{ key: "reliquias" }],
  },
  {
    title: "Capturados por los Carroñeros y Malfoy Manor",
    content:
      "Cazadores de recompensas capturan al trío y los llevan a la Mansión Malfoy; Bellatrix tortura a Hermione mientras Dobby, junto a Sirius' viejo elfo, ayuda a rescatarlos a todos, muriendo en el proceso.",
    inWorldTime: "invierno-primavera",
    characters: [
      { key: "hermione", arcNote: "Sobrevive a la tortura de Bellatrix sin revelar la verdad sobre la espada de Gryffindor." },
      { key: "bellatrix" }, { key: "draco", arcNote: "Titubea de nuevo al tener que identificar a Harry frente a su familia." }, { key: "lucius" },
      { key: "dobby", arcNote: "Da su vida rescatando a Harry y a sus amigos, en el acto de amor final de un elfo libre." },
      { key: "harry" },
    ],
    themes: ["sacrificio", "prejuicio"],
  },
  {
    title: "Gringotts y el robo de la copa de Hufflepuff",
    content:
      "Disfrazados de nuevo, el trío se infiltra en la bóveda de Bellatrix en Gringotts y roba la copa de Hufflepuff, otro Horrocrux, escapando a lomos de un dragón encadenado en las profundidades del banco.",
    inWorldTime: "primavera",
    characters: [{ key: "harry" }, { key: "ron" }, { key: "hermione" }, { key: "bellatrix" }],
    threads: [{ key: "horrocruxes", progressNote: "Recuperan y destruyen la copa de Hufflepuff, el penúltimo Horrocrux conocido." }],
  },
  {
    title: "La Cámara de los Secretos otra vez",
    content:
      "De vuelta en Hogwarts a través de un pasadizo secreto, el trío se reencuentra con la resistencia estudiantil liderada por Neville y Luna, y Ron guía a Harry y Hermione hasta la Cámara de los Secretos para conseguir colmillos de basilisco, el único material capaz de destruir los Horrocruxes restantes.",
    inWorldTime: "primavera, mayo",
    characters: [
      { key: "neville", arcNote: "Ha asumido, en ausencia de Harry, el liderazgo real de la resistencia de Hogwarts." },
      { key: "luna" }, { key: "ron", arcNote: "Usa su conocimiento pársel aprendido de Harry para abrir la Cámara, ganándose el respeto de Hermione." },
      { key: "hermione" }, { key: "harry" },
    ],
    themes: ["amistad"],
    world: ["basilisco"],
  },
  {
    title: "La Batalla de Hogwarts comienza",
    content:
      "Voldemort exige la rendición de Harry; en su lugar, Hogwarts entero se prepara para la batalla final, con la Orden del Fénix, profesores, alumnos y hasta criaturas mágicas defendiendo el castillo.",
    inWorldTime: "1-2 de mayo",
    characters: [
      { key: "mcgonagall", arcNote: "Lidera abiertamente la defensa armada del castillo que juró proteger." },
      { key: "molly", arcNote: "Se prepara, por primera vez, para luchar ella misma en primera línea." },
      { key: "harry" }, { key: "voldemort" }, { key: "neville" }, { key: "luna" },
    ],
    themes: ["amistad", "poder"],
    threads: [{ key: "ascenso-caida" }, { key: "orden-fenix" }],
    world: ["hogwarts", "mortifagos"],
  },
  {
    title: "La muerte de Snape y sus recuerdos",
    content:
      "Voldemort mata a Snape, creyendo erróneamente que así se vuelve dueño absoluto de la Varita de Saúco; con sus últimas fuerzas, Snape entrega a Harry sus recuerdos completos en lágrimas plateadas.",
    inWorldTime: "2 de mayo, de madrugada",
    characters: [
      { key: "snape", arcNote: "Muere entregando la verdad completa que ocultó toda su vida: todo fue, siempre, por amor a Lily." },
      { key: "voldemort" }, { key: "harry", arcNote: "Descubre, de golpe, quién fue realmente Snape." },
    ],
    themes: ["redencion", "muerte"],
    threads: [{ key: "reliquias" }],
    world: ["reliquias"],
  },
  {
    title: "El sacrificio de Harry en el Bosque Prohibido",
    content:
      "Al ver en los recuerdos de Snape que él mismo es, sin saberlo, el último Horrocrux, Harry camina hacia el Bosque Prohibido para entregarse a Voldemort sin luchar, aceptando su propia muerte.",
    inWorldTime: "2 de mayo, amanecer",
    characters: [
      { key: "harry", arcNote: "Elige voluntariamente la muerte para proteger a los demás, cerrando el círculo abierto por el sacrificio de su madre." },
      { key: "voldemort" }, { key: "dumbledore" }, { key: "lily" }, { key: "james" }, { key: "sirius" }, { key: "lupin" },
    ],
    themes: ["sacrificio", "muerte", "amor-protector"],
    threads: [{ key: "horrocruxes", progressNote: "El fragmento de alma dentro de Harry es destruido sin matar a Harry mismo." }, { key: "reliquias" }],
    world: ["bosque-prohibido", "reliquias"],
  },
  {
    title: "La derrota final de Voldemort",
    content:
      "De vuelta en el campo de batalla (habiendo sobrevivido gracias a la protección de sangre heredada de su madre), Harry se enfrenta a Voldemort en duelo final; el maleficio asesino de Voldemort se vuelve contra él mismo, pues la verdadera lealtad de la Varita de Saúco nunca fue suya.",
    inWorldTime: "2 de mayo, mañana",
    characters: [
      { key: "harry", arcNote: "Vence no por buscar el poder de las Reliquias, sino por renunciar a él; se convierte en 'maestro de la muerte' precisamente al no temerla." },
      { key: "voldemort", arcNote: "Muere exactamente como vivió: negando hasta el final la posibilidad de la muerte y del amor." },
      { key: "ron" }, { key: "hermione" }, { key: "ginny" }, { key: "neville" }, { key: "mcgonagall" },
    ],
    themes: ["sacrificio", "muerte", "identidad", "redencion"],
    threads: [{ key: "ascenso-caida", progressNote: "Voldemort es derrotado definitivamente; termina la guerra." }, { key: "reliquias", progressNote: "Harry elige no quedarse con la Varita de Saúco, rompiendo el ciclo de codicia por las Reliquias." }],
    world: ["reliquias"],
  },
];

async function main() {
  await prisma.story.deleteMany({ where: { title: "Harry Potter" } });

  const story = await prisma.story.create({
    data: {
      title: "Harry Potter",
      description:
        "Saga completa de siete novelas: la historia de Harry Potter, el niño que sobrevivió, y su lucha contra Lord Voldemort a lo largo de sus años en Hogwarts. Cargada como historia de prueba para estresar la aplicación con un volumen de datos real.",
    },
  });
  const storyId = story.id;
  console.log("Story creada:", storyId);

  // ---------------------------------------------------------------------
  // ACTOS (uno por libro)
  // ---------------------------------------------------------------------
  const bookDefs = [
    {
      key: "b1",
      title: "Libro 1: La Piedra Filosofal",
      description:
        "Harry descubre que es un mago, llega a Hogwarts, hace sus primeros amigos y enemigos, y se enfrenta por primera vez a la sombra de Voldemort.",
    },
    {
      key: "b2",
      title: "Libro 2: La Cámara de los Secretos",
      description:
        "Un misterioso diario y una serie de petrificaciones revelan la historia de Tom Ryddle y el heredero de Slytherin.",
    },
    {
      key: "b3",
      title: "Libro 3: El Prisionero de Azkaban",
      description:
        "Sirius Black escapa de Azkaban y parece cazar a Harry, mientras la verdad sobre los Merodeadores sale a la luz.",
    },
    {
      key: "b4",
      title: "Libro 4: El Cáliz de Fuego",
      description:
        "El Torneo de los Tres Magos culmina en la muerte de Cedric Diggory y el regreso físico de Lord Voldemort.",
    },
    {
      key: "b5",
      title: "Libro 5: La Orden del Fénix",
      description:
        "El Ministerio niega el regreso de Voldemort, Umbridge toma Hogwarts y Harry forma el Ejército de Dumbledore.",
    },
    {
      key: "b6",
      title: "Libro 6: El Misterio del Príncipe",
      description:
        "Dumbledore y Harry investigan el pasado de Voldemort en busca de sus Horrocruxes, hasta la muerte de Dumbledore.",
    },
    {
      key: "b7",
      title: "Libro 7: Las Reliquias de la Muerte",
      description:
        "La cacería final de los Horrocruxes restantes desemboca en la Batalla de Hogwarts y la caída definitiva de Voldemort.",
    },
  ] as const;

  const actId: Record<string, string> = {};
  for (let i = 0; i < bookDefs.length; i++) {
    const b = bookDefs[i];
    const act = await prisma.act.create({
      data: {
        storyId,
        title: b.title,
        description: b.description,
        position: pos(i + 1),
      },
    });
    actId[b.key] = act.id;
  }
  console.log("Actos (libros) creados:", Object.keys(actId).length);

  // ---------------------------------------------------------------------
  // PERSONAJES
  // ---------------------------------------------------------------------
  type CharDef = {
    key: string;
    name: string;
    description: string;
    want?: string;
    secretDesire?: string;
    need?: string;
    wound?: string;
    arcChange?: string;
  };

  const charDefs: CharDef[] = [
    {
      key: "harry",
      name: "Harry Potter",
      description:
        "El niño que sobrevivió al maleficio asesino de Lord Voldemort de bebé, quedando con una cicatriz en forma de rayo. Criado sin cariño por sus tíos muggles, los Dursley, descubre a los once años que es un mago y entra a Hogwarts, donde se revela como el símbolo involuntario de la resistencia contra Voldemort.",
      want: "Quiere pertenecer a un lugar, tener una familia y ser un chico normal, no 'el niño que sobrevivió'.",
      secretDesire:
        "En el fondo anhela el amor de unos padres que nunca conoció, y a veces desea el poder y el respeto que le da su fama, aunque lo niegue.",
      need: "Necesita aceptar que su valor no viene de la profecía ni de su fama, sino de las decisiones que toma.",
      wound:
        "El asesinato de sus padres y una infancia de abandono emocional con los Dursley, que le enseñó a no esperar afecto de quienes deberían dárselo.",
      arcChange:
        "Pasa de un niño que solo quiere sobrevivir y encajar a un joven que elige voluntariamente sacrificarse por otros, entendiendo que el amor y la elección pesan más que cualquier poder o profecía.",
    },
    {
      key: "ron",
      name: "Ron Weasley",
      description:
        "Mejor amigo de Harry desde el primer día en el Expreso de Hogwarts. El menor de los hijos varones Weasley, vive a la sombra de sus hermanos mayores y de la fama de su mejor amigo.",
      want: "Quiere destacar por mérito propio, no como 'el amigo de Harry Potter' ni como otro Weasley más.",
      secretDesire:
        "En secreto teme no ser lo bastante bueno y anhela ser visto como el más valioso de los tres, no el tercero en discordia.",
      need: "Necesita confiar en su propio valor sin medirse constantemente contra Harry o sus hermanos.",
      wound:
        "Crecer en una familia numerosa y sin mucho dinero, siempre heredando túnicas y varitas usadas, le dejó una inseguridad profunda sobre su propio valor.",
      arcChange:
        "Aprende que la lealtad y el coraje no necesitan aplausos; su decisión de volver tras abandonar a Harry y Hermione marca el momento en que deja de medirse contra ellos.",
    },
    {
      key: "hermione",
      name: "Hermione Granger",
      description:
        "Bruja nacida de padres muggles, la más brillante de su generación en Hogwarts. Se une a Harry y Ron tras el incidente del troll y se convierte en el ancla racional del trío.",
      want: "Quiere demostrar, a través del estudio y las reglas, que merece su lugar en el mundo mágico pese a ser hija de muggles.",
      secretDesire: "En el fondo desea ser aceptada y querida por quien es, no solo admirada por lo que sabe.",
      need: "Necesita aprender que a veces las reglas y el conocimiento no bastan; hay momentos que exigen intuición, lealtad y riesgo.",
      wound:
        "El desprecio de sangre pura de magos como Draco Malfoy, que la llama 'sangre sucia', la marca profundamente pese a su seguridad aparente.",
      arcChange:
        "De una alumna obsesionada con las reglas pasa a romperlas deliberadamente cuando lo cree correcto, priorizando la lealtad a sus amigos y sus principios sobre la autoridad.",
    },
    {
      key: "dumbledore",
      name: "Albus Dumbledore",
      description:
        "Director de Hogwarts, considerado el mago más poderoso y sabio de su tiempo. Guía a Harry a distancia, revelando información solo cuando cree que está listo.",
      want: "Quiere derrotar a Voldemort definitivamente y proteger a sus alumnos, en especial a Harry.",
      secretDesire:
        "En el fondo busca redimirse de su propia juventud, cuando junto a Grindelwald soñó con dominar a los muggles 'por el bien mayor'.",
      need: "Necesita confiar en Harry con la verdad completa antes de que sea demasiado tarde, en vez de protegerlo mediante secretos.",
      wound:
        "La muerte de su hermana Ariana, causada en parte por su propia ambición juvenil y el duelo con Grindelwald, lo persigue toda su vida.",
      arcChange:
        "Pasa de manipular los eventos desde las sombras 'por el bien mayor' a admitir ante Harry sus errores pasados, ganando una honestidad que le costó toda una vida.",
    },
    {
      key: "snape",
      name: "Severus Snape",
      description:
        "Profesor de Pociones (y luego Defensa Contra las Artes Oscuras) en Hogwarts, frío y aparentemente cruel con Harry. Antiguo mortífago que se convirtió en espía doble para Dumbledore.",
      want: "Externamente quiere el puesto de profesor de Defensa Contra las Artes Oscuras y respeto como mago oscuro talentoso.",
      secretDesire: "En el fondo lo que realmente quiere es haber protegido a Lily Evans y ser digno de su recuerdo.",
      need: "Necesita perdonarse a sí mismo por su papel en la muerte de Lily, en vez de canalizar esa culpa en resentimiento hacia Harry.",
      wound:
        "Haber compartido la parte de la profecía que llevó a Voldemort a atacar a los Potter, y la muerte de Lily como consecuencia directa.",
      arcChange:
        "De un hombre que oculta su bondad tras crueldad y distancia, muere revelando que toda su vida como espía fue un acto de amor silencioso y sacrificio por Lily y, por extensión, por Harry.",
    },
    {
      key: "voldemort",
      name: "Lord Voldemort (Tom Ryddle)",
      description:
        "El mago tenebroso más temido de su época, antes conocido como Tom Ryddle, un huérfano que descubrió que era el heredero de Salazar Slytherin. Busca la inmortalidad y el dominio absoluto del mundo mágico.",
      want: "Quiere el poder absoluto y la inmortalidad, y borrar cualquier debilidad, incluyendo su propio origen muggle.",
      secretDesire: "En el fondo, aunque lo niega por completo, desea no haber sido nunca el niño débil y no amado del orfanato.",
      need:
        "Necesitaría aceptar su propia mortalidad y su capacidad de amar, pero es precisamente lo que se niega a hacer, y por eso nunca cambia.",
      wound: "Crecer sin amor en un orfanato muggle, avergonzado de su padre muggle que abandonó a su madre bruja.",
      arcChange:
        "A diferencia de los demás personajes, Voldemort es deliberadamente el que NO cambia: fragmenta su alma en Horrocruxes para negar su propia mortalidad, y esa negación termina siendo su derrota.",
    },
    {
      key: "draco",
      name: "Draco Malfoy",
      description:
        "Compañero de Slytherin y rival de Harry desde el primer día, hijo de una familia de magos de sangre pura orgullosos de su linaje.",
      want: "Quiere el orgullo y la aprobación de su padre Lucius, y demostrar la superioridad de su familia.",
      secretDesire: "En el fondo, para el sexto año, solo quiere una salida para él y su familia sin tener que matar a nadie.",
      need: "Necesita separar su identidad de las expectativas de su familia y del ideal de pureza de sangre en el que fue criado.",
      wound:
        "Crecer bajo la sombra de un padre que valora el estatus por encima de todo, y que le enseñó que el amor familiar depende del honor del apellido.",
      arcChange:
        "De un abusón convencido de la superioridad de sangre pura pasa a titubear ante la orden de matar a Dumbledore, mostrando que no tiene el estómago para la crueldad que su familia idealiza.",
    },
    {
      key: "sirius",
      name: "Sirius Black",
      description:
        "Padrino de Harry y mejor amigo de James Potter en Hogwarts, encarcelado injustamente en Azkaban durante doce años acusado de traicionar a los Potter.",
      want: "Quiere limpiar su nombre y ser la figura paterna que Harry nunca tuvo.",
      secretDesire:
        "En el fondo quiere recuperar los años perdidos en Azkaban y volver a sentirse como el joven despreocupado que fue con los Merodeadores.",
      need: "Necesita aprender a ver a Harry como quien es, no solo como una segunda oportunidad de revivir su amistad con James.",
      wound:
        "Doce años injustamente preso en Azkaban por un crimen de Peter Pettigrew, y la culpa de haber sugerido el cambio de Guardián Secreto.",
      arcChange:
        "Pasa de la amargura y la sed de venganza contra Pettigrew a encontrar un propósito renovado cuidando de Harry, aunque su impulsividad termina costándole la vida.",
    },
    {
      key: "lupin",
      name: "Remus Lupin",
      description:
        "Profesor de Defensa Contra las Artes Oscuras en el tercer año de Harry, y antiguo Merodeador. Es un hombre lobo desde la infancia, lo que lo condena al estigma social del mundo mágico.",
      want: "Quiere una vida normal pese a su condición, y ser aceptado sin el estigma de ser un hombre lobo.",
      secretDesire: "En el fondo teme no merecer una familia o una vida estable por lo que es.",
      need: "Necesita aceptar que merece amor y compromiso pese a su condición, en vez de aislarse por miedo a ser una carga.",
      wound: "Ser mordido de niño por Fenrir Greyback, condenándolo a una vida de estigma y aislamiento social.",
      arcChange:
        "De un hombre que se aísla por vergüenza de su condición, aprende a formar una familia propia con Nymphadora Tonks y a luchar abiertamente por un mundo mejor para su hijo.",
    },
    {
      key: "hagrid",
      name: "Rubeus Hagrid",
      description:
        "Guardián de las Llaves y los Terrenos de Hogwarts, semigigante expulsado en su tercer año acusado injustamente de abrir la Cámara de los Secretos. El primero en decirle a Harry que es un mago.",
      want: "Quiere que las criaturas mágicas peligrosas sean vistas con la misma ternura que él les tiene.",
      secretDesire: "En el fondo anhela ser considerado un mago 'completo' pese a haber sido expulsado sin terminar sus estudios.",
      need: "Necesita reconocer que su juicio sobre criaturas peligrosas puede poner en riesgo a otros, sin dejar de confiar en su instinto compasivo.",
      wound:
        "Ser expulsado de Hogwarts injustamente, acusado por algo que en realidad hizo Tom Ryddle, y perder con ello su varita y su lugar formal en el mundo mágico.",
      arcChange:
        "Mantiene su bondad intacta a lo largo de toda la historia, pero aprende (a veces a la fuerza) a moderar su confianza ciega en las criaturas peligrosas que ama.",
    },
    {
      key: "mcgonagall",
      name: "Minerva McGonagall",
      description:
        "Subdirectora de Hogwarts y jefa de la casa Gryffindor, estricta pero profundamente leal a sus alumnos.",
      want: "Quiere mantener Hogwarts como un lugar seguro y justo, pese a la interferencia política del Ministerio.",
      secretDesire: "En el fondo desearía poder proteger a sus alumnos sin las restricciones que le impone su propio cargo.",
      need: "Necesita, en el momento decisivo, anteponer la protección de sus alumnos a la obediencia ciega a la autoridad del Ministerio.",
      wound:
        "Ver cómo la burocracia del Ministerio (con Umbridge) socava su autoridad y pone en riesgo a los alumnos que ha protegido toda su vida.",
      arcChange:
        "Pasa de una defensora estricta de las reglas a liderar abiertamente la resistencia armada de Hogwarts contra Voldemort y el Ministerio corrupto.",
    },
    {
      key: "ginny",
      name: "Ginny Weasley",
      description:
        "La menor y única hija de los Weasley. Posee un carácter fuerte forjado tras haber sido poseída por el diario de Tom Ryddle en su primer año.",
      want: "Quiere ser vista como algo más que 'la hermana pequeña de Ron' o 'la chica que fue poseída'.",
      secretDesire: "En el fondo, durante años, solo desea que Harry Potter la note de verdad.",
      need: "Necesita construir su propia identidad y confianza, independiente del trauma de la Cámara de los Secretos.",
      wound: "Haber sido manipulada y poseída por el diario de Voldemort a los once años, casi muriendo por ello.",
      arcChange:
        "De una niña asustada y silenciada por su propia experiencia pasa a una joven segura, capaz de liderar el Ejército de Dumbledore en ausencia de Harry.",
    },
    {
      key: "neville",
      name: "Neville Longbottom",
      description:
        "Compañero de Gryffindor de Harry, criado por su abuela tras la tortura de sus padres a manos de mortífagos, que los dejó permanentemente incapacitados.",
      want: "Quiere demostrar que es valiente, no el torpe olvidadizo que todos creen que es.",
      secretDesire: "En el fondo desea vengar a sus padres y ser reconocido como un mago capaz por derecho propio, no por su apellido.",
      need: "Necesita encontrar coraje propio, no prestado, y dejar de compararse con quien sus padres fueron.",
      wound: "La tortura de sus padres, Frank y Alice Longbottom, a manos de Bellatrix Lestrange, que los dejó sin memoria ni razón.",
      arcChange:
        "De un chico torpe e inseguro se convierte en un líder de la resistencia en Hogwarts, culminando en el acto que sella la derrota de Voldemort.",
    },
    {
      key: "luna",
      name: "Luna Lovegood",
      description:
        "Bruja de Ravenclaw, conocida por sus creencias excéntricas y su honestidad sin filtros. Hija de Xenophilius Lovegood, editor de El Quisquilloso.",
      want: "Quiere que la gente crea en lo que ella cree, sin burlarse de ella por ser diferente.",
      secretDesire: "En el fondo solo desea tener amigos de verdad, tras años de ser aislada y objeto de burlas.",
      need: "Necesita, en realidad, muy poco cambio: su aceptación radical de sí misma es precisamente lo que ayuda a cambiar a otros a su alrededor.",
      wound: "La muerte de su madre en un accidente con un hechizo cuando Luna era niña, y años de aislamiento social por ser considerada rara.",
      arcChange:
        "Se mantiene fiel a sí misma durante toda la historia; su arco es más bien el de ser progresivamente validada y valorada por quienes la rodean, en especial Harry.",
    },
    {
      key: "james",
      name: "James Potter",
      description:
        "Padre de Harry, líder carismático de los Merodeadores en Hogwarts, talentoso en Quidditch y algo arrogante en su juventud.",
      want: "De joven quiere ser admirado y destacar, incluso a costa de humillar a otros como Snape.",
      secretDesire: "En el fondo, bajo la arrogancia, desea ser digno del amor de Lily Evans, quien inicialmente lo desprecia.",
      need: "Necesita madurar y dejar atrás la crueldad casual de su adolescencia.",
      arcChange:
        "Madura de un abusón arrogante en Hogwarts a un esposo y padre entregado, capaz de sacrificar su vida intentando proteger a su familia de Voldemort.",
    },
    {
      key: "lily",
      name: "Lily Potter (Evans)",
      description:
        "Madre de Harry, bruja nacida de padres muggles y la mejor amiga de infancia de Severus Snape antes de que su amistad se rompiera.",
      want: "De joven quiere una amistad genuina con Snape pese a las diferencias que Hogwarts impone entre sus casas.",
      need: "Necesita, y logra, mantenerse fiel a sus valores incluso cuando eso significa alejarse de un amigo de infancia que elige un camino oscuro.",
      wound: "El distanciamiento y la traición de Snape, quien la llama 'sangre sucia' públicamente.",
      arcChange:
        "Su decisión de morir protegiendo a Harry se convierte en el acto de amor que literalmente lo protege durante diecisiete años: el sacrificio que da forma a toda la saga.",
    },
    {
      key: "pettigrew",
      name: "Peter Pettigrew (Colagusano)",
      description:
        "El cuarto Merodeador, amigo de James, Sirius y Remus en Hogwarts, secretamente débil y ávido de poder. Se convierte en el Guardián Secreto de los Potter y los traiciona.",
      want: "Quiere seguridad y estar del lado del más fuerte, sin importar la lealtad.",
      secretDesire: "En el fondo sabe que es el más débil del grupo y anhela desesperadamente no serlo.",
      need: "Necesitaría coraje moral propio en vez de aferrarse siempre al bando más poderoso; es precisamente lo que nunca logra desarrollar.",
      wound: "Sentirse siempre el más débil e insignificante de los Merodeadores, a la sombra de James y Sirius.",
      arcChange:
        "No cambia hacia el bien: elige repetidamente la autoconservación sobre la lealtad, hasta el punto de traicionar a quienes lo salvaron.",
    },
    {
      key: "bellatrix",
      name: "Bellatrix Lestrange",
      description:
        "Mortífaga fanáticamente devota de Lord Voldemort, prima de Sirius Black, responsable de torturar a los padres de Neville Longbottom hasta la locura.",
      want: "Quiere probar su devoción absoluta a Voldemort por encima de cualquier otra lealtad, incluida su propia familia.",
      need: "Necesitaría cuestionar su fanatismo, pero nunca lo hace: es un personaje sin redención, definido por su lealtad ciega.",
      arcChange:
        "No tiene arco de cambio: funciona como contraste fijo frente a los personajes que sí cambian, mostrando qué significa una lealtad sin cuestionamiento.",
    },
    {
      key: "lucius",
      name: "Lucius Malfoy",
      description:
        "Padre de Draco, mortífago aristocrático que usa su riqueza e influencia política para proteger a su familia y su estatus.",
      want: "Quiere mantener el poder, la riqueza y el prestigio de su familia bajo cualquier régimen que esté en el poder.",
      secretDesire: "En el fondo, tras el ascenso de Voldemort a un poder que ya no controla, solo quiere sobrevivir y proteger a Draco.",
      need: "Necesita admitir que su lealtad a la 'sangre pura' lo llevó a servir a un amo al que no le importa en absoluto ni él ni su familia.",
      wound: "El fracaso y la humillación tras la destrucción del diario-Horrocrux en el segundo año, que le cuesta el favor de Voldemort.",
      arcChange:
        "De un hombre que usa la ideología de sangre pura como herramienta de poder, termina viéndola vaciada de sentido cuando Voldemort amenaza directamente a su propio hijo.",
    },
    {
      key: "dobby",
      name: "Dobby",
      description:
        "Elfo doméstico, antiguo sirviente de la familia Malfoy, que se libera y se convierte en un aliado fiel y voluntario de Harry.",
      want: "Quiere proteger a Harry Potter, a quien admira profundamente por haber ayudado (sin saberlo) a liberar elfos como él.",
      secretDesire: "En el fondo anhela que todos los elfos domésticos puedan elegir su propia libertad, no solo él.",
      need: "Ya ha logrado lo que necesita: su arco es de plenitud, no de carencia, pues es libre y elige servir por amor, no por esclavitud.",
      wound: "Años de servidumbre y maltrato bajo la familia Malfoy.",
      arcChange:
        "De un elfo aterrorizado que se autolesiona por 'traicionar' a su familia, pasa a un ser libre que da su vida voluntariamente por amor y lealtad genuina.",
    },
    {
      key: "cedric",
      name: "Cedric Diggory",
      description:
        "Buscador de Hufflepuff y campeón de Hogwarts en el Torneo de los Tres Magos junto a Harry, admirado por su sentido de la justicia.",
      want: "Quiere ganar el Torneo de los Tres Magos limpiamente, con honor.",
      arcChange:
        "Su muerte, la primera muerte directa a manos de Voldemort que Harry presencia, marca el fin de la inocencia de la historia y el inicio del reconocimiento abierto del regreso de Voldemort.",
    },
    {
      key: "umbridge",
      name: "Dolores Umbridge",
      description:
        "Funcionaria del Ministerio de Magia, impuesta como profesora y luego Alta Inquisidora de Hogwarts para controlar la narrativa sobre el regreso de Voldemort.",
      want: "Quiere el control absoluto y el orden, negando cualquier realidad que amenace la autoridad del Ministerio.",
      secretDesire: "En el fondo disfruta genuinamente ejercer crueldad bajo la apariencia de buenos modales y legalidad.",
      arcChange:
        "No tiene arco de cambio: permanece como la encarnación de la crueldad institucional y la negación oficial del peligro real.",
    },
    {
      key: "slughorn",
      name: "Horace Slughorn",
      description:
        "Antiguo profesor de Pociones de Hogwarts, coleccionista de alumnos talentosos y prometedores, que en su juventud enseñó (y fue manipulado por) Tom Ryddle.",
      want: "Quiere rodearse de alumnos exitosos y evitar cualquier cosa que ponga en riesgo su comodidad o reputación.",
      secretDesire: "En el fondo carga con una culpa profunda por haberle dado a Tom Ryddle información sobre los Horrocruxes.",
      need: "Necesita enfrentar su culpa y su cobardía, entregando el recuerdo real de lo que ocurrió en vez de seguir ocultándolo.",
      wound: "La culpa por haberle explicado a un adolescente Tom Ryddle el concepto de los Horrocruxes, sin saber en qué se convertiría.",
      arcChange:
        "De un hombre que evita el compromiso y esconde su culpa, termina regresando a Hogwarts para luchar abiertamente en la batalla final.",
    },
    {
      key: "moody",
      name: "Alastor 'Ojoloco' Moody",
      description:
        "Auror legendario y retirado, miembro fundador de la Orden del Fénix, célebre por su paranoia constante tras años de cazar magos oscuros.",
      want: "Quiere que todos a su alrededor estén preparados y alertas ante el peligro constante que él ve en todas partes.",
      wound: "Años de heridas físicas y traumas de guerra como Auror, que alimentan su paranoia constante ('alerta permanente').",
      arcChange:
        "No tiene un arco de transformación personal: funciona como advertencia viviente de en qué se convierte alguien que ha vivido demasiado tiempo en guerra.",
    },
    {
      key: "fleur",
      name: "Fleur Delacour",
      description:
        "Campeona de Beauxbatons en el Torneo de los Tres Magos, parte veela, que luego se casa con Bill Weasley.",
      want: "Quiere que la tomen en serio como bruja capaz, no que solo se la vea por su atractivo veela.",
      secretDesire: "En el fondo teme no ser amada por quién es una vez que su encanto veela ya no esté en el centro de atención.",
      need: "Necesita (y logra) demostrar, sobre todo tras el ataque a Bill, que su compromiso no depende de la apariencia.",
      wound: "Ser constantemente reducida a su atractivo veela en vez de a sus capacidades reales.",
      arcChange:
        "Demuestra lealtad inquebrantable a Bill incluso desfigurado tras el ataque de Greyback, silenciando cualquier duda sobre la superficialidad de su amor.",
    },
    {
      key: "krum",
      name: "Viktor Krum",
      description:
        "Buscador búlgaro de fama internacional en Quidditch, campeón de Durmstrang en el Torneo de los Tres Magos, e interés romántico de Hermione.",
      want: "Quiere escapar, aunque sea brevemente, del peso de su propia fama.",
      secretDesire: "En el fondo busca ser valorado por algo más que el Quidditch, lo cual encuentra en su relación con Hermione.",
    },
    {
      key: "molly",
      name: "Molly Weasley",
      description:
        "Madre de la familia Weasley, figura maternal para Harry y Hermione, ferozmente protectora de su familia.",
      want: "Quiere mantener a toda su familia (biológica y adoptada, incluido Harry) a salvo.",
      need: "Necesita permitir que sus hijos y Harry enfrenten el peligro que les corresponde, en vez de intentar protegerlos de todo.",
      wound:
        "El miedo constante a perder a alguno de sus hijos en la guerra, agravado por sus propios hermanos, muertos en la primera guerra contra Voldemort.",
      arcChange:
        "De una madre que intenta mantener a todos lejos del peligro, se convierte en una guerrera feroz en la Batalla de Hogwarts, enfrentando ella misma a Bellatrix Lestrange.",
    },
    {
      key: "arthur",
      name: "Arthur Weasley",
      description:
        "Padre de la familia Weasley, funcionario del Ministerio de Magia fascinado (casi obsesivamente) con los objetos muggles.",
      want: "Quiere proteger a su familia y, en paralelo, entender y apreciar el mundo muggle pese al desdén de otros magos de sangre pura.",
    },
    {
      key: "fred",
      name: "Fred Weasley",
      description:
        "Uno de los gemelos Weasley, bromista incorregible junto a su hermano George, fundador con él de Sortilegios Weasley.",
      want: "Quiere hacer reír y desafiar a la autoridad rígida, especialmente durante el régimen de Umbridge.",
      arcChange:
        "Muere en la Batalla de Hogwarts sin un arco de cambio propio; su función es la de ser parte inseparable del dúo con George.",
    },
    {
      key: "george",
      name: "George Weasley",
      description: "El otro gemelo Weasley, socio de Fred en bromas y en Sortilegios Weasley.",
      want: "Comparte con Fred el deseo de reírse de la autoridad y crear algo propio fuera de la sombra de sus hermanos mayores más 'serios'.",
      need: "Necesita, tras la muerte de Fred, aprender a existir como una sola persona después de haber sido siempre 'los gemelos'.",
      wound: "Perder una oreja en la huida de los Siete Potter, y luego perder a Fred, su mitad inseparable, en la batalla final.",
      arcChange: "La muerte de Fred lo obliga a redefinir su identidad por primera vez como individuo, no como mitad de un par.",
    },
    {
      key: "bill",
      name: "Bill Weasley",
      description:
        "El mayor de los hijos Weasley, rompedor de maldiciones en Gringotts, desfigurado por Fenrir Greyback durante la guerra.",
      want: "Quiere una vida propia lejos de la sombra protectora de su gran familia.",
      wound: "Las cicatrices dejadas por el ataque de Fenrir Greyback.",
      arcChange:
        "Su matrimonio con Fleur, sin fisuras pese al ataque, funciona más como confirmación de lealtad que como cambio propio.",
    },
    {
      key: "skeeter",
      name: "Rita Skeeter",
      description:
        "Periodista de El Profeta, célebre por sus artículos sensacionalistas y sus tergiversaciones maliciosas, capaz de transformarse en escarabajo como Animaga no registrada.",
      want: "Quiere historias escandalosas que vendan, sin importarle la verdad ni a quién dañe.",
      arcChange: "No cambia; es chantajeada por Hermione para dejar de escribir, no porque reconsidere su ética.",
    },
  ];

  const charId: Record<string, string> = {};
  for (const c of charDefs) {
    const created = await prisma.character.create({
      data: {
        storyId,
        name: c.name,
        description: c.description,
        want: c.want,
        secretDesire: c.secretDesire,
        need: c.need,
        wound: c.wound,
        arcChange: c.arcChange,
      },
    });
    charId[c.key] = created.id;
  }
  console.log("Personajes creados:", Object.keys(charId).length);

  // ---------------------------------------------------------------------
  // RELACIONES ENTRE PERSONAJES
  // ---------------------------------------------------------------------
  type RelDef = { a: string; b: string; label: string; mutual: boolean };

  const trio = ["harry", "ron", "hermione"];
  const trioPairs: [string, string][] = [
    [trio[0], trio[1]],
    [trio[0], trio[2]],
    [trio[1], trio[2]],
  ];
  const marauders = ["james", "sirius", "lupin", "pettigrew"];
  const marauderPairs: [string, string][] = [];
  for (let i = 0; i < marauders.length; i++) {
    for (let j = i + 1; j < marauders.length; j++) {
      marauderPairs.push([marauders[i], marauders[j]]);
    }
  }

  const relDefs: RelDef[] = [
    ...trioPairs.map(([a, b]) => ({ a, b, label: "son mejores amigos", mutual: true })),
    ...marauderPairs.map(([a, b]) => ({ a, b, label: "son amigos inseparables (los Merodeadores)", mutual: true })),
    { a: "ron", b: "hermione", label: "son pareja", mutual: true },
    { a: "harry", b: "ginny", label: "son pareja", mutual: true },
    { a: "james", b: "lily", label: "son esposos", mutual: true },
    { a: "molly", b: "arthur", label: "son esposos", mutual: true },
    { a: "bill", b: "fleur", label: "son esposos", mutual: true },
    { a: "fred", b: "george", label: "son hermanos gemelos", mutual: true },
    { a: "draco", b: "harry", label: "son rivales declarados", mutual: true },
    { a: "voldemort", b: "harry", label: "son enemigos jurados", mutual: true },
    { a: "krum", b: "hermione", label: "sintieron atracción mutua", mutual: true },
    { a: "snape", b: "lily", label: "amó en secreto a", mutual: false },
    { a: "dumbledore", b: "harry", label: "es mentor de", mutual: false },
    { a: "hagrid", b: "harry", label: "es como un padre para", mutual: false },
    { a: "bellatrix", b: "voldemort", label: "es fielmente devota de", mutual: false },
    { a: "lucius", b: "draco", label: "es padre de", mutual: false },
    { a: "sirius", b: "harry", label: "es el padrino de", mutual: false },
    { a: "pettigrew", b: "james", label: "traicionó a", mutual: false },
    { a: "snape", b: "voldemort", label: "espió en secreto contra", mutual: false },
    { a: "umbridge", b: "harry", label: "persigue y castiga a", mutual: false },
    { a: "skeeter", b: "harry", label: "difama públicamente en la prensa a", mutual: false },
    { a: "dobby", b: "harry", label: "es fielmente leal a", mutual: false },
  ];

  for (const r of relDefs) {
    await prisma.characterRelationship.create({
      data: {
        storyId,
        characterAId: charId[r.a],
        characterBId: charId[r.b],
        label: r.label,
        mutual: r.mutual,
      },
    });
  }
  console.log("Relaciones creadas:", relDefs.length);

  // ---------------------------------------------------------------------
  // TEMAS
  // ---------------------------------------------------------------------
  type ThemeDef = {
    key: string;
    name: string;
    color: string;
    description: string;
    resolution?: string;
    aphorism?: string;
  };

  const themeDefs: ThemeDef[] = [
    {
      key: "amistad",
      name: "Amistad y lealtad",
      color: "#f59e0b",
      description:
        "El vínculo entre Harry, Ron y Hermione, y entre la Orden del Fénix, puesto a prueba una y otra vez por el miedo y la separación.",
      resolution: "La lealtad del trío y de la Orden se sostiene hasta el final, incluso a costa de la vida de varios de sus miembros.",
      aphorism: "La verdadera amistad se prueba no en la comodidad, sino en el peligro.",
    },
    {
      key: "sacrificio",
      name: "Sacrificio",
      color: "#ef4444",
      description:
        "Desde la muerte de Lily por proteger a Harry hasta la propia decisión de Harry de entregarse a Voldemort en el bosque.",
      resolution: "El sacrificio, no el poder, es lo que finalmente derrota a Voldemort.",
      aphorism: "El amor que protege puede ser más poderoso que cualquier hechizo.",
    },
    {
      key: "prejuicio",
      name: "Prejuicio y pureza de sangre",
      color: "#78716c",
      description:
        "La ideología de 'sangre pura' de Voldemort y los mortífagos, y cómo se refleja en el desprecio cotidiano hacia hijos de muggles como Hermione.",
      resolution: "La derrota de Voldemort desacredita públicamente la ideología de pureza de sangre como la mentira violenta que siempre fue.",
    },
    {
      key: "poder",
      name: "Poder y corrupción",
      color: "#7c3aed",
      description:
        "Cómo la búsqueda de poder absoluto (Voldemort, pero también el Ministerio con Umbridge) corrompe y ciega a quienes lo persiguen.",
      resolution: "Tanto Voldemort como el Ministerio corrupto caen precisamente por subestimar lo que el poder no puede comprar: lealtad genuina y amor.",
    },
    {
      key: "muerte",
      name: "La muerte y su aceptación",
      color: "#0ea5e9",
      description:
        "El contraste entre Voldemort, que teme y niega la muerte fragmentando su alma, y Dumbledore/Harry, que aprenden a aceptarla como parte natural de la vida.",
      resolution: "Harry elige caminar hacia su propia muerte sin miedo, lo cual paradójicamente es lo que le permite sobrevivir y vencer.",
      aphorism: "Para una mente bien organizada, la muerte no es sino la siguiente gran aventura.",
    },
    {
      key: "identidad",
      name: "Identidad y elección",
      color: "#10b981",
      description:
        "Personajes como Draco, Snape y el propio Harry deben decidir quiénes son más allá de su sangre, su casa o su familia.",
      resolution: "La saga defiende que nuestras decisiones nos definen más que nuestras capacidades o nuestro origen.",
      aphorism: "No son nuestras habilidades las que muestran lo que somos en verdad, sino nuestras decisiones.",
    },
    {
      key: "amor-protector",
      name: "Amor como magia protectora",
      color: "#ec4899",
      description:
        "El sacrificio de Lily deja en Harry una protección mágica literal; el amor funciona en la saga casi como una fuerza física medible.",
      resolution: "Esa protección inicial es lo que hace posible toda la resistencia posterior contra Voldemort.",
    },
    {
      key: "redencion",
      name: "Redención",
      color: "#f97316",
      description:
        "El arco de Snape, de Draco y en menor medida de Regulus Black (ausente de este seed) muestra caminos distintos de vuelta hacia el bien tras errores graves.",
      resolution: "La redención en la saga no borra el daño causado, pero sí puede darle sentido al sacrificio final de quien la busca.",
    },
  ];

  const themeId: Record<string, string> = {};
  for (const t of themeDefs) {
    const created = await prisma.theme.create({
      data: {
        storyId,
        name: t.name,
        color: t.color,
        description: t.description,
        resolution: t.resolution,
      },
    });
    themeId[t.key] = created.id;
    if (t.aphorism) {
      await prisma.themeAphorism.create({
        data: { themeId: created.id, content: t.aphorism },
      });
    }
  }
  console.log("Temas creados:", Object.keys(themeId).length);

  // ---------------------------------------------------------------------
  // TRAMAS (PlotThread)
  // ---------------------------------------------------------------------
  type ThreadDef = { key: string; title: string; description: string };

  const threadDefs: ThreadDef[] = [
    {
      key: "profecia",
      title: "La profecía y el niño que sobrevivió",
      description:
        "La profecía de Trelawney sobre 'el que tiene el poder para vencer al Señor Oscuro' y cómo Voldemort, al actuar sobre ella, la vuelve realidad.",
    },
    {
      key: "horrocruxes",
      title: "La búsqueda de los Horrocruxes",
      description:
        "Dumbledore y luego Harry, Ron y Hermione rastrean y destruyen los siete fragmentos del alma de Voldemort.",
    },
    {
      key: "ascenso-caida",
      title: "El ascenso y caída de Lord Voldemort",
      description: "Desde Tom Ryddle huérfano hasta el mago tenebroso más temido, y su derrota definitiva en la Batalla de Hogwarts.",
    },
    {
      key: "camara-secretos",
      title: "El misterio de la Cámara de los Secretos",
      description: "El diario encantado, los ataques a alumnos y el descubrimiento del basilisco y el heredero de Slytherin.",
    },
    {
      key: "inocencia-sirius",
      title: "La inocencia de Sirius Black",
      description: "La verdad sobre la traición de Pettigrew, oculta durante doce años tras la condena injusta de Sirius.",
    },
    {
      key: "torneo",
      title: "El Torneo de los Tres Magos y el regreso de Voldemort",
      description: "El torneo manipulado por Barty Crouch Jr. para llevar a Harry hasta Voldemort, terminando en la muerte de Cedric.",
    },
    {
      key: "orden-fenix",
      title: "La resistencia de la Orden del Fénix",
      description: "La organización secreta que resiste a Voldemort y al Ministerio negacionista, y luego lucha abiertamente en la guerra.",
    },
    {
      key: "reliquias",
      title: "Las Reliquias de la Muerte",
      description: "La Varita de Saúco, la Piedra de la Resurrección y la Capa de Invisibilidad, y la elección de Harry de no buscar el poder que ofrecen.",
    },
  ];

  const threadId: Record<string, string> = {};
  for (const t of threadDefs) {
    const created = await prisma.plotThread.create({
      data: { storyId, title: t.title, description: t.description, status: "resuelto" },
    });
    threadId[t.key] = created.id;
  }
  console.log("Tramas creadas:", Object.keys(threadId).length);

  // ---------------------------------------------------------------------
  // ERAS E HISTORIA DE FONDO (backstory, previa a la línea de tiempo de escenas)
  // ---------------------------------------------------------------------
  type EventDef = {
    title: string;
    timeLabel?: string;
    description: string;
    characters?: { key: string; note?: string }[];
    threads?: string[];
  };
  type EraDef = { key: string; title: string; description: string; events: EventDef[] };

  const eraDefs: EraDef[] = [
    {
      key: "fundadores",
      title: "Los fundadores de Hogwarts",
      description: "Hace mil años, cuatro magos fundan la escuela que definirá el mundo mágico británico.",
      events: [
        {
          title: "Fundación de Hogwarts",
          timeLabel: "hace ~1000 años",
          description:
            "Godric Gryffindor, Helga Hufflepuff, Rowena Ravenclaw y Salazar Slytherin fundan Hogwarts. Slytherin discrepa con los demás sobre admitir a hijos de muggles.",
        },
        {
          title: "Slytherin construye la Cámara de los Secretos",
          description:
            "Antes de abandonar la escuela tras la disputa, Slytherin construye en secreto una cámara oculta y cría dentro un basilisco, pensado como arma contra los alumnos que él consideraba indignos.",
          threads: ["camara-secretos"],
        },
      ],
    },
    {
      key: "grindelwald",
      title: "El ascenso de Grindelwald",
      description: "La juventud de Albus Dumbledore, marcada por su amistad y posterior enfrentamiento con Gellert Grindelwald.",
      events: [
        {
          title: "Dumbledore y Grindelwald sueñan con dominar a los muggles 'por el bien mayor'",
          description:
            "Los jóvenes Albus Dumbledore y Gellert Grindelwald se hacen amigos y planean juntos un futuro donde los magos gobiernen abiertamente sobre los muggles.",
          characters: [{ key: "dumbledore", note: "El origen de la culpa que carga toda su vida." }],
        },
        {
          title: "El duelo que mata a Ariana Dumbledore",
          description:
            "Una discusión entre Albus, su hermano Aberforth y Grindelwald termina en un duelo a tres bandas; una maldición perdida mata a Ariana, la hermana de Albus.",
          characters: [{ key: "dumbledore", note: "La herida de origen que explica su cautela y sus secretos posteriores." }],
        },
        {
          title: "Duelo final entre Dumbledore y Grindelwald",
          timeLabel: "1945",
          description: "Dumbledore derrota a Grindelwald en un duelo legendario, poniendo fin a su ascenso en Europa.",
          characters: [{ key: "dumbledore" }],
        },
      ],
    },
    {
      key: "tom-ryddle",
      title: "La juventud de Tom Ryddle",
      description: "El origen de Lord Voldemort, desde un huérfano muggle hasta el mago tenebroso más peligroso del siglo.",
      events: [
        {
          title: "Nacimiento de Tom Ryddle",
          description:
            "Hijo de Mérope Gaunt, bruja descendiente de Salazar Slytherin, y Tom Ryddle padre, un muggle. Mérope muere al dar a luz en un orfanato muggle.",
          characters: [{ key: "voldemort", note: "El origen de su vergüenza por su sangre muggle y su obsesión con la pureza." }],
        },
        {
          title: "Tom Ryddle en el orfanato",
          description: "Muestra desde niño crueldad hacia otros y control de una magia incipiente que aterroriza a quienes lo rodean.",
          characters: [{ key: "voldemort" }],
        },
        {
          title: "Dumbledore visita al joven Tom Ryddle",
          description: "Dumbledore lo invita a Hogwarts y percibe de inmediato el peligro que representa, sin poder hacer nada al respecto.",
          characters: [
            { key: "dumbledore", note: "El primero en sospechar en qué podía convertirse Tom." },
            { key: "voldemort" },
          ],
        },
        {
          title: "Tom Ryddle abre la Cámara de los Secretos por primera vez",
          description: "Libera al basilisco, mata a una alumna (luego conocida como Myrtle la Llorona) y culpa a Hagrid del ataque.",
          characters: [
            { key: "voldemort" },
            { key: "hagrid", note: "Expulsado injustamente por un crimen que no cometió." },
          ],
          threads: ["camara-secretos"],
        },
        {
          title: "Tom Ryddle se convierte en Lord Voldemort",
          description: "Crea sus primeros Horrocruxes y viaja por el mundo perfeccionando magia oscura antes de regresar a Gran Bretaña con un nuevo nombre.",
          characters: [{ key: "voldemort" }, { key: "slughorn", note: "Le proporciona, sin saberlo del todo, la idea clave sobre los Horrocruxes." }],
          threads: ["horrocruxes", "ascenso-caida"],
        },
      ],
    },
    {
      key: "merodeadores",
      title: "Los Merodeadores en Hogwarts",
      description: "La generación de los padres de Harry: amistad, transgresión y las semillas de la traición que vendrá.",
      events: [
        {
          title: "James, Sirius, Remus y Peter se hacen amigos",
          description: "Los cuatro se conocen en su primer año en Gryffindor y forman un grupo inseparable, los futuros 'Merodeadores'.",
          characters: [
            { key: "james" }, { key: "sirius" }, { key: "lupin" }, { key: "pettigrew" },
          ],
        },
        {
          title: "Remus Lupin es mordido por Fenrir Greyback de niño",
          description: "El ataque lo convierte en hombre lobo, condicionando toda su vida escolar y social posterior.",
          characters: [{ key: "lupin", note: "La herida que define su necesidad de aislarse por miedo al rechazo." }],
        },
        {
          title: "Los Merodeadores se convierten en Animagos ilegales",
          description: "James, Sirius y Peter aprenden a transformarse en animales para acompañar a Remus durante sus transformaciones y crean el Mapa del Merodeador.",
          characters: [{ key: "james" }, { key: "sirius" }, { key: "pettigrew" }, { key: "lupin" }],
        },
        {
          title: "Severus Snape y Lily Evans se hacen amigos de niños",
          description: "Snape, criado en un hogar infeliz, encuentra en Lily su primera y más significativa amistad, antes incluso de llegar a Hogwarts.",
          characters: [{ key: "snape" }, { key: "lily" }],
        },
        {
          title: "El incidente del Sauce Boxeador",
          description:
            "Sirius engaña a Snape para que se acerque a la Casa de los Gritos durante la transformación de Lupin; James lo salva en el último momento, pero Snape descubre el secreto de Lupin.",
          characters: [
            { key: "sirius", note: "Una broma cruel de la que se arrepiente el resto de su vida." },
            { key: "snape", note: "Refuerza su odio hacia James y su desconfianza hacia el grupo." },
            { key: "lupin" },
          ],
        },
        {
          title: "Snape llama 'sangre sucia' a Lily",
          description:
            "Humillado públicamente por James frente a otros alumnos, Snape se desquita con Lily, rompiendo para siempre su amistad de infancia.",
          characters: [
            { key: "snape", note: "El momento que sella la pérdida de Lily y alimenta su resentimiento hacia James." },
            { key: "lily" },
          ],
        },
        {
          title: "James Potter y Lily Evans se casan",
          description: "Tras madurar y dejar atrás la arrogancia de sus años escolares, James finalmente conquista el afecto de Lily.",
          characters: [{ key: "james" }, { key: "lily" }],
        },
      ],
    },
    {
      key: "primera-guerra",
      title: "La Primera Guerra Mágica y la caída de Voldemort",
      description: "El conflicto abierto contra Voldemort culmina en Godric's Hollow, marcando el inicio de la historia de Harry.",
      events: [
        {
          title: "La profecía de Sybill Trelawney",
          description:
            "Trelawney pronuncia una profecía sobre un niño con 'el poder para vencer al Señor Oscuro', nacido a finales de julio de padres que lo han desafiado tres veces.",
          threads: ["profecia"],
        },
        {
          title: "Snape escucha parte de la profecía y se la cuenta a Voldemort",
          description: "Snape, aún mortífago, transmite la primera mitad de la profecía a Voldemort sin saber que hablaba de los futuros hijos de Lily.",
          characters: [{ key: "snape" }, { key: "voldemort" }],
          threads: ["profecia"],
        },
        {
          title: "Snape le pide a Dumbledore proteger a los Potter",
          description: "Al descubrir que la profecía podría referirse al hijo de Lily, Snape se arrepiente y suplica a Dumbledore protegerla, iniciando su vida como espía.",
          characters: [{ key: "snape", note: "El acto que inicia toda una vida de redención silenciosa." }, { key: "dumbledore" }],
          threads: ["profecia"],
        },
        {
          title: "Peter Pettigrew se convierte en el Guardián Secreto de los Potter",
          description: "Por sugerencia de Sirius (para despistar a Voldemort de un blanco obvio), Peter reemplaza a Sirius como Guardián Secreto, y de inmediato traiciona la ubicación a Voldemort.",
          characters: [
            { key: "pettigrew", note: "El acto de traición que define el resto de su vida." },
            { key: "sirius", note: "La sugerencia que él mismo hizo y que le costará años de culpa." },
          ],
        },
        {
          title: "Ataque en Godric's Hollow",
          timeLabel: "31 de octubre",
          description:
            "Voldemort mata a James y luego a Lily, que muere protegiendo a Harry. El maleficio asesino rebota sobre el propio Voldemort, destruyendo su cuerpo y dejando a Harry con vida y con su cicatriz.",
          characters: [
            { key: "voldemort" }, { key: "james" },
            { key: "lily", note: "Su sacrificio crea la protección mágica que salva a Harry." },
            { key: "harry", note: "El evento que define el resto de su vida, ocurrido antes de que pudiera recordarlo." },
          ],
          threads: ["ascenso-caida", "profecia"],
        },
        {
          title: "Sirius Black confronta a Peter Pettigrew",
          description:
            "Sirius persigue a Peter para vengar a los Potter; Peter corta su propio dedo, mata a doce muggles con una maldición y se transforma en rata, dejando que Sirius cargue con la culpa.",
          characters: [
            { key: "sirius", note: "Encarcelado sin juicio por un crimen que no cometió." },
            { key: "pettigrew", note: "Escapa y se esconde durante doce años en su forma de rata." },
          ],
          threads: ["inocencia-sirius"],
        },
        {
          title: "Harry es dejado con los Dursley",
          description: "Por orden de Dumbledore, Hagrid lleva al bebé Harry con su tía Petunia, confiando en la protección de sangre que le da vivir con ella.",
          characters: [
            { key: "hagrid" }, { key: "dumbledore" },
            { key: "harry", note: "El inicio de una infancia sin cariño que marcará su carácter." },
          ],
        },
      ],
    },
  ];

  const eraId: Record<string, string> = {};
  for (let i = 0; i < eraDefs.length; i++) {
    const e = eraDefs[i];
    const createdEra = await prisma.era.create({
      data: { storyId, title: e.title, description: e.description, position: pos(i + 1) },
    });
    eraId[e.key] = createdEra.id;

    for (let j = 0; j < e.events.length; j++) {
      const ev = e.events[j];
      const createdEvent = await prisma.historyEvent.create({
        data: {
          storyId,
          eraId: createdEra.id,
          title: ev.title,
          timeLabel: ev.timeLabel,
          description: ev.description,
          position: pos(j + 1),
        },
      });
      for (const c of ev.characters ?? []) {
        await prisma.historyEventCharacter.create({
          data: { eventId: createdEvent.id, characterId: charId[c.key], note: c.note },
        });
      }
      for (const threadKey of ev.threads ?? []) {
        await prisma.historyEventThread.create({
          data: { eventId: createdEvent.id, plotThreadId: threadId[threadKey] },
        });
      }
    }
  }
  console.log("Eras creadas:", Object.keys(eraId).length);

  // ---------------------------------------------------------------------
  // WORLDBUILDING
  // ---------------------------------------------------------------------
  type WorldDef = {
    key: string;
    title: string;
    category: string;
    description: string;
    characters?: string[];
  };

  const worldDefs: WorldDef[] = [
    {
      key: "hogwarts",
      title: "Hogwarts, Colegio Escuela de Magia y Hechicería",
      category: "Lugar",
      description: "Escuela mágica británica fundada hace mil años, dividida en cuatro casas, protegida por conjuros que la vuelven invisible e inaccesible para los muggles.",
      characters: ["dumbledore", "mcgonagall", "hagrid", "snape", "slughorn"],
    },
    {
      key: "gryffindor",
      title: "Casa Gryffindor",
      category: "Facción",
      description: "Casa que valora el coraje y la osadía; hogar de Harry, Ron, Hermione, Neville, los Weasley y los Merodeadores.",
      characters: ["harry", "ron", "hermione", "neville", "james", "sirius"],
    },
    {
      key: "slytherin",
      title: "Casa Slytherin",
      category: "Facción",
      description: "Casa que valora la ambición y la astucia; asociada históricamente con la ideología de pureza de sangre. Hogar de Draco, Snape y Voldemort en su día.",
      characters: ["draco", "snape", "voldemort", "lucius", "bellatrix"],
    },
    {
      key: "hufflepuff",
      title: "Casa Hufflepuff",
      category: "Facción",
      description: "Casa que valora la lealtad y el trabajo duro. Hogar de Cedric Diggory.",
      characters: ["cedric"],
    },
    {
      key: "ravenclaw",
      title: "Casa Ravenclaw",
      category: "Facción",
      description: "Casa que valora el ingenio y la sabiduría. Hogar de Luna Lovegood.",
      characters: ["luna"],
    },
    {
      key: "ministerio",
      title: "El Ministerio de Magia",
      category: "Lugar",
      description: "El gobierno del mundo mágico británico, cuya negación del regreso de Voldemort (y posterior infiltración por mortífagos) agrava la crisis de la guerra.",
      characters: ["umbridge", "arthur"],
    },
    {
      key: "azkaban",
      title: "Azkaban",
      category: "Lugar",
      description: "La prisión mágica, custodiada por dementores, donde Sirius Black pasó doce años injustamente acusado.",
      characters: ["sirius"],
    },
    {
      key: "diagon",
      title: "El Callejón Diagón",
      category: "Lugar",
      description: "La calle comercial mágica de Londres, con Gringotts, Ollivanders y demás tiendas donde los magos hacen sus compras.",
    },
    {
      key: "madriguera",
      title: "La Madriguera",
      category: "Lugar",
      description: "El hogar acogedor y desordenado de la familia Weasley, un refugio recurrente para Harry.",
      characters: ["molly", "arthur", "ron", "ginny", "fred", "george", "bill"],
    },
    {
      key: "grimmauld",
      title: "Grimmauld Place N°12",
      category: "Lugar",
      description: "La antigua casa ancestral de la familia Black, heredada por Sirius, usada como cuartel general secreto de la Orden del Fénix.",
      characters: ["sirius"],
    },
    {
      key: "bosque-prohibido",
      title: "El Bosque Prohibido",
      category: "Lugar",
      description: "El bosque en los terrenos de Hogwarts, hogar de criaturas peligrosas y escenario del sacrificio final de Harry.",
      characters: ["hagrid", "harry"],
    },
    {
      key: "horrocruxes",
      title: "Los Horrocruxes",
      category: "Regla",
      description: "Objetos que contienen un fragmento de alma, creados mediante un asesinato deliberado, que anclan al creador a la vida incluso si su cuerpo es destruido. Voldemort crea siete.",
      characters: ["voldemort"],
    },
    {
      key: "reliquias",
      title: "Las Reliquias de la Muerte",
      category: "Regla",
      description: "Tres objetos legendarios (la Varita de Saúco, la Piedra de la Resurrección y la Capa de Invisibilidad) que, juntos, hacen a su poseedor 'maestro de la muerte'.",
      characters: ["harry", "voldemort"],
    },
    {
      key: "mapa-merodeador",
      title: "El Mapa del Merodeador",
      category: "Otro",
      description: "Mapa mágico de Hogwarts creado por James, Sirius, Remus y Peter, que muestra en tiempo real la ubicación de todos en el castillo.",
      characters: ["james", "sirius", "lupin", "pettigrew", "harry"],
    },
    {
      key: "piedra-filosofal",
      title: "La Piedra Filosofal",
      category: "Otro",
      description: "Objeto legendario capaz de transformar metal en oro y producir el Elixir de la Vida, custodiado en Hogwarts durante el primer año de Harry.",
    },
    {
      key: "sombrero",
      title: "El Sombrero Seleccionador",
      category: "Otro",
      description: "Sombrero mágico que asigna a cada alumno nuevo a una de las cuatro casas de Hogwarts según sus cualidades.",
    },
    {
      key: "basilisco",
      title: "El Basilisco de la Cámara de los Secretos",
      category: "Otro",
      description: "Serpiente gigante criada en secreto por Slytherin, capaz de matar con la mirada directa y petrificar con la mirada indirecta.",
      characters: ["voldemort"],
    },
    {
      key: "giratiempo",
      title: "El Giratiempo",
      category: "Otro",
      description: "Dispositivo que permite viajar horas hacia atrás en el tiempo, usado por Hermione en tercer año y crucial para salvar a Sirius y Buckbeak.",
      characters: ["hermione"],
    },
    {
      key: "quidditch",
      title: "Quidditch",
      category: "Regla",
      description: "El deporte mágico por excelencia, jugado en escobas voladoras con cuatro pelotas (quaffle, dos bludgers y la snitch dorada).",
    },
    {
      key: "orden-fenix-org",
      title: "La Orden del Fénix",
      category: "Facción",
      description: "Organización secreta fundada por Dumbledore para resistir a Voldemort, tanto en la primera guerra como en su regreso.",
      characters: ["dumbledore", "moody", "lupin", "sirius", "molly", "arthur"],
    },
    {
      key: "mortifagos",
      title: "Los Mortífagos",
      category: "Facción",
      description: "Los seguidores de Voldemort, identificados por la Marca Tenebrosa en su antebrazo, dispuestos a matar y torturar por su causa.",
      characters: ["voldemort", "bellatrix", "lucius", "snape"],
    },
  ];

  const worldId: Record<string, string> = {};
  for (const w of worldDefs) {
    const created = await prisma.worldEntry.create({
      data: { storyId, title: w.title, category: w.category, description: w.description },
    });
    worldId[w.key] = created.id;
    for (const charKey of w.characters ?? []) {
      await prisma.worldEntryCharacter.create({
        data: { worldEntryId: created.id, characterId: charId[charKey] },
      });
    }
  }
  console.log("Entradas de mundo creadas:", Object.keys(worldId).length);

  // ---------------------------------------------------------------------
  // ESCENAS (línea de tiempo, agrupadas por Acto = Libro)
  // ---------------------------------------------------------------------
  const sceneDefsByBook: Record<string, SceneDef[]> = {
    b1: SCENES_B1,
    b2: SCENES_B2,
    b3: SCENES_B3,
    b4: SCENES_B4,
    b5: SCENES_B5,
    b6: SCENES_B6,
    b7: SCENES_B7,
  };

  let totalScenes = 0;
  for (const b of bookDefs) {
    const scenes = sceneDefsByBook[b.key] ?? [];
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i];
      const createdScene = await prisma.scene.create({
        data: {
          storyId,
          actId: actId[b.key],
          title: s.title,
          content: s.content,
          status: "final",
          inWorldTime: s.inWorldTime,
          position: pos(i + 1),
        },
      });
      for (const c of s.characters ?? []) {
        await prisma.sceneCharacter.create({
          data: { sceneId: createdScene.id, characterId: charId[c.key], arcNote: c.arcNote },
        });
      }
      for (const themeKey of s.themes ?? []) {
        await prisma.sceneTheme.create({
          data: { sceneId: createdScene.id, themeId: themeId[themeKey] },
        });
      }
      for (const t of s.threads ?? []) {
        await prisma.scenePlotThread.create({
          data: { sceneId: createdScene.id, plotThreadId: threadId[t.key], progressNote: t.progressNote },
        });
      }
      for (const worldKey of s.world ?? []) {
        await prisma.worldEntryScene.create({
          data: { worldEntryId: worldId[worldKey], sceneId: createdScene.id },
        });
      }
      totalScenes++;
    }
  }
  console.log("Escenas creadas:", totalScenes);

  // ---------------------------------------------------------------------
  // NOTAS SUELTAS
  // ---------------------------------------------------------------------
  const looseNotes: { content: string; category: string }[] = [
    {
      content:
        "¿Qué pasó exactamente con Regulus Black (R.A.B.) y cómo robó el guardapelo horrocrux de la cueva antes que Dumbledore y Harry? Falta modelarlo como personaje si se profundiza en spin-offs.",
      category: "duda",
    },
    {
      content:
        "Idea para explorar en un spin-off: la historia completa de los Merodeadores en Hogwarts, antes de la traición de Pettigrew, como una precuela independiente.",
      category: "idea",
    },
    {
      content:
        "Investigar mejor la cronología exacta de la Segunda Guerra Mágica (1995-1998) para asegurar que las fechas de las escenas de los libros 5 a 7 sean consistentes entre sí.",
      category: "investigacion",
    },
    {
      content:
        "Recordatorio: si se agrega Bellatrix con más profundidad, considerar si merece un 'deseo secreto' distinto a su devoción a Voldemort, o si el personaje funciona mejor sin esa capa (deliberadamente plano, como antagonista sin redención).",
      category: "recordatorio",
    },
    {
      content:
        "Idea suelta: un posible 'Libro 8' centrado en la generación siguiente (hijos de Harry, Ron, Hermione y Draco) en Hogwarts, para probar cómo la app maneja una segunda línea temporal dentro de la misma saga.",
      category: "idea",
    },
  ];

  for (const n of looseNotes) {
    await prisma.note.create({ data: { storyId, content: n.content, category: n.category } });
  }
  console.log("Notas sueltas creadas:", looseNotes.length);

  console.log("\n--- Resumen ---");
  console.log("Historia:", story.title, `(${storyId})`);
  console.log("Actos (libros):", Object.keys(actId).length);
  console.log("Personajes:", Object.keys(charId).length);
  console.log("Relaciones:", relDefs.length);
  console.log("Temas:", Object.keys(themeId).length);
  console.log("Tramas:", Object.keys(threadId).length);
  console.log("Eras:", Object.keys(eraId).length);
  console.log("Entradas de mundo:", Object.keys(worldId).length);
  console.log("Escenas:", totalScenes);
  console.log("Notas sueltas:", looseNotes.length);
  console.log("Listo.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
