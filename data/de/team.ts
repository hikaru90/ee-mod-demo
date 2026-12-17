import type { ClientCompany, Group, Teammate } from '../../types'
import { EMAIL_DOMAIN, teammates as teammatesEn } from '../team'

/** Their titles at Northwind (everything else about the people is the same in every language). */
const titles: Record<string, string> = {
  lena: 'Designleitung',
  jonas: 'Senior-Entwickler',
  mira: 'Projektmanagerin',
  tarek: 'Frontend-Entwickler',
  sophie: 'UX- und Content-Designerin',
}

/** The same five teammates as in English, with German titles. All made up. */
export const teammates: Teammate[] = teammatesEn.map((t) => ({ ...t, title: titles[t.handle]! }))

export const groups: Group[] = [
  { name: 'Design', description: 'Marke, UX und Content-Design.', members: ['lena', 'sophie'] },
  {
    name: 'Entwicklung',
    description: 'Frontend, Backend und Hosting.',
    members: ['jonas', 'tarek'],
  },
  {
    name: 'Kundenbetreuung',
    description: 'Angebote, Planung und Kundenkontakt.',
    members: ['owner', 'mira'],
  },
]

/** The same fictitious client companies (ids and domains identical), described in German. */
export const companies: ClientCompany[] = [
  {
    id: 'acme',
    domain: 'acme-logistics.example',
    name: 'Acme Logistics GmbH',
    city: 'Hamburg',
    about: 'Spedition mit 14 Standorten in Norddeutschland.',
  },
  {
    id: 'elbtal',
    domain: 'elbtal-coffee.example',
    name: 'Elbtal Coffee Roasters',
    city: 'Hamburg',
    about: 'Spezialitätenrösterei mit zwei Cafés und einem Onlineshop.',
  },
  {
    id: 'hafenblick',
    domain: 'hafenblick-hotels.example',
    name: 'Hafenblick Hotels',
    city: 'Lübeck',
    about: 'Drei Boutiquehotels an der Ostseeküste.',
  },
  {
    id: 'kranich',
    domain: 'kranich-bikes.example',
    name: 'Kranich Bikes',
    city: 'Bremen',
    about: 'Hersteller von Lasten- und Stadträdern, verkauft über Händler und online.',
  },
  {
    id: 'nordlicht',
    domain: 'nordlicht-energy.example',
    name: 'Nordlicht Energy',
    city: 'Kiel',
    about: 'Regionaler Ökostromanbieter für Haushalte und kleine Betriebe.',
  },
  {
    id: 'speicherstadt',
    domain: 'speicherstadt-museum.example',
    name: 'Stiftung Speicherstadt-Museum',
    city: 'Hamburg',
    about: 'Stiftung, die ein Museum zur Hafengeschichte betreibt.',
  },
  {
    id: 'fjord',
    domain: 'fjord-health.example',
    name: 'Fjord Health',
    city: 'Hamburg',
    about: 'Verbund aus fünf Physiotherapiepraxen.',
  },
  {
    id: 'brueckner',
    domain: 'brueckner-partner.example',
    name: 'Brückner & Partner',
    city: 'Hamburg',
    about: 'Kanzlei für Arbeits- und Handelsrecht.',
  },
]

export { EMAIL_DOMAIN }
