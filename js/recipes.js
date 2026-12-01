// Ugrađeni recepti. Pisani su latinicom; aplikacija ih sama prebacuje u ćirilicu.
//
// Format recepta:
//   id          jedinstveni naziv bez razmaka
//   title       naziv jela
//   description kratak opis
//   emoji       sličica za listu
//   servings    za koliko osoba su date količine
//   minutes     ukupno vreme pripreme u minutima
//   tags        oznake, npr. "posno", "vege"
//   ingredients [{ amount, unit, name, group? }]  amount može biti null ("po ukusu")
//   steps       [{ title, text, timer?, uses? }]   timer je u minutima; uses su redni brojevi
//               sastojaka (od 0) koji se koriste u tom koraku

export const RECIPES = [
  {
    id: "posni-burger-od-pasulja",
    title: "Posni burger od crvenog pasulja",
    description: "Pljeskavice od pasulja i ovsenih pahuljica, pečene na grilu i služene u zemički.",
    emoji: "🍔",
    servings: 4,
    minutes: 35,
    tags: ["posno", "vege"],
    ingredients: [
      { group: "Pljeskavice", amount: 500, unit: "g", name: "kuvan crveni pasulj (oceđen)" },
      { group: "Pljeskavice", amount: 1, unit: "", name: "crveni luk, sitno seckan" },
      { group: "Pljeskavice", amount: 2, unit: "čena", name: "belog luka" },
      { group: "Pljeskavice", amount: 3, unit: "kašike", name: "svež peršun, seckan" },
      { group: "Pljeskavice", amount: 60, unit: "g", name: "ovsene pahuljice" },
      { group: "Pljeskavice", amount: 2, unit: "kašike", name: "brašno" },
      { group: "Pljeskavice", amount: 1, unit: "kašičica", name: "kumin" },
      { group: "Pljeskavice", amount: 1, unit: "kašičica", name: "mlevena slatka paprika" },
      { group: "Pljeskavice", amount: 1, unit: "kašičica", name: "so" },
      { group: "Pljeskavice", amount: 1, unit: "kašika", name: "senf" },
      { group: "Pljeskavice", amount: 1, unit: "kašika", name: "soja sos (po želji)" },
      { group: "Za serviranje", amount: 4, unit: "", name: "zemičke za burger" },
      { group: "Za serviranje", amount: 4, unit: "kašike", name: "ajvar" },
      { group: "Za serviranje", amount: 2, unit: "", name: "pečene paprike" },
      { group: "Za serviranje", amount: 1, unit: "", name: "crveni luk, na kolutove" },
      { group: "Za serviranje", amount: 4, unit: "kašike", name: "posni majonez" }
    ],
    steps: [
      { title: "Izgnječi pasulj", uses: [0], text: "Ocedi pasulj i izgnječi ga gnječilicom za krompir u većoj činiji. Ne mora da bude potpuno glatko, poneko zrno daje teksturu." },
      { title: "Dodaj povrće", uses: [1, 2, 3], text: "Dodaj sitno seckan crveni luk, izgnječen ili sitno seckan beli luk i seckan peršun." },
      { title: "Dodaj suve sastojke", uses: [4, 5, 6, 7, 8], text: "Dodaj ovsene pahuljice, brašno, kumin, mlevenu papriku i so." },
      { title: "Začini i izmešaj", uses: [9, 10], text: "Dodaj senf i soja sos, pa sve rukama dobro izmešaj. Ostavi smesu da odstoji da pahuljice upiju vlagu i smesa se stegne.", timer: 10 },
      { title: "Oblikuj pljeskavice", text: "Podeli smesu na onoliko delova koliko praviš burgera, napravi kugle i spljošti ih u pljeskavice debljine oko 1,5 cm. Ako se lepi za ruke, nakvasi ruke vodom." },
      { title: "Ispeci", text: "Peci na kontakt grilu ili nauljenom tiganju na srednje jakoj vatri, 4 do 5 minuta sa svake strane, dok ne dobiju koricu.", timer: 5 },
      { title: "Složi burger", uses: [11, 12, 13, 14, 15], text: "Premaži donju zemičku ajvarom, stavi pljeskavicu, pečenu papriku i kolutove crvenog luka, dodaj posni majonez i poklopi gornjom polovinom zemičke." }
    ]
  }
];
