import type { DemoDataset } from '../../types'
import {
  coworkers,
  crm,
  decks,
  newsletter,
  socialPosts,
  support,
  wishes,
  workbooks,
} from './business'
import { events } from './calendar'
import { contacts } from './contacts'
import { brand, docs, driveFolder, pages } from './documents'
import { memories } from './memories'
import { channels, dms, messages, reactions, replies } from './messages'
import { projects } from './projects'
import { companies, EMAIL_DOMAIN, groups, teammates } from './team'
import { bookingPages, calls, handovers, questions, reminders, seats } from './workspace'

/** Northwind Studio in German: the same made-up agency, ids and structure identical to `northwind` (data/dataset.ts), every text German. demo.seed_company picks it when the company language is German. */
export const northwindDe: DemoDataset = {
  locale: 'de',
  companyName: 'Northwind Studio',
  ownerTitle: 'Geschäftsführung',
  dueLabel: 'fällig am',
  emailDomain: EMAIL_DOMAIN,
  timeZone: 'Europe/Berlin',
  teammates,
  groups,
  companies,
  contacts,
  projects,
  channels,
  messages,
  events,
  driveFolder,
  docs,
  brand,
  pages,
  memories,
  replies,
  reactions,
  dms,
  reminders,
  questions,
  handovers,
  bookingPages,
  calls,
  crm,
  seats,
  coworkers,
  wishes,
  socialPosts,
  newsletter,
  support,
  workbooks,
  decks,
}
