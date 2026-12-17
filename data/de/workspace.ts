import type { BookingPage, Handover, Reminder, ScheduledCall, Seat, TeamQuestion } from '../../types'

/** Wiederkehrende Erinnerungen (Gedächtnis › Erinnerungen); Sophie hat ihre, weil Besucher:innen ihren Platz nutzen. */
export const reminders: Reminder[] = [
  {
    owner: 'sophie',
    title: 'Meinen Stundenzettel ausfüllen',
    weekdays: ['FR'],
    time: '16:00',
    note: 'Mira sammelt die Stundenzettel am Montag ein.',
  },
  {
    owner: 'sophie',
    title: 'Texte der Museums-Microsite auf offene Korrekturen prüfen',
    weekdays: ['TU', 'TH'],
    time: '10:00',
  },
  { owner: 'mira', title: 'Wochenstatus an Acme schicken', weekdays: ['FR'], time: '11:00' },
  { owner: 'owner', title: 'Offene Angebote und Nachfassaktionen durchgehen', weekdays: ['MO'], time: '08:30' },
  { owner: 'jonas', title: 'Backups und Verfügbarkeit der Kundenseiten prüfen', weekdays: ['MO', 'TH'], time: '09:00' },
]

/** Team-Fragen (Gedächtnis › Fragen) mit den Antworten, die sie bekommen haben. */
export const questions: TeamQuestion[] = [
  {
    asker: 'mira',
    text: 'Wer kann nächste Woche zur Eröffnung im Speicherstadt-Museum mitkommen?',
    tags: ['termine', 'museum'],
    answers: [
      { by: 'sophie', text: 'Ich bin dabei.' },
      { by: 'owner', text: 'Ich auch, zusammen mit dem Museumsvorstand.' },
    ],
  },
  {
    asker: 'tarek',
    text: 'Welche Schriftlizenzen haben wir für Kundenprojekte?',
    tags: ['design', 'lizenzen'],
    groups: ['Design'],
    answers: [
      {
        by: 'lena',
        text: 'Inter und Source Serif (freie Lizenzen), dazu eine Weblizenz für GT Walsheim. Die Lizenzdateien liegen in Drive.',
      },
    ],
  },
  {
    asker: 'sophie',
    text: 'Hat jemand einen Kontakt zu einer Druckerei für Kaffeetüten?',
    tags: ['lieferanten', 'elbtal'],
    answers: [],
  },
  {
    asker: 'owner',
    text: 'Wo machen wir dieses Jahr das Weihnachtsessen?',
    tags: ['team'],
    answers: [
      { by: 'jonas', text: 'Wieder beim Portugiesen im Portugiesenviertel?' },
      { by: 'lena', text: '+1 für den Portugiesen.' },
    ],
  },
]

/** Übergaben (Gedächtnis › Übergabe). */
export const handovers: Handover[] = [
  {
    owner: 'jonas',
    title: 'Übergabe an Tarek (Jonas hat Freitag frei)',
    to: 'tarek',
    entries: [
      {
        topic: 'Acme-Depotfeed',
        sentence: 'Die JSON-Spezifikation liegt bei Emre Yilmaz; er hat noch nicht geantwortet.',
        status: 'in_progress',
      },
      {
        topic: 'Lasttest Museum',
        sentence: 'Das Lasttest-Skript liegt im Repo; es läuft am Donnerstag gegen Staging.',
        status: 'for_info',
      },
      {
        topic: 'Nordlicht-Release',
        sentence: 'Version 0.9 der Komponentenbibliothek wartet auf ein Go von Birte Jansen.',
        status: 'decision_needed',
      },
    ],
  },
  {
    owner: 'mira',
    title: 'Kundenbetreuung: offene Punkte',
    entries: [
      {
        topic: 'Angebot Kranich Bikes',
        sentence: 'Das Angebot liegt bei der Geschäftsführung von Kranich, die am Dienstag tagt.',
        status: 'in_progress',
        link: '/m/crm',
      },
      {
        topic: 'Erstgespräch Fjord Health',
        sentence: 'Dr. Nils Berg hat um ein Gespräch nächste Woche gebeten; ein Termin steht noch nicht.',
        status: 'decision_needed',
      },
    ],
  },
]

/** Öffentliche Buchungsseiten (Kalender › Buchungsseiten). */
export const bookingPages: BookingPage[] = [
  {
    owner: 'owner',
    title: 'Kennenlerngespräch mit Northwind Studio',
    durationMinutes: 30,
    windows: [
      { weekday: 1, start: '10:00', end: '12:00' },
      { weekday: 3, start: '14:00', end: '16:00' },
    ],
  },
  {
    owner: 'sophie',
    title: 'Content-Interview',
    durationMinutes: 45,
    windows: [
      { weekday: 0, start: '13:00', end: '17:00' },
      { weekday: 2, start: '09:00', end: '12:00' },
    ],
  },
]

/** Videocalls mit Agenda (Calls), nur mit Kolleg:innen gebucht. */
export const calls: ScheduledCall[] = [
  {
    host: 'lena',
    title: 'Design-Kritik: Elbtal-Verpackung',
    attendees: ['sophie', 'tarek'],
    week: 0,
    weekday: 4,
    start: '14:00',
    minutes: 45,
    notes: 'Bitte gedruckte Mock-ups der 250-g- und 1-kg-Tüten mitbringen.',
    agenda: [
      { title: 'Vorderetiketten, Entwurf A und B', minutes: 15 },
      { title: 'Texte für das Rückenetikett', minutes: 15 },
      { title: 'Was in den Druck geht', minutes: 10 },
    ],
  },
  {
    host: 'mira',
    title: 'Wöchentlicher Projekt-Check-in',
    attendees: ['owner', 'lena', 'jonas', 'tarek', 'sophie'],
    week: 1,
    weekday: 1,
    start: '11:00',
    minutes: 30,
    agenda: [
      { title: 'Acme-Relaunch', minutes: 8 },
      { title: 'Elbtal-Shop', minutes: 7 },
      { title: 'Nordlicht-Designsystem', minutes: 7 },
      { title: 'Museum-Go-live', minutes: 8 },
    ],
  },
]

/** Das Organigramm: wer an wen berichtet und wofür jede Position verantwortlich ist. */
export const seats: Seat[] = [
  {
    who: 'owner',
    reportsTo: null,
    accountabilities: ['Strategie und Finanzen des Studios', 'Neugeschäft', 'Kundenbeziehungen auf Geschäftsführungsebene'],
  },
  {
    who: 'mira',
    reportsTo: 'owner',
    accountabilities: ['Projektpläne und Budgets', 'Wöchentlicher Kundenstatus', 'Einsatzplanung im Team'],
  },
  {
    who: 'lena',
    reportsTo: 'owner',
    accountabilities: ['Marken- und Visual Design', 'Design-Reviews', 'Designteam'],
  },
  {
    who: 'jonas',
    reportsTo: 'owner',
    accountabilities: ['Architektur und Hosting', 'Code-Reviews', 'Verfügbarkeit der Kundenseiten'],
  },
  { who: 'tarek', reportsTo: 'jonas', accountabilities: ['Frontend-Umsetzung', 'Barrierefreiheit und Performance'] },
  { who: 'sophie', reportsTo: 'lena', accountabilities: ['UX-Research', 'Website-Texte und Inhalte'] },
]
