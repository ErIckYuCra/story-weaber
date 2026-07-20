// Bancos de nombres y apellidos reales y de uso actual, por país/región,
// para generar combinaciones creíbles en una novela contemporánea.
export type NamePack = {
  id: string;
  label: string;
  firstNamesM: string[];
  firstNamesF: string[];
  lastNames: string[];
};

export const NAME_PACKS: NamePack[] = [
  {
    id: "peru",
    label: "Perú / Latinoamérica",
    firstNamesM: [
      "José", "Luis", "Carlos", "Juan", "Miguel", "Jorge", "Fernando", "Diego", "Andrés",
      "Ricardo", "Alejandro", "Manuel", "Eduardo", "Gabriel", "Sebastián", "Mateo", "Rodrigo", "Iván",
      "Antonio", "Francisco", "Javier", "Daniel", "Pedro", "Pablo", "Raúl", "Óscar", "Víctor",
      "Marco", "Rafael", "Julio", "César", "Enrique", "Roberto", "Hugo", "Martín", "Santiago",
      "Adrián", "Emilio", "Ángel", "Gonzalo",
    ],
    firstNamesF: [
      "María", "Rosa", "Carmen", "Ana", "Lucía", "Fernanda", "Camila", "Valentina", "Daniela",
      "Gabriela", "Patricia", "Claudia", "Milagros", "Pilar", "Sofía", "Ximena", "Rocío",
      "Isabel", "Andrea", "Karla", "Diana", "Silvia", "Verónica", "Mónica", "Beatriz", "Elena",
      "Cecilia", "Alicia", "Julia", "Teresa", "Adriana", "Paola", "Vanessa", "Yolanda", "Norma",
      "Carla", "Milena", "Estrella",
    ],
    lastNames: [
      "García", "Rodríguez", "Quispe", "Mamani", "Flores", "Torres", "Vargas", "Salazar",
      "Chávez", "Huamán", "Rojas", "Vega", "Castillo", "Reyes", "Paredes", "Cárdenas",
      "Ramírez", "Gonzales", "Pérez", "Sánchez", "Ramos", "Espinoza", "Aguilar", "Medina",
      "Guerrero", "Ortiz", "Silva", "Cruz", "Delgado", "Herrera", "Campos", "Cabrera",
    ],
  },
  {
    id: "espana",
    label: "España",
    firstNamesM: [
      "Antonio", "Manuel", "José", "Francisco", "David", "Javier", "Daniel", "Carlos",
      "Alejandro", "Pablo", "Álvaro", "Sergio", "Adrián", "Rubén",
      "Diego", "Iván", "Raúl", "Miguel", "Jorge", "Marcos", "Gonzalo", "Ignacio", "Óscar",
      "Víctor", "Fernando", "Ángel", "Enrique", "Salvador", "Guillermo", "Hugo", "Mario",
    ],
    firstNamesF: [
      "María", "Carmen", "Laura", "Marta", "Isabel", "Cristina", "Paula", "Lucía", "Elena",
      "Sara", "Andrea", "Nuria", "Beatriz",
      "Rosa", "Pilar", "Rocío", "Alba", "Irene", "Julia", "Carla", "Silvia", "Victoria",
      "Natalia", "Patricia", "Raquel", "Alicia", "Ainhoa", "Noelia", "Lorena", "Celia",
    ],
    lastNames: [
      "García", "González", "Fernández", "López", "Martínez", "Sánchez", "Pérez", "Gómez",
      "Ruiz", "Díaz", "Moreno", "Muñoz", "Álvarez", "Romero",
      "Alonso", "Navarro", "Torres", "Domínguez", "Vázquez", "Ramos", "Gil", "Serrano",
      "Blanco", "Suárez", "Molina", "Morales", "Ortega", "Castro",
    ],
  },
  {
    id: "anglo",
    label: "EE. UU. / Reino Unido",
    firstNamesM: [
      "James", "John", "Michael", "David", "William", "Robert", "Thomas", "Daniel", "Matthew",
      "Andrew", "Joseph", "Ryan", "Ethan", "Noah",
      "Christopher", "Alexander", "Benjamin", "Samuel", "Henry", "Jack", "Charles", "George",
      "Nicholas", "Anthony", "Kevin", "Brian", "Jason", "Justin", "Aaron", "Adam", "Eric",
      "Steven", "Timothy", "Owen", "Lucas",
    ],
    firstNamesF: [
      "Emma", "Olivia", "Emily", "Sarah", "Jessica", "Ashley", "Elizabeth", "Sophia",
      "Charlotte", "Grace", "Hannah", "Amelia",
      "Abigail", "Madison", "Isabella", "Mia", "Ella", "Avery", "Scarlett", "Victoria",
      "Zoey", "Lily", "Chloe", "Natalie", "Samantha", "Katherine", "Rachel", "Julia",
      "Christina", "Megan", "Lauren",
    ],
    lastNames: [
      "Smith", "Johnson", "Williams", "Brown", "Jones", "Miller", "Davis", "Wilson", "Taylor",
      "Anderson", "Thomas", "Moore", "Clark",
      "Martin", "Lee", "Walker", "Hall", "Allen", "Young", "King", "Wright", "Scott",
      "Green", "Baker", "Adams", "Nelson", "Carter", "Mitchell",
    ],
  },
  {
    id: "italia",
    label: "Italia",
    firstNamesM: [
      "Marco", "Alessandro", "Andrea", "Matteo", "Lorenzo", "Francesco", "Giovanni", "Luca",
      "Davide", "Simone", "Riccardo",
      "Antonio", "Salvatore", "Roberto", "Stefano", "Fabio", "Paolo", "Emanuele", "Filippo",
      "Gabriele", "Tommaso", "Federico", "Vincenzo", "Michele", "Angelo", "Dario",
    ],
    firstNamesF: [
      "Giulia", "Sofia", "Chiara", "Francesca", "Martina", "Alessia", "Valentina", "Elena",
      "Sara", "Federica",
      "Giorgia", "Silvia", "Roberta", "Ilaria", "Beatrice", "Serena", "Arianna", "Camilla",
      "Vittoria", "Aurora", "Noemi", "Ludovica", "Eleonora",
    ],
    lastNames: [
      "Rossi", "Russo", "Ferrari", "Esposito", "Bianchi", "Romano", "Colombo", "Ricci",
      "Marino", "Greco", "Bruno", "Gallo",
      "Conti", "De Luca", "Mancini", "Costa", "Giordano", "Rizzo", "Lombardi", "Moretti",
      "Barbieri", "Fontana", "Santoro", "Mariani",
    ],
  },
  {
    id: "rusia",
    label: "Rusia",
    firstNamesM: [
      "Ivan", "Dmitri", "Alexei", "Sergei", "Mikhail", "Andrei", "Nikolai", "Pavel", "Viktor",
      "Igor", "Yuri", "Vladimir",
      "Boris", "Konstantin", "Roman", "Anton", "Denis", "Artyom", "Timur", "Vadim",
      "Stanislav", "Grigori", "Fyodor", "Leonid", "Maxim", "Vasily",
    ],
    firstNamesF: [
      "Anna", "Maria", "Elena", "Olga", "Natasha", "Ekaterina", "Tatiana", "Svetlana", "Irina",
      "Yulia",
      "Nadia", "Vera", "Galina", "Larisa", "Ksenia", "Alina", "Polina", "Marina",
      "Anastasia", "Vlada", "Yekaterina", "Zinaida",
    ],
    lastNames: [
      "Ivanov", "Smirnov", "Kuznetsov", "Popov", "Sokolov", "Volkov", "Petrov", "Novikov",
      "Morozov", "Fedorov",
      "Vasiliev", "Belov", "Orlov", "Zaitsev", "Pavlov", "Semyonov", "Golubev", "Vinogradov",
      "Bogdanov", "Vorobyov",
    ],
  },
  {
    id: "japon",
    label: "Japón",
    firstNamesM: [
      "Haruto", "Yuto", "Sota", "Ren", "Riku", "Kaito", "Yuki", "Sora", "Hayato", "Takumi",
      "Daiki", "Kenta", "Shota", "Tsubasa", "Kazuki", "Ryo", "Yamato", "Kenji", "Naoki",
      "Hiroshi", "Shinji", "Tatsuya", "Kosuke",
    ],
    firstNamesF: [
      "Yui", "Aoi", "Hina", "Yuna", "Sakura", "Mei", "Rin", "Akari", "Miu", "Yua",
      "Hana", "Nanami", "Ichika", "Kokoro", "Riko", "Airi", "Momoka", "Shiori", "Kaede",
      "Nozomi", "Sayaka",
    ],
    lastNames: [
      "Sato", "Suzuki", "Takahashi", "Tanaka", "Watanabe", "Ito", "Yamamoto", "Nakamura",
      "Kobayashi", "Kato",
      "Yoshida", "Yamada", "Sasaki", "Yamaguchi", "Matsumoto", "Inoue", "Kimura", "Hayashi",
      "Shimizu", "Saito",
    ],
  },
  {
    id: "alemania",
    label: "Alemania",
    firstNamesM: [
      "Maximilian", "Alexander", "Paul", "Felix", "Leon", "Jonas", "Finn", "Lukas", "Elias",
      "Niklas",
      "Sebastian", "Julian", "Tim", "Tom", "David", "Simon", "Moritz", "Benedikt", "Philipp",
      "Florian", "Christian", "Andreas", "Stefan",
    ],
    firstNamesF: [
      "Marie", "Sophie", "Maria", "Emma", "Anna", "Lea", "Lena", "Emilia", "Hannah", "Mia",
      "Laura", "Julia", "Johanna", "Charlotte", "Amelie", "Nele", "Frieda", "Luisa", "Clara",
      "Greta", "Katharina",
    ],
    lastNames: [
      "Müller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker",
      "Schulz", "Hoffmann",
      "Krause", "Werner", "Lange", "Krüger", "Braun", "Zimmermann", "Herrmann", "Köhler",
      "Walter", "König",
    ],
  },
  {
    id: "francia",
    label: "Francia",
    firstNamesM: [
      "Lucas", "Gabriel", "Louis", "Hugo", "Arthur", "Jules", "Léo", "Adam", "Raphaël", "Nathan",
      "Antoine", "Maxime", "Théo", "Baptiste", "Clément", "Alexandre", "Julien", "Romain",
      "Vincent", "Benjamin", "Quentin", "Simon",
    ],
    firstNamesF: [
      "Emma", "Louise", "Jade", "Alice", "Chloé", "Léa", "Manon", "Camille", "Sarah", "Inès",
      "Océane", "Juliette", "Charlotte", "Clémence", "Anaïs", "Élise", "Margaux", "Pauline",
      "Justine", "Éléonore",
    ],
    lastNames: [
      "Martin", "Bernard", "Dubois", "Thomas", "Robert", "Richard", "Petit", "Durand",
      "Leroy", "Moreau",
      "Simon", "Michel", "Lefebvre", "Fournier", "Girard", "Bonnet", "Dupont", "Lambert",
      "Faure", "Mercier",
    ],
  },
  {
    id: "china",
    label: "China",
    firstNamesM: [
      "Wei", "Jun", "Hao", "Tao", "Yang", "Ming", "Bo", "Chao", "Feng", "Qiang",
      "Peng", "Lei", "Gang", "Jian", "Kai", "Sheng", "Long", "Bin", "Cheng", "Xin",
    ],
    firstNamesF: [
      "Xin", "Ying", "Li", "Mei", "Fang", "Jing", "Hui", "Xia", "Yan", "Qing",
      "Ting", "Lan", "Rong", "Ping", "Wen", "Yun", "Shan", "Ning", "Zhen", "Yue",
    ],
    lastNames: [
      "Wang", "Li", "Zhang", "Liu", "Chen", "Yang", "Huang", "Zhao", "Wu", "Zhou",
      "Xu", "Sun", "Ma", "Zhu", "Hu", "Guo", "Lin", "He", "Gao", "Luo",
    ],
  },
  {
    id: "arabe",
    label: "Mundo árabe",
    firstNamesM: [
      "Ahmed", "Mohammed", "Ali", "Omar", "Youssef", "Khalid", "Karim", "Hassan", "Tariq", "Samir",
      "Bilal", "Adam", "Amir", "Zayd", "Waleed", "Faisal", "Sami", "Nabil", "Kareem", "Malik",
    ],
    firstNamesF: [
      "Fatima", "Layla", "Amira", "Yasmin", "Noor", "Zainab", "Salma", "Rania", "Dina", "Huda",
      "Aisha", "Maryam", "Hanan", "Lina", "Reem", "Sana", "Mariam", "Nadia", "Sabrina", "Iman",
    ],
    lastNames: [
      "Al-Sayed", "Hassan", "Ibrahim", "Khalil", "Mansour", "Farouk", "Rahman", "Aziz",
      "Nasser", "Saleh",
      "Sharif", "Hadid", "Farah", "Karim", "Amin", "Najjar", "Haddad", "Fakhoury",
      "Qassem", "Barakat",
    ],
  },
];
