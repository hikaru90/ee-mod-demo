import type { Coworker, Crm, Deck, Newsletter, SocialPost, Support, Wish, Workbook } from '../../types'

/**
 * Das CRM (deutsch): jede Kundenfirma und jeder Kontakt wird ein Datensatz (aus team.ts und
 * contacts.ts); hier stehen die Deals in der Vertriebspipeline und Notizen zu Firmen.
 */
export const crm: Crm = {
  pipeline: {
    title: 'Vertrieb',
    stages: ['Lead', 'Erstgespräch', 'Angebot verschickt', 'Verhandlung', 'Gewonnen', 'Verloren'],
  },
  deals: [
    {
      name: 'Acme Logistics: Website-Relaunch',
      company: 'acme',
      people: ['acme-brandt', 'acme-kraus'],
      owner: 'owner',
      dealStage: 'Won',
      pipelineStage: 'Gewonnen',
      valueEur: 62000,
      closeDay: -34,
    },
    {
      name: 'Acme Logistics: Hosting und Pflege, erstes Jahr',
      company: 'acme',
      people: ['acme-yilmaz'],
      owner: 'jonas',
      dealStage: 'In progress',
      pipelineStage: 'Verhandlung',
      valueEur: 10800,
      closeDay: 14,
      note: 'Emre Yilmaz hat nach einer Verfügbarkeitsklausel von 99,9 % und Hosting in Deutschland gefragt.',
    },
    {
      name: 'Kranich Bikes: Händlersuche und Shop',
      company: 'kranich',
      people: ['kranich-wolf', 'kranich-hahn'],
      owner: 'owner',
      dealStage: 'In progress',
      pipelineStage: 'Angebot verschickt',
      valueEur: 48000,
      closeDay: 9,
      note: 'Angebot ist raus; die Geschäftsführung von Kranich tagt am Dienstag.',
    },
    {
      name: 'Elbtal Coffee: Markenauffrischung und Shop',
      company: 'elbtal',
      people: ['elbtal-schulz'],
      owner: 'lena',
      dealStage: 'Won',
      pipelineStage: 'Gewonnen',
      valueEur: 24500,
      closeDay: -60,
    },
    {
      name: 'Hafenblick Hotels: Buchungsseite für drei Hotels',
      company: 'hafenblick',
      people: ['hafenblick-lorenz'],
      owner: 'mira',
      dealStage: 'In progress',
      pipelineStage: 'Erstgespräch',
      valueEur: 36000,
      closeDay: 45,
    },
    {
      name: 'Fjord Health: ein Buchungstool für fünf Praxen',
      company: 'fjord',
      people: ['fjord-berg', 'fjord-arslan'],
      owner: 'owner',
      dealStage: 'Lead',
      pipelineStage: 'Lead',
      valueEur: 30000,
      closeDay: 70,
      note: 'Dr. Nils Berg beim Startup-Frühstück kennengelernt. Die fünf Praxen nutzen heute drei Buchungstools.',
    },
    {
      name: 'Nordlicht Energy: Designsystem',
      company: 'nordlicht',
      people: ['nordlicht-jansen'],
      owner: 'jonas',
      dealStage: 'Won',
      pipelineStage: 'Gewonnen',
      valueEur: 41000,
      closeDay: -90,
    },
    {
      name: 'Brückner & Partner: Website-Auffrischung',
      company: 'brueckner',
      people: ['brueckner-brueckner'],
      owner: 'owner',
      dealStage: 'Lost',
      pipelineStage: 'Verloren',
      valueEur: 14000,
      closeDay: -20,
      note: 'Dr. Ulrike Brückner hat geschrieben, dass die Kanzlei ihre jetzige Website noch ein Jahr behält.',
    },
  ],
  companyNotes: [
    {
      company: 'acme',
      author: 'mira',
      title: 'Wer bei Acme entscheidet',
      body: 'Holger Brandt (Geschäftsführer) unterschreibt. Daniela Kraus (Marketing) gibt Entwürfe frei. Emre Yilmaz (IT) verantwortet Hosting und die Depotdaten.',
    },
    {
      company: 'kranich',
      author: 'owner',
      title: 'Hintergrund zu Kranich Bikes',
      body: 'Rund 420 Händler in Deutschland, Österreich und den Niederlanden. Der jetzige Shop läuft auf Magento 2.',
    },
    {
      company: 'hafenblick',
      author: 'mira',
      title: 'Erstes Gespräch mit Marie Lorenz',
      body: 'Drei Hotels, eine Buchungsmaschine (sie nutzen einen externen Channel-Manager). Wünscht sich eine Website mit einer Seite pro Hotel.',
    },
  ],
}

