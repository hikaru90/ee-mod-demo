import { OWNER, type DemoDataset } from './types'

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/

/** Referential integrity of the dataset; [] when it is sound. The runner refuses to start otherwise. */
export function validateDataset(d: DemoDataset): string[] {
  const errors: string[] = []
  const people = new Set<string>([OWNER])
  const emails = new Set<string>()
  for (const t of d.teammates) {
    if (people.has(t.handle)) errors.push(`duplicate person handle "${t.handle}"`)
    people.add(t.handle)
    const domain = t.email.slice(t.email.lastIndexOf('@') + 1)
    if (domain !== d.emailDomain)
      errors.push(`teammate ${t.handle}: email ${t.email} is not on ${d.emailDomain}`)
    if (emails.has(t.email)) errors.push(`duplicate teammate email ${t.email}`)
    emails.add(t.email)
  }
  const companies = new Set(d.companies.map((c) => c.id))
  if (companies.size !== d.companies.length) errors.push('duplicate company id')

  for (const g of d.groups) {
    for (const m of g.members)
      if (!people.has(m)) errors.push(`group ${g.name}: unknown member "${m}"`)
  }

  const contactIds = new Set<string>()
  for (const c of d.contacts) {
    if (contactIds.has(c.id)) errors.push(`duplicate contact id ${c.id}`)
    contactIds.add(c.id)
    if (!companies.has(c.company)) errors.push(`contact ${c.id}: unknown company "${c.company}"`)
    if (!people.has(c.owner)) errors.push(`contact ${c.id}: unknown owner "${c.owner}"`)
    const days = c.logs.map((l) => l.day)
    if (days.some((day, i) => i > 0 && day < days[i - 1]!))
      errors.push(`contact ${c.id}: logs are not in date order`)
    if (days.some((day) => day > 0))
      errors.push(`contact ${c.id}: a logged contact lies in the future`)
  }

  for (const p of d.projects) {
    if (!people.has(p.lead)) errors.push(`project ${p.id}: unknown lead "${p.lead}"`)
    if (!companies.has(p.client)) errors.push(`project ${p.id}: unknown client "${p.client}"`)
    p.milestones.forEach((m, i) => {
      if (i > 0 && m.day < p.milestones[i - 1]!.day)
        errors.push(`project ${p.id}: milestone "${m.label}" is out of date order`)
    })
    for (const t of p.tasks) {
      if (!people.has(t.assignee))
        errors.push(
          `project ${p.id}: task "${t.title}" is assigned to unknown person "${t.assignee}"`,
        )
    }
  }

  const channels = new Set(d.channels.map((c) => c.id))
  d.messages.forEach((m, i) => {
    if (!channels.has(m.channel)) errors.push(`message ${i}: unknown channel "${m.channel}"`)
    if (!people.has(m.author))
      errors.push(`message ${i} in ${m.channel}: unknown author "${m.author}"`)
  })

  d.events.forEach((e, i) => {
    const label = `event ${i} "${e.title}"`
    if (!people.has(e.organizer)) errors.push(`${label}: unknown organizer "${e.organizer}"`)
    for (const a of e.attendees) {
      if (!people.has(a)) errors.push(`${label}: unknown attendee "${a}"`)
      if (a === e.organizer) errors.push(`${label}: the organizer "${a}" is also a guest`)
    }
    if (!HHMM.test(e.start) || !HHMM.test(e.end)) errors.push(`${label}: times must be HH:mm`)
    else if (e.end <= e.start) errors.push(`${label}: ends before it starts`)
  })

  for (const doc of d.docs)
    if (!people.has(doc.author)) errors.push(`doc "${doc.name}": unknown author "${doc.author}"`)
  for (const m of d.memories) {
    if (!people.has(m.author)) errors.push(`memory "${m.title}": unknown author "${m.author}"`)
    if (m.company !== undefined && !companies.has(m.company))
      errors.push(`memory "${m.title}": unknown company "${m.company}"`)
  }
  const slugs = new Set<string>()
  for (const p of d.pages) {
    if (slugs.has(p.slug)) errors.push(`duplicate page slug "${p.slug}"`)
    slugs.add(p.slug)
  }
  const keys = new Set(d.messages.flatMap((m) => (m.key === undefined ? [] : [m.key])))
  if (keys.size !== d.messages.filter((m) => m.key !== undefined).length)
    errors.push('duplicate message key')
  const person = (label: string, h: string) => {
    if (!people.has(h)) errors.push(`${label}: unknown person "${h}"`)
  }
  for (const r of d.replies) {
    if (!keys.has(r.to)) errors.push(`reply: unknown message key "${r.to}"`)
    person('reply', r.author)
  }
  for (const r of d.reactions) {
    if (!keys.has(r.on)) errors.push(`reaction: unknown message key "${r.on}"`)
    person('reaction', r.by)
  }
  for (const dm of d.dms) {
    if (dm.between[0] === dm.between[1]) errors.push(`dm: "${dm.between[0]}" with themselves`)
    for (const h of dm.between) person('dm', h)
    for (const m of dm.messages)
      if (!dm.between.includes(m.author))
        errors.push(`dm ${dm.between.join('/')}: "${m.author}" is not in it`)
  }
  for (const r of d.reminders) {
    person(`reminder "${r.title}"`, r.owner)
    if (!HHMM.test(r.time)) errors.push(`reminder "${r.title}": time must be HH:mm`)
  }
  const groupNames = new Set(d.groups.map((g) => g.name))
  for (const q of d.questions) {
    person(`question "${q.text}"`, q.asker)
    for (const a of q.answers) person(`answer to "${q.text}"`, a.by)
    for (const g of q.groups ?? [])
      if (!groupNames.has(g)) errors.push(`question "${q.text}": unknown group "${g}"`)
  }
  for (const h of d.handovers) {
    person(`handover "${h.title}"`, h.owner)
    if (h.to !== undefined) person(`handover "${h.title}"`, h.to)
    const topics = new Set(h.entries.map((e) => e.topic))
    if (topics.size !== h.entries.length) errors.push(`handover "${h.title}": a topic twice`)
  }
  for (const b of d.bookingPages) {
    person(`booking page "${b.title}"`, b.owner)
    for (const w of b.windows)
      if (!HHMM.test(w.start) || !HHMM.test(w.end) || w.end <= w.start)
        errors.push(`booking page "${b.title}": bad window ${w.start}–${w.end}`)
  }
  for (const c of d.calls) {
    person(`call "${c.title}"`, c.host)
    for (const a of c.attendees) {
      person(`call "${c.title}"`, a)
      if (a === c.host) errors.push(`call "${c.title}": the host "${a}" is also invited`)
    }
    if (!HHMM.test(c.start)) errors.push(`call "${c.title}": start must be HH:mm`)
  }
  const stages = new Set(d.crm.pipeline.stages)
  for (const deal of d.crm.deals) {
    person(`deal "${deal.name}"`, deal.owner)
    if (!companies.has(deal.company)) errors.push(`deal "${deal.name}": unknown company "${deal.company}"`)
    for (const c of deal.people)
      if (!contactIds.has(c)) errors.push(`deal "${deal.name}": unknown contact "${c}"`)
    if (!stages.has(deal.pipelineStage))
      errors.push(`deal "${deal.name}": "${deal.pipelineStage}" is not a pipeline stage`)
  }
  for (const n of d.crm.companyNotes) {
    person(`crm note "${n.title}"`, n.author)
    if (!companies.has(n.company)) errors.push(`crm note "${n.title}": unknown company "${n.company}"`)
  }
  const seated = new Set<string>()
  for (const s of d.seats) {
    person('seat', s.who)
    if (s.reportsTo !== null) person(`seat ${s.who}`, s.reportsTo)
    if (seated.has(s.who)) errors.push(`seat: "${s.who}" twice`)
    seated.add(s.who)
  }
  for (const c of d.coworkers) {
    person(`co-worker ${c.name}`, c.reportsTo)
    if (c.rhythm) {
      if (!channels.has(c.rhythm.channel))
        errors.push(`co-worker ${c.name}: unknown channel "${c.rhythm.channel}"`)
      if (!HHMM.test(c.rhythm.time)) errors.push(`co-worker ${c.name}: time must be HH:mm`)
    }
  }
  for (const w of d.wishes) {
    person(`wish "${w.title}"`, w.author)
    for (const v of w.votes) {
      person(`vote on "${w.title}"`, v.by)
      if (v.by === w.author) errors.push(`wish "${w.title}": the author votes on their own wish`)
    }
  }
  for (const w of d.workbooks) person(`workbook "${w.name}"`, w.author)
  for (const deck of d.decks) person(`deck "${deck.name}"`, deck.author)
  person('support default person', d.support.defaultPerson)
  for (const slot of d.support.duty) {
    person('support duty', slot.who)
    if (!HHMM.test(slot.start) || !HHMM.test(slot.end) || slot.end <= slot.start)
      errors.push(`support duty ${slot.who}: bad slot ${slot.start}–${slot.end}`)
  }
  return errors
}
