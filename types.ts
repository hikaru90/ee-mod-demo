/**
 * The demo company's dataset shape (plan/phase-demo-company.md DC1). Plain
 * data: people are referred to by handle ('owner' = whoever claimed the box),
 * dates as day offsets from the run day, so the demo always looks current.
 */

/** 'owner' is the person who claimed the company; every other handle is a teammate. */
export type PersonHandle = string
export const OWNER: PersonHandle = 'owner'

export type Teammate = {
  handle: PersonHandle
  firstName: string
  lastName: string
  email: string
  role: 'admin' | 'member'
  /** What they do at Northwind (shown in notes and messages, never an evaluation). */
  title: string
}

export type ClientCompany = {
  id: string
  name: string
  /** Its web domain (a reserved .example name): the CRM company's key, matching its contacts' addresses. */
  domain: string
  city: string
  /** What the company does, in a line. */
  about: string
}

export type Stage = 'next' | 'waiting' | 'keep_in_touch' | 'inbox'
export type Via = 'email' | 'phone' | 'linkedin' | 'meeting' | 'message' | 'other'

export type ContactLog = {
  /** Day offset from today (negative = past). */
  day: number
  via: Via
  howItWent: string
  stage?: Stage
  nextFollowUpDay?: number
  nextStep?: string
  latestStatus?: string
}

export type Contact = {
  id: string
  name: string
  title: string
  company: string
  email: string
  phone?: string
  tags: string[]
  /** Who at Northwind holds the contact (runs the logs as them). */
  owner: PersonHandle
  metHow: string
  whyRelevant: string
  stage: Stage
  nextFollowUpDay?: number
  nextStep?: string
  latestStatus?: string
  logs: ContactLog[]
}

export type ProjectTask = {
  title: string
  assignee: PersonHandle
  /** Due day offset from today. */
  dueDay: number
  done: boolean
  /** What the assignee needs to know (assigned tasks only). */
  context?: string
}

export type Project = {
  id: string
  label: string
  lead: PersonHandle
  client: string
  deadlineDay: number
  tasks: ProjectTask[]
  /** The project's milestones, in order (day offset from today). */
  milestones: { label: string; day: number; done: boolean }[]
}

/** A public channel: open to everyone in the company. */
export type Channel = {
  id: string
  name: string
  topic: string
}

export type Message = {
  channel: string
  author: PersonHandle
  body: string
  /** Names the message so replies and reactions can point at it. */
  key?: string
}

/** A thread reply under a keyed message. */
export type Reply = { to: string; author: PersonHandle; body: string }

/** One emoji on a keyed message. */
export type Reaction = { on: string; by: PersonHandle; emoji: string }

/** A direct message between two people, its history in order. */
export type DirectMessage = {
  between: [PersonHandle, PersonHandle]
  messages: { author: PersonHandle; body: string }[]
}

export type CalendarEvent = {
  title: string
  organizer: PersonHandle
  attendees: PersonHandle[]
  /** 0 = this week, 1 = next week. */
  week: 0 | 1
  /** 1 = Monday … 5 = Friday. */
  weekday: 1 | 2 | 3 | 4 | 5
  start: string
  end: string
  location?: string
  notes?: string
}

export type DriveDoc = {
  name: string
  author: PersonHandle
  content: string
}

export type BrandVoice = {
  locale: string
  mission: string
  audience: string
  register: string
  toneAttributes: string[]
  lexicon: { term: string; kind: 'allowed' | 'banned' | 'required'; replacement?: string }[]
  glossary: { term: string; definition: string }[]
  /** Voice is stored exemplar-first: at least one good and one bad example. */
  examples: {
    contentType: string
    situation: string
    body: string
    label: 'good' | 'bad'
    rationale: string
  }[]
}

export type WebsitePage = {
  slug: string
  title: string
  body: string
}

/** A shared Memory note: what a camera could have observed, never an evaluation. */
export type MemoryNote = {
  title: string
  author: PersonHandle
  body: string
  /** The client the note is about, when it is about one. */
  company?: string
}

export type Group = { name: string; description: string; members: PersonHandle[] }

export type Weekday = 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA' | 'SU'

/** A recurring reminder of one person's (Memory › Reminders). */
export type Reminder = {
  owner: PersonHandle
  title: string
  weekdays: Weekday[]
  time: string
  note?: string
}

/** A team question (Memory › Questions) and the answers it got, in order. */
export type TeamQuestion = {
  asker: PersonHandle
  text: string
  tags: string[]
  /** Ask these groups (by name); none = the whole company. */
  groups?: string[]
  answers: { by: PersonHandle; text: string }[]
}

export type Handover = {
  owner: PersonHandle
  title: string
  /** The teammate it hands over to; none = a topic handover. */
  to?: PersonHandle
  entries: {
    topic: string
    sentence: string
    status: 'decision_needed' | 'in_progress' | 'for_info'
    link?: string
  }[]
}

/** A public booking page (Calendar): weekday 0 = Monday. */
export type BookingPage = {
  owner: PersonHandle
  title: string
  durationMinutes: number
  windows: { weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6; start: string; end: string }[]
}