/** KI-Kolleg:innen (Co-Worker + Organigramm). Jede postet in ihrem Rhythmus in einem Kanal. */
export const coworkers: Coworker[] = [
  {
    template: 'marketing-manager',
    name: 'Nova',
    reportsTo: 'owner',
    avatar: 'orbit',
    rhythm: {
      channel: 'general',
      weekdays: ['MO'],
      time: '09:00',
      instruction:
        'Poste drei Ideen für die LinkedIn-Beiträge dieser Woche über Kundenprojekte von Northwind Studio, jede in einer Zeile, in der Markenstimme.',
    },
  },
  {
    template: 'ops-analyst',
    name: 'Otto',
    reportsTo: 'mira',
    avatar: 'blocks',
    rhythm: {
      channel: 'general',
      weekdays: ['FR'],
      time: '15:00',
      instruction:
        'Poste die Woche in Zahlen: erledigte Aufgaben, überfällige Aufgaben und die Projekte mit den nächsten Fristen.',
    },
  },
]

/** Wünsch dir was: Verbesserungen, die sich das Team gewünscht hat, mit Stimmen. */
export const wishes: Wish[] = [
  {
    author: 'mira',
    title: 'Projektbudgets neben den gebuchten Stunden anzeigen',
    kind: 'idea',
    area: 'memory',
    votes: [
      { by: 'owner', direction: 1 },
      { by: 'jonas', direction: 1 },
    ],
  },
  {
    author: 'tarek',
    title: 'Codeblöcke in Nachrichten sollen beim Einfügen ihre Einrückung behalten',
    kind: 'bug',
    area: 'messages',
    votes: [{ by: 'jonas', direction: 1 }],
  },
  {
    author: 'lena',
    title: 'Zwei Versionen einer Designdatei in Drive nebeneinander vergleichen',
    kind: 'idea',
    area: 'drive',
    votes: [
      { by: 'sophie', direction: 1 },
      { by: 'tarek', direction: 1 },
      { by: 'owner', direction: 1 },
    ],
  },
  {
    author: 'sophie',
    title: 'Eine Wortzählung unter dem Editor',
    kind: 'polish',
    area: 'drive',
    votes: [{ by: 'lena', direction: 1 }],
  },
]

/** Marke › Social: Beiträge im Stil der Marke, keiner davon in den Netzwerken veröffentlicht. */
export const socialPosts: SocialPost[] = [
  {
    title: 'Start der Museums-Microsite',
    format: 'square',
    headline: 'Hafenstimmen ist online',
    body: '18 Objekte, 18 Stimmen aus der Speicherstadt.',
    cta: 'Jetzt reinhören',
    mode: 'dark',
    networks: ['linkedin', 'instagram'],
    captions: {
      linkedin:
        'Hafenstimmen ist online: 18 Objekte aus dem Speicherstadt-Museum, jedes mit einer Stimme und einem Transkript. Entstanden in zehn Wochen zusammen mit dem Museumsteam.',
      instagram: '18 Objekte. 18 Stimmen. Hafenstimmen ist online. 🎧',
    },
    status: 'ready',
    plannedDay: 6,
  },
  {
    title: 'Elbtal Coffee: hinter dem Logo',
    format: 'portrait',
    headline: 'Zwei Wege, eine Rösterei',
    body: 'Wie wir ein neues Logo auf 250-g-Tüten und als 32-px-Favicon getestet haben.',
    mode: 'light',
    networks: ['linkedin'],
    captions: {
      linkedin:
        'Ein Logo muss auf einer Kaffeetüte funktionieren und als Favicon mit 32 px. Für Elbtal Coffee Roasters haben wir beide Entwürfe in beiden Größen getestet, bevor die Entscheidung fiel.',
    },
    status: 'draft',
    plannedDay: 12,
  },
  {
    title: 'Wir stellen ein: Frontend-Entwickler:in',
    format: 'landscape',
    headline: 'Komm zu Northwind Studio',
    body: 'Frontend-Entwickler:in, Hamburg oder remote.',
    cta: 'Zur Stelle',
    mode: 'light',
    networks: ['linkedin', 'x'],
    captions: {
      linkedin:
        'Wir suchen eine:n Frontend-Entwickler:in für unser sechsköpfiges Studio in Hamburg. Svelte, Barrierefreiheit, Designsysteme.',
      x: 'Northwind Studio sucht eine:n Frontend-Entwickler:in in Hamburg.',
    },
    status: 'posted',
  },
]

