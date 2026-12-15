import type { Coworker, Crm, Deck, Newsletter, SocialPost, Support, Wish, Workbook } from '../types'

/**
 * The CRM: every client company and contact becomes a record (from team.ts and
 * contacts.ts); these are the deals in the sales pipeline and notes on companies.
 */
export const crm: Crm = {
  pipeline: {
    title: 'Sales',
    stages: ['Lead', 'Discovery', 'Proposal sent', 'Negotiation', 'Won', 'Lost'],
  },
  deals: [
    {
      name: 'Acme Logistics: website relaunch',
      company: 'acme',
      people: ['acme-brandt', 'acme-kraus'],
      owner: 'owner',
      dealStage: 'Won',
      pipelineStage: 'Won',
      valueEur: 62000,
      closeDay: -34,
    },
    {
      name: 'Acme Logistics: hosting and care, year 1',
      company: 'acme',
      people: ['acme-yilmaz'],
      owner: 'jonas',
      dealStage: 'In progress',
      pipelineStage: 'Negotiation',
      valueEur: 10800,
      closeDay: 14,
      note: 'Emre Yilmaz asked for a 99.9 % uptime clause and hosting in Germany.',
    },
    {
      name: 'Kranich Bikes: dealer locator and shop',
      company: 'kranich',
      people: ['kranich-wolf', 'kranich-hahn'],
      owner: 'owner',
      dealStage: 'In progress',
      pipelineStage: 'Proposal sent',
      valueEur: 48000,
      closeDay: 9,
      note: 'Proposal sent; the Kranich board meets on Tuesday.',
    },
    {
      name: 'Elbtal Coffee: brand refresh and shop',
      company: 'elbtal',
      people: ['elbtal-schulz'],
      owner: 'lena',
      dealStage: 'Won',
      pipelineStage: 'Won',
      valueEur: 24500,
      closeDay: -60,
    },
    {
      name: 'Hafenblick Hotels: booking site for three hotels',
      company: 'hafenblick',
      people: ['hafenblick-lorenz'],
      owner: 'mira',
      dealStage: 'In progress',
      pipelineStage: 'Discovery',
      valueEur: 36000,
      closeDay: 45,
    },
    {
      name: 'Fjord Health: one booking tool for five clinics',
      company: 'fjord',
      people: ['fjord-berg', 'fjord-arslan'],
      owner: 'owner',
      dealStage: 'Lead',
      pipelineStage: 'Lead',
      valueEur: 30000,
      closeDay: 70,
      note: 'Met Dr. Nils Berg at the Startup Breakfast. Five clinics use three booking tools today.',
    },
    {
      name: 'Nordlicht Energy: design system',
      company: 'nordlicht',
      people: ['nordlicht-jansen'],
      owner: 'jonas',
      dealStage: 'Won',
      pipelineStage: 'Won',
      valueEur: 41000,
      closeDay: -90,
    },
    {
      name: 'Brückner & Partner: website refresh',
      company: 'brueckner',
      people: ['brueckner-brueckner'],
      owner: 'owner',
      dealStage: 'Lost',
      pipelineStage: 'Lost',
      valueEur: 14000,
      closeDay: -20,
      note: 'Dr. Ulrike Brückner wrote that the firm chose to keep its current site for another year.',
    },
  ],
  companyNotes: [
    {
      company: 'acme',
      author: 'mira',
      title: 'Who decides at Acme',
      body: 'Holger Brandt (managing director) signs. Daniela Kraus (marketing) approves designs. Emre Yilmaz (IT) owns hosting and the depot data.',
    },
    {
      company: 'kranich',
      author: 'owner',
      title: 'Kranich Bikes background',
      body: 'Around 420 dealers in Germany, Austria and the Netherlands. The current shop runs on Magento 2.',
    },
    {
      company: 'hafenblick',
      author: 'mira',
      title: 'First call with Marie Lorenz',
      body: 'Three hotels, one booking engine (they use an external channel manager). Wants one site with a page per hotel.',
    },
  ],
}

/** AI co-workers (Co-workers + org chart). Each posts in a channel on its rhythm. */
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
        'Post three ideas for this week’s LinkedIn posts about Northwind Studio’s client work, each in one line, in the brand voice.',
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
        'Post the week in numbers: tasks done, tasks overdue and the projects with the nearest deadlines.',
    },
  },
]

/** Make a wish: improvements the team asked for, with votes. */
export const wishes: Wish[] = [
  {
    author: 'mira',
    title: 'Show project budgets next to the hours booked',
    kind: 'idea',
    area: 'memory',
    votes: [
      { by: 'owner', direction: 1 },
      { by: 'jonas', direction: 1 },
    ],
  },
  {
    author: 'tarek',
    title: 'Code blocks in messages should keep their indentation when pasted',
    kind: 'bug',
    area: 'messages',
    votes: [{ by: 'jonas', direction: 1 }],
  },
  {
    author: 'lena',
    title: 'Let me compare two versions of a design file side by side in Drive',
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
    title: 'A word count under the editor',
    kind: 'polish',
    area: 'drive',
    votes: [{ by: 'lena', direction: 1 }],
  },
]

