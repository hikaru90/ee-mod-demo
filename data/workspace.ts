import type { BookingPage, Handover, Reminder, ScheduledCall, Seat, TeamQuestion } from '../types'

/** Recurring reminders (Memory › Reminders); Sophie has hers, since visitors use her seat. */
export const reminders: Reminder[] = [
  {
    owner: 'sophie',
    title: 'Fill in my timesheet',
    weekdays: ['FR'],
    time: '16:00',
    note: 'Mira collects the timesheets on Monday.',
  },
  {
    owner: 'sophie',
    title: 'Check the museum microsite texts for open corrections',
    weekdays: ['TU', 'TH'],
    time: '10:00',
  },
  { owner: 'mira', title: 'Send the weekly status to Acme', weekdays: ['FR'], time: '11:00' },
  { owner: 'owner', title: 'Review open proposals and follow-ups', weekdays: ['MO'], time: '08:30' },
  { owner: 'jonas', title: 'Check backups and uptime of the client sites', weekdays: ['MO', 'TH'], time: '09:00' },
]

/** Team questions (Memory › Questions) with the answers they got. */
export const questions: TeamQuestion[] = [
  {
    asker: 'mira',
    text: 'Who can join the Speicherstadt Museum opening next week?',
    tags: ['events', 'museum'],
    answers: [
      { by: 'sophie', text: 'I will be there.' },
      { by: 'owner', text: 'Me too, with the museum board.' },
    ],
  },
  {
    asker: 'tarek',
    text: 'Which font licences do we have for client work?',
    tags: ['design', 'licences'],
    groups: ['Design'],
    answers: [
      {
        by: 'lena',
        text: 'Inter and Source Serif (open licences), plus a web licence for GT Walsheim. The licence files are in Drive.',
      },
    ],
  },
  {
    asker: 'sophie',
    text: 'Does anyone have a contact at a print shop for coffee bags?',
    tags: ['suppliers', 'elbtal'],
    answers: [],
  },
  {
    asker: 'owner',
    text: 'Where should the Christmas dinner be this year?',
    tags: ['team'],
    answers: [
      { by: 'jonas', text: 'The Portuguese place in the Portugiesenviertel again?' },
      { by: 'lena', text: '+1 for the Portuguese place.' },
    ],
  },
]

/** Handover pages (Memory › Handover). */
export const handovers: Handover[] = [
  {
    owner: 'jonas',
    title: 'Handover to Tarek (Jonas off Friday)',
    to: 'tarek',
    entries: [
      {
        topic: 'Acme depot feed',
        sentence: 'The JSON spec is with Emre Yilmaz; he has not answered yet.',
        status: 'in_progress',
      },
      {
        topic: 'Museum load test',
        sentence: 'The load test script is in the repo; it runs against staging on Thursday.',
        status: 'for_info',
      },
      {
        topic: 'Nordlicht release',
        sentence: 'Version 0.9 of the component library waits for a go from Birte Jansen.',
        status: 'decision_needed',
      },
    ],
  },
  {
    owner: 'mira',
    title: 'Client services: open points',
    entries: [
      {
        topic: 'Kranich Bikes proposal',
        sentence: 'The proposal is with the Kranich board, which meets on Tuesday.',
        status: 'in_progress',
        link: '/m/crm',
      },
      {
        topic: 'Fjord Health discovery call',
        sentence: 'Dr. Nils Berg asked for a call next week; no date is set.',
        status: 'decision_needed',
      },
    ],
  },
]

/** Public booking pages (Calendar › Booking pages). */
export const bookingPages: BookingPage[] = [
  {
    owner: 'owner',
    title: 'Intro call with Northwind Studio',
    durationMinutes: 30,
    windows: [
      { weekday: 1, start: '10:00', end: '12:00' },
      { weekday: 3, start: '14:00', end: '16:00' },
    ],
  },
  {
    owner: 'sophie',
    title: 'Content interview',
    durationMinutes: 45,
    windows: [
      { weekday: 0, start: '13:00', end: '17:00' },
      { weekday: 2, start: '09:00', end: '12:00' },
    ],
  },
]

/** Video calls with an agenda (Calls), booked with colleagues only. */
export const calls: ScheduledCall[] = [
  {
    host: 'lena',
    title: 'Design crit: Elbtal packaging',
    attendees: ['sophie', 'tarek'],
    week: 0,
    weekday: 4,
    start: '14:00',
    minutes: 45,
    notes: 'Bring printed mock-ups of the 250 g and 1 kg bags.',
    agenda: [
      { title: 'Front labels, routes A and B', minutes: 15 },
      { title: 'Back label texts', minutes: 15 },
      { title: 'What goes to the printer', minutes: 10 },
    ],
  },
  {
    host: 'mira',
    title: 'Weekly project check-in',
    attendees: ['owner', 'lena', 'jonas', 'tarek', 'sophie'],
    week: 1,
    weekday: 1,
    start: '11:00',
    minutes: 30,
    agenda: [
      { title: 'Acme relaunch', minutes: 8 },
      { title: 'Elbtal shop', minutes: 7 },
      { title: 'Nordlicht design system', minutes: 7 },
      { title: 'Museum go-live', minutes: 8 },
    ],
  },
]

/** The org chart: who reports to whom and what each seat is accountable for. */
export const seats: Seat[] = [
  {
    who: 'owner',
    reportsTo: null,
    accountabilities: ['Studio strategy and finances', 'New business', 'Client relationships at board level'],
  },
  {
    who: 'mira',
    reportsTo: 'owner',
    accountabilities: ['Project plans and budgets', 'Weekly client status', 'Team scheduling'],
  },
  {
    who: 'lena',
    reportsTo: 'owner',
    accountabilities: ['Brand and visual design', 'Design reviews', 'Design team'],
  },
  {
    who: 'jonas',
    reportsTo: 'owner',
    accountabilities: ['Architecture and hosting', 'Code reviews', 'Uptime of client sites'],
  },
  { who: 'tarek', reportsTo: 'jonas', accountabilities: ['Frontend builds', 'Accessibility and performance'] },
  { who: 'sophie', reportsTo: 'lena', accountabilities: ['UX research', 'Website copy and content'] },
]