/** Der Studio-Newsletter: Abonnent:innen schon bestätigt, eine Baukasten-Mail, ein nicht versendeter Kampagnenentwurf. */
export const newsletter: Newsletter = {
  list: { name: 'Studio-Notizen', emoji: '📮' },
  subscribers: [
    { email: 'anna@elbtal-coffee.example', firstName: 'Anna', lastName: 'Schulz' },
    { email: 'd.kraus@acme-logistics.example', firstName: 'Daniela', lastName: 'Kraus' },
    { email: 'm.lorenz@hafenblick-hotels.example', firstName: 'Marie', lastName: 'Lorenz' },
    { email: 'k.friedrich@speicherstadt-museum.example', firstName: 'Katrin', lastName: 'Friedrich' },
    { email: 'b.jansen@nordlicht-energy.example', firstName: 'Birte', lastName: 'Jansen' },
    { email: 'hello@grafikbuero-nord.example', firstName: 'Jana', lastName: 'Peters' },
    { email: 'info@alsterwerk.example', firstName: 'Malte', lastName: 'Krüger' },
  ],
  template: {
    name: 'Studio-Notizen: Dezember',
    description:
      'Vierteljährlicher Studio-Newsletter für Kund:innen und Freund:innen: der Museumsstart, die Elbtal-Auffrischung, ein Tipp zu barrierefreiem Design.',
    tags: ['newsletter'],
  },
  campaign: {
    name: 'Studio-Notizen: Dezember',
    subject: 'Hafenstimmen, eine neue Kaffeemarke und ein Tipp zur Barrierefreiheit',
    preheader: 'Was wir in diesem Quartal bei Northwind Studio gebaut haben.',
  },
}

/** Der Support-Chat auf der Website des Studios, und wer Dienst hat. */
export const support: Support = {
  site: { name: 'northwind-studio.example', origins: ['https://northwind-studio.example'] },
  areas: ['Website und Hosting', 'Projekte und Zeitpläne', 'Rechnungen'],
  defaultPerson: 'mira',
  duty: [
    { who: 'mira', weekday: 1, start: '09:00', end: '17:00' },
    { who: 'jonas', weekday: 2, start: '09:00', end: '17:00' },
    { who: 'mira', weekday: 3, start: '09:00', end: '17:00' },
    { who: 'tarek', weekday: 4, start: '09:00', end: '17:00' },
    { who: 'jonas', weekday: 5, start: '09:00', end: '15:00' },
  ],
  pickupMinutes: 15,
}

/** Excel-Arbeitsmappen in Drive: '=' beginnt eine Formel. */
export const workbooks: Workbook[] = [
  {
    name: 'Projektbudgets',
    author: 'mira',
    sheet: [
      ['Projekt', 'Budget (EUR)', 'Stunden geplant', 'Stunden gebucht', 'Stunden übrig', 'Verbraucht'],
      ['Acme Logistics Relaunch', 62000, 620, 410, '=C2-D2', '=D2/C2'],
      ['Elbtal Coffee Auffrischung und Shop', 24500, 245, 190, '=C3-D3', '=D3/C3'],
      ['Nordlicht Designsystem', 41000, 410, 150, '=C4-D4', '=D4/C4'],
      ['Speicherstadt-Museum Microsite', 28000, 280, 262, '=C5-D5', '=D5/C5'],
      ['Summe', '=SUM(B2:B5)', '=SUM(C2:C5)', '=SUM(D2:D5)', '=C6-D6', '=D6/C6'],
    ],
  },
]

/** Foliensätze (Artefakte in Drive). */
export const decks: Deck[] = [
  {
    name: 'Kranich Bikes: Angebotspräsentation',
    author: 'owner',
    slides: [
      '# Kranich Bikes\n\n## Ein Shop, 420 Händler\n\nNorthwind Studio · Angebotspräsentation',
      '## Was wir gehört haben\n\n- Der Magento-Shop ist schwer zu ändern\n- Händler sind auf der Karte schwer zu finden\n- Probefahrten werden per Telefon gebucht',
      '## Was wir vorschlagen\n\n- Ein Headless-Shop für Lasten- und Stadträder\n- Eine Händlersuche mit Filtern und Buchung von Probefahrten\n- Deutsch, Englisch und Niederländisch',
      '## Zeitplan\n\n14 Wochen: Analyse 2 · Design 4 · Umsetzung 6 · Start 2',
      '## Investition\n\n48.000 EUR Festpreis\n\n900 EUR pro Monat für Hosting und Pflege',
      '## Euer Team\n\nMira Petersen · Lena Hoffmann · Jonas Becker · Tarek Aydin',
    ],
  },
]
