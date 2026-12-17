import { describe, expect, it } from 'vitest'
import { validateDataset } from '../validate'
import { northwind } from './dataset'
import { northwindDe } from './de/dataset'

/**
 * The German Northwind is the English one in German: the same people, ids, references, days,
 * times and enums, entry for entry. Only the words differ. These keys carry structure, never prose.
 */
const STRUCTURAL = new Set([
  'id', 'handle', 'email', 'emailDomain', 'domain', 'phone', 'role', 'firstName', 'lastName', 'city',
  'companyName', 'timeZone', 'stage', 'via', 'kind', 'area', 'format', 'mode', 'networks', 'status',
  'template', 'avatar', 'dealStage', 'channel', 'author', 'by', 'to', 'on', 'owner', 'lead', 'client',
  'assignee', 'company', 'organizer', 'attendees', 'between', 'members', 'people', 'who', 'reportsTo',
  'host', 'defaultPerson', 'slug', 'key', 'emoji', 'start', 'end', 'time', 'weekdays', 'origins',
  'contentType',
])
/** Keys that are prose in one place and an enum in another: equal when the English value is the enum. */
const ENUM_VALUES: Record<string, Set<string>> = { label: new Set(['good', 'bad']) }

function sameShape(en: unknown, de: unknown, path: string, key: string, problems: string[]) {
  if (Array.isArray(en)) {
    if (!Array.isArray(de) || de.length !== en.length) {
      problems.push(`${path}: ${en.length} entries in English, ${Array.isArray(de) ? de.length : typeof de} in German`)
      return
    }
    en.forEach((v, i) => sameShape(v, de[i], `${path}[${i}]`, key, problems))
    return
  }
  if (en !== null && typeof en === 'object') {
    if (de === null || typeof de !== 'object' || Array.isArray(de)) {
      problems.push(`${path}: an object in English, not in German`)
      return
    }
    const a = Object.keys(en).sort()
    const b = Object.keys(de).sort()
    if (a.join() !== b.join()) problems.push(`${path}: keys ${a.join()} vs ${b.join()}`)
    for (const k of a)
      sameShape((en as Record<string, unknown>)[k], (de as Record<string, unknown>)[k], `${path}.${k}`, k, problems)
    return
  }
  if (typeof en !== typeof de) {
    problems.push(`${path}: ${typeof en} in English, ${typeof de} in German`)
    return
  }
  if (typeof en !== 'string') {
    if (en !== de) problems.push(`${path}: ${String(en)} vs ${String(de)}`)
    return
  }
  const structural =
    STRUCTURAL.has(key) || ENUM_VALUES[key]?.has(en) === true || en.startsWith('=') // a sheet formula
  if (structural && en !== de) problems.push(`${path}: "${en}" vs "${de}"`)
}

describe('the German Northwind', () => {
  it('validates like the English one', () => {
    expect(validateDataset(northwindDe)).toEqual([])
  })

  it('is the English dataset entry for entry: same ids, people, references, days, times and enums', () => {
    const { locale: _en, ownerTitle: _o, dueLabel: _d, ...en } = northwind
    const { locale: _de, ownerTitle: _o2, dueLabel: _d2, ...de } = northwindDe
    const problems: string[] = []
    sameShape(en, de, 'dataset', '', problems)
    expect(problems).toEqual([])
  })

  it('names its language and is written in it', () => {
    expect(northwind).toMatchObject({ locale: 'en', ownerTitle: 'Managing director', dueLabel: 'due' })
    expect(northwindDe).toMatchObject({ locale: 'de', ownerTitle: 'Geschäftsführung', dueLabel: 'fällig am' })
    expect(northwindDe.brand.locale).toBe('de')
    expect(northwindDe.channels.find((c) => c.id === 'general')!.name).toBe('allgemein')
    expect(northwindDe.groups.map((g) => g.name)).toEqual(['Design', 'Entwicklung', 'Kundenbetreuung'])
  })
})