/** Brand › Social: posts in the brand's style, none posted to the networks. */
export const socialPosts: SocialPost[] = [
  {
    title: 'Museum microsite launch',
    format: 'square',
    headline: 'Harbour Voices is live',
    body: '18 objects, 18 voices from the Speicherstadt.',
    cta: 'Listen now',
    mode: 'dark',
    networks: ['linkedin', 'instagram'],
    captions: {
      linkedin:
        'Harbour Voices is live: 18 objects from the Speicherstadt Museum, each with a voice and a transcript. Built with the museum team over ten weeks.',
      instagram: '18 objects. 18 voices. Harbour Voices is live. 🎧',
    },
    status: 'ready',
    plannedDay: 6,
  },
  {
    title: 'Elbtal Coffee: behind the logo',
    format: 'portrait',
    headline: 'Two routes, one roastery',
    body: 'How we tested a new logo on 250 g bags and 32 px favicons.',
    mode: 'light',
    networks: ['linkedin'],
    captions: {
      linkedin:
        'A logo has to work on a coffee bag and as a 32 px favicon. For Elbtal Coffee Roasters we tested both routes at both sizes before choosing.',
    },
    status: 'draft',
    plannedDay: 12,
  },
  {
    title: 'We are hiring: frontend developer',
    format: 'landscape',
    headline: 'Join Northwind Studio',
    body: 'Frontend developer, Hamburg or remote.',
    cta: 'See the job',
    mode: 'light',
    networks: ['linkedin', 'x'],
    captions: {
      linkedin:
        'We are looking for a frontend developer to join our six-person studio in Hamburg. Svelte, accessibility, design systems.',
      x: 'Northwind Studio is hiring a frontend developer in Hamburg.',
    },
    status: 'posted',
  },
]

/** The studio newsletter: subscribers already confirmed, a builder email, an unsent campaign draft. */
export const newsletter: Newsletter = {
  list: { name: 'Studio notes', emoji: '📮' },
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
    name: 'Studio notes: December',
    description:
      'Quarterly studio newsletter for clients and friends: the museum launch, the Elbtal refresh, one tip on accessible design.',
    tags: ['newsletter'],
  },
  campaign: {
    name: 'Studio notes: December',
    subject: 'Harbour Voices, a new coffee brand and one accessibility tip',
    preheader: 'What we built this quarter at Northwind Studio.',
  },
}

/** The support chat on the studio's website, and who is on duty. */
export const support: Support = {
  site: { name: 'northwind-studio.example', origins: ['https://northwind-studio.example'] },
  areas: ['Website and hosting', 'Projects and timelines', 'Billing'],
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

/** Excel workbooks in Drive: '=' starts a formula. */
export const workbooks: Workbook[] = [
  {
    name: 'Project budgets',
    author: 'mira',
    sheet: [
      ['Project', 'Budget (EUR)', 'Hours planned', 'Hours booked', 'Hours left', 'Used'],
      ['Acme Logistics relaunch', 62000, 620, 410, '=C2-D2', '=D2/C2'],
      ['Elbtal Coffee refresh and shop', 24500, 245, 190, '=C3-D3', '=D3/C3'],
      ['Nordlicht design system', 41000, 410, 150, '=C4-D4', '=D4/C4'],
      ['Speicherstadt Museum microsite', 28000, 280, 262, '=C5-D5', '=D5/C5'],
      ['Total', '=SUM(B2:B5)', '=SUM(C2:C5)', '=SUM(D2:D5)', '=C6-D6', '=D6/C6'],
    ],
  },
]

/** Slide decks (artifacts in Drive). */
export const decks: Deck[] = [
  {
    name: 'Kranich Bikes: proposal presentation',
    author: 'owner',
    slides: [
      '# Kranich Bikes\n\n## One shop, 420 dealers\n\nNorthwind Studio · proposal presentation',
      '## What we heard\n\n- The Magento shop is hard to change\n- Dealers are hard to find on the map\n- Test rides are booked by phone',
      '## What we propose\n\n- A headless shop for cargo and city bikes\n- A dealer locator with filters and test-ride booking\n- German, English and Dutch',
      '## Timeline\n\n14 weeks: discovery 2 · design 4 · build 6 · launch 2',
      '## Investment\n\nEUR 48,000 fixed\n\nEUR 900 per month for hosting and care',
      '## Your team\n\nMira Petersen · Lena Hoffmann · Jonas Becker · Tarek Aydin',
    ],
  },
]