/** A booked video call with colleagues and its agenda (Calls). */
export type ScheduledCall = {
  host: PersonHandle
  title: string
  attendees: PersonHandle[]
  week: 0 | 1
  weekday: 1 | 2 | 3 | 4 | 5
  start: string
  minutes: number
  notes?: string
  agenda: { title: string; minutes: number }[]
}

/** A deal in the CRM's sales pipeline. */
export type Deal = {
  name: string
  company: string
  /** Contact ids of the people on the client side. */
  people: string[]
  owner: PersonHandle
  /** The CRM's own deal stage. */
  dealStage: 'Lead' | 'In progress' | 'Won' | 'Lost'
  /** Its stage in the sales pipeline (one of Crm.pipeline.stages). */
  pipelineStage: string
  valueEur: number
  closeDay: number
  note?: string
}

export type Crm = {
  pipeline: { title: string; stages: string[] }
  deals: Deal[]
  /** Notes on the client companies (CRM › Companies › Notes). */
  companyNotes: { company: string; author: PersonHandle; title: string; body: string }[]
}

export type CoworkerTemplate =
  | 'marketing-manager'
  | 'go-to-market-manager'
  | 'designer'
  | 'ops-analyst'
  | 'finance-analyst'
  | 'customer-success-lead'

/** An AI co-worker from a template, with its place in the org chart and an optional rhythm. */
export type Coworker = {
  template: CoworkerTemplate
  name: string
  reportsTo: PersonHandle
  avatar: 'prism' | 'orbit' | 'blocks' | 'arch' | 'signal' | 'mosaic' | 'beacon' | 'ribbon'
  rhythm?: { channel: string; weekdays: Weekday[]; time: string; instruction: string }
}

/** A person's seat in the org chart. */
export type Seat = { who: PersonHandle; reportsTo: PersonHandle | null; accountabilities: string[] }

export type Wish = {
  author: PersonHandle
  title: string
  kind: 'idea' | 'bug' | 'polish'
  area:
    | 'dashboard'
    | 'assistant'
    | 'messages'
    | 'website'
    | 'email'
    | 'brand'
    | 'memory'
    | 'drive'
    | 'settings'
    | 'contribute'
    | 'everywhere'
  votes: { by: PersonHandle; direction: 1 | -1 }[]
}

export type SocialPost = {
  title: string
  format: 'square' | 'portrait' | 'story' | 'landscape'
  headline: string
  body?: string
  cta?: string
  mode: 'light' | 'dark'
  networks: ('instagram' | 'linkedin' | 'facebook' | 'x' | 'tiktok')[]
  captions: Partial<Record<'instagram' | 'linkedin' | 'facebook' | 'x' | 'tiktok', string>>
  status: 'draft' | 'ready' | 'posted'
  plannedDay?: number
}

/** Newsletter: a list (subscribers already confirmed, so no mail goes out), a builder email, a campaign draft. */
export type Newsletter = {
  list: { name: string; emoji: string }
  subscribers: { email: string; firstName: string; lastName: string }[]
  template: { name: string; description: string; tags: string[] }
  campaign: { name: string; subject: string; preheader: string }
}

export type Support = {
  site: { name: string; origins: string[] }
  areas: string[]
  defaultPerson: PersonHandle
  duty: { who: PersonHandle; weekday: 1 | 2 | 3 | 4 | 5 | 6 | 7; start: string; end: string }[]
  pickupMinutes: number
}

/** An Excel workbook in Drive: one sheet, rows from A1 ('=' starts a formula). */
export type Workbook = { name: string; author: PersonHandle; sheet: (string | number)[][] }

/** A slide deck artifact in Drive (Markdown slides). */
export type Deck = { name: string; author: PersonHandle; slides: string[] }

/** The languages the demo company is written in: the company's language picks one (demo.seed_company). */
export type DemoLocale = 'en' | 'de'

export type DemoDataset = {
  /** The language every text in this dataset is written in. */
  locale: DemoLocale
  companyName: string
  /** The owner's seat title in the org chart (the owner plays the managing director). */
  ownerTitle: string
  /** Joins an owner's own task title and its due day: "<title>, <dueLabel> <YYYY-MM-DD>". */
  dueLabel: string
  /** Every teammate's email ends in @<emailDomain>; the "already seeded" marker. */
  emailDomain: string
  timeZone: string
  teammates: Teammate[]
  groups: Group[]
  companies: ClientCompany[]
  contacts: Contact[]
  projects: Project[]
  channels: Channel[]
  messages: Message[]
  events: CalendarEvent[]
  driveFolder: string
  docs: DriveDoc[]
  brand: BrandVoice
  pages: WebsitePage[]
  memories: MemoryNote[]
  replies: Reply[]
  reactions: Reaction[]
  dms: DirectMessage[]
  reminders: Reminder[]
  questions: TeamQuestion[]
  handovers: Handover[]
  bookingPages: BookingPage[]
  calls: ScheduledCall[]
  crm: Crm
  seats: Seat[]
  coworkers: Coworker[]
  wishes: Wish[]
  socialPosts: SocialPost[]
  newsletter: Newsletter
  support: Support
  workbooks: Workbook[]
  decks: Deck[]
}
