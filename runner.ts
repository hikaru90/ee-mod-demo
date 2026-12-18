import {
  toolErrorCode,
  toolErrorDetails,
  type ToolContext,
  type ToolPrincipal,
} from 'eigen-sdk/official'
import { OWNER, type Contact, type DemoDataset, type PersonHandle, type Teammate } from './types'
import { validateDataset } from './validate'

/**
 * The demo-company seed (plan/phase-demo-company.md D3): fills an empty,
 * claimed company by driving kernel registry tools in-process, each call as
 * the person it belongs to — the same execute path (permission, approval,
 * validation, audit) the ee CLI and the agent take. Teammates become real
 * members through `addTeammate` (the members invite + accept code path).
 */

export type PersonPrincipal = { id: string; roles: string[] }

export type SeedDeps = {
  registry: { execute(name: string, input: unknown, ctx: ToolContext): Promise<unknown> }
  /** The person who claimed the company. */
  owner: PersonPrincipal
  /** Make a teammate a real member (invite + accept); returns their user id and kernel roles. */
  addTeammate: (t: Teammate) => Promise<PersonPrincipal>
  now: Date
  log: (line: string) => void
}

export type SeedCounts = {
  teammates: number
  groups: number
  contacts: number
  contactLogs: number
  projects: number
  tasks: number
  tasksDone: number
  channels: number
  messages: number
  events: number
  docs: number
  brandSets: number
  pages: number
  memories: number
  replies: number
  reactions: number
  dms: number
  seats: number
  reminders: number
  questions: number
  answers: number
  handovers: number
  milestones: number
  bookingPages: number
  calls: number
  workbooks: number
  decks: number
  socialPosts: number
  newsletterSubscribers: number
  wishes: number
  coworkers: number
  crmCompanies: number
  crmPeople: number
  deals: number
  supportSites: number
  approvals: number
  /** Parts left out on this server, each with why (a module that is not here, the plan, the call server). */
  skipped: string[]
}

/** Refused because the demo company is already there; `facts` word it for the reader (tools.ts). */
export class AlreadySeededError extends Error {
  constructor(message: string, readonly facts: { company: string; members: string }) {
    super(message)
  }
}
/** Refused before writing; `facts` (when the company is not fresh) word it for the reader (tools.ts). */
export class SeedRefusedError extends Error {
  constructor(message: string, readonly facts?: { members: number; invites: number }) {
    super(message)
  }
}

/** The modules whose tools the seed uses; switched on first when off. */
export const SEED_MODULES = [
  'members',
  'contacts',
  'memory',
  'messages',
  'calendar',
  'drive',
  'brand',
  'website',
  'calls',
  'coworkers',
  'contribute',
  'email',
] as const

/**
 * Modules released from their own repos (not every server carries them: a checkout registers
 * only the modules in this repo). Seeded when the server has them; otherwise the run says so
 * in `skipped`.
 */
export const OPTIONAL_SEED_MODULES = ['crm', 'support'] as const

/** What the company's plan includes (settings.plan_get). */
type PlanFeatures = { coworkers: boolean; crm: boolean }

// ---- dates (all relative to the run day in the company's time zone) ----

function dayIn(timeZone: string, at: Date): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(at)
}

function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number]
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

/** Monday of the week the day falls in. */
function mondayOf(day: string): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number]
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay() // 0 = Sunday
  return addDays(day, -((weekday + 6) % 7))
}

// ---- tool outputs: read the id a tool returns, or fail loud ----

function field(result: unknown, path: string[], tool: string): string {
  let cur: unknown = result
  for (const key of path)
    cur = cur && typeof cur === 'object' ? (cur as Record<string, unknown>)[key] : undefined
  if (typeof cur !== 'string' || cur.length === 0) {
    throw new Error(`${tool} returned no ${path.join('.')}: ${JSON.stringify(result)}`)
  }
  return cur
}

export type MembersList = {
  members: { id: string; email: string; role: string }[]
  invites: { email: string }[]
}

/** Where a company stands for the seed (members.list as read by the owner). */
export type SeedState = {
  /** Someone at @<emailDomain> is a member or invited: the dataset is (being) seeded. */
  seeded: boolean
  /** Those addresses. */
  seededMembers: string[]
  members: number
  openInvites: number
  /** Freshly claimed: the owner is the only member and nobody is invited — the only company the seed fills. */
  fresh: boolean
}

export function seedState(d: Pick<DemoDataset, 'emailDomain'>, roster: MembersList): SeedState {
  const emails = [...roster.members.map((m) => m.email), ...roster.invites.map((i) => i.email)]
  const seededMembers = emails.filter((e) => e.toLowerCase().endsWith(`@${d.emailDomain}`))
  return {
    seeded: seededMembers.length > 0,
    seededMembers,
    members: roster.members.length,
    openInvites: roster.invites.length,
    fresh: roster.members.length === 1 && roster.invites.length === 0,
  }
}

export function asMembersList(result: unknown): MembersList {
  const r = result as Partial<MembersList> | null
  if (!r || !Array.isArray(r.members) || !Array.isArray(r.invites)) {
    throw new Error(`members.list returned an unexpected shape: ${JSON.stringify(result)}`)
  }
  return r as MembersList
}

function contactFields(c: Contact, companyName: string) {
  return {
    name: c.name,
    organisation: companyName,
    title: c.title,
    channels: [
      { type: 'email', value: c.email },
      ...(c.phone ? [{ type: 'phone', value: c.phone }] : []),
    ],
    met_how: c.metHow,
    why_relevant: c.whyRelevant,
    tags: c.tags,
  }
}

function contactState(c: Contact, today: string) {
  return {
    stage: c.stage,
    next_follow_up_on: c.nextFollowUpDay === undefined ? null : addDays(today, c.nextFollowUpDay),
    next_step: c.nextStep ?? null,
    latest_status: c.latestStatus ?? null,
  }
}

export async function seedDemoCompany(d: DemoDataset, deps: SeedDeps): Promise<SeedCounts> {
  const problems = validateDataset(d)
  if (problems.length > 0)
    throw new SeedRefusedError(`the dataset is not sound:\n- ${problems.join('\n- ')}`)

  const counts: SeedCounts = {
    teammates: 0,
    groups: 0,
    contacts: 0,
    contactLogs: 0,
    projects: 0,
    tasks: 0,
    tasksDone: 0,
    channels: 0,
    messages: 0,
    events: 0,
    docs: 0,
    brandSets: 0,
    pages: 0,
    memories: 0,
    replies: 0,
    reactions: 0,
    dms: 0,
    seats: 0,
    reminders: 0,
    questions: 0,
    answers: 0,
    handovers: 0,
    milestones: 0,
    bookingPages: 0,
    calls: 0,
    workbooks: 0,
    decks: 0,
    socialPosts: 0,
    newsletterSubscribers: 0,
    wishes: 0,
    coworkers: 0,
    crmCompanies: 0,
    crmPeople: 0,
    deals: 0,
    supportSites: 0,
    approvals: 0,
    skipped: [],
  }
  const skip = (what: string) => {
    counts.skipped.push(what)
    deps.log(`skipped: ${what}`)
  }
  const people = new Map<PersonHandle, PersonPrincipal>([[OWNER, deps.owner]])
  const person = (h: PersonHandle): PersonPrincipal => {
    const p = people.get(h)
    if (!p) throw new Error(`no member for "${h}" yet`)
    return p
  }
  const ctxOf = (p: PersonPrincipal): ToolContext => {
    const principal: ToolPrincipal = { id: p.id, kind: 'human', roles: p.roles }
    return { principal, requestId: crypto.randomUUID() }
  }

  /**
   * One registry call as a person. The company's approval mode applies: a
   * gated call waits for a decision, which the owner (who runs the seed) gives
   * through kernel.approvals_decide, exactly like approving it in chat — then
   * the call runs once more.
   */
  const run = async (
    as: PersonHandle,
    tool: string,
    input: Record<string, unknown>,
  ): Promise<unknown> => {
    try {
      return await deps.registry.execute(tool, input, ctxOf(person(as)))
    } catch (err) {
      const approvalId =
        toolErrorCode(err) === 'approval_required' ? toolErrorDetails(err)?.approvalId : undefined
      if (typeof approvalId !== 'string') throw err
      await deps.registry.execute(
        'kernel.approvals_decide',
        { approval_id: approvalId, decision: 'approved' },
        ctxOf(deps.owner),
      )
      counts.approvals++
      deps.log(`approved ${tool} for ${as} (approval ${approvalId})`)
      return deps.registry.execute(tool, input, ctxOf(person(as)))
    }
  }

  // 1. Empty and not seeded yet — checked before anything is written (Members is core, always on).
  const state = seedState(d, asMembersList(await run(OWNER, 'members.list', {})))
  if (state.seeded) {
    throw new AlreadySeededError(
      `${d.companyName} is already seeded on this company (${state.seededMembers.join(', ')}); refusing to seed twice.`,
      { company: d.companyName, members: state.seededMembers.join(', ') },
    )
  }
  if (!state.fresh) {
    throw new SeedRefusedError(
      `the company is not empty (${state.members} members, ${state.openInvites} open invites): the demo seed fills a freshly claimed company only.`,
      { members: state.members, invites: state.openInvites },
    )
  }

  // 2. The modules the seed uses are on.
  const modules = (await run(OWNER, 'kernel.module_list', {})) as { id: string; active: boolean }[]
  for (const id of SEED_MODULES) {
    const m = modules.find((x) => x.id === id)
    if (!m) throw new Error(`module ${id} is not registered on this server`)
    if (!m.active) await run(OWNER, 'kernel.module_activate', { module_id: id })
  }
  const optional = new Set<string>()
  for (const id of OPTIONAL_SEED_MODULES) {
    const m = modules.find((x) => x.id === id)
    if (!m) {
      skip(`${id}: the module is not installed on this server`)
      continue
    }
    if (!m.active) await run(OWNER, 'kernel.module_activate', { module_id: id })
    optional.add(id)
  }

  const today = dayIn(d.timeZone, deps.now)
  const monday = mondayOf(today)

  // 3. The company's name.
  await run(OWNER, 'settings.update', { setting: 'company_name', value: d.companyName })

  // 4. Teammates: real members, named by themselves.
  for (const t of d.teammates) {
    people.set(t.handle, await deps.addTeammate(t))
    counts.teammates++
  }
  for (const t of d.teammates)
    await run(t.handle, 'members.set_my_name', { first_name: t.firstName, last_name: t.lastName })
  const groupIds = new Map<string, string>()
  for (const g of d.groups) {
    const group = await run(OWNER, 'members.group_create', {
      name: g.name,
      description: g.description,
      member_ids: g.members.map((h) => person(h).id),
    })
    groupIds.set(g.name, field(group, ['id'], 'members.group_create'))
    counts.groups++
  }
  deps.log(`members: ${counts.teammates} teammates, ${counts.groups} groups`)

  // 5. Contacts: shared with the team, each held by one of us, with what happened.
  await run(OWNER, 'contacts.set_company_default_visibility', { visibility: 'team' })
  const companyName = new Map(d.companies.map((c) => [c.id, c.name]))
  for (const c of d.contacts) {
    const created = await run(c.owner, 'contacts.create', {
      ...contactFields(c, companyName.get(c.company)!),
      owner_id: person(c.owner).id,
      stage: 'inbox',
    })
    const id = field(created, ['id'], 'contacts.create')
    for (const l of c.logs) {
      await run(c.owner, 'contacts.log_contact', {
        id,
        on: addDays(today, l.day),
        via: l.via,
        how_it_went: l.howItWent,
        ...(l.stage === undefined ? {} : { stage: l.stage }),
        ...(l.nextFollowUpDay === undefined
          ? {}
          : { next_follow_up_on: addDays(today, l.nextFollowUpDay) }),
        ...(l.nextStep === undefined ? {} : { next_step: l.nextStep }),
        ...(l.latestStatus === undefined ? {} : { latest_status: l.latestStatus }),
      })
      counts.contactLogs++
    }
    // Where they stand now (a logged contact without a follow-up clears it).
    await run(c.owner, 'contacts.update', { id, ...contactState(c, today) })
    counts.contacts++
  }
  deps.log(`contacts: ${counts.contacts} people, ${counts.contactLogs} logged contacts`)

  // 6. Projects: the lead's own (shared with the company), tasks for others assigned by the lead.
  for (const p of d.projects) {
    const project = await run(p.lead, 'memory.create_project', { label: p.label, status: 'active' })
    const projectId = field(project, ['entityId'], 'memory.create_project')
    await run(p.lead, 'memory.set_project_deadline', {
      project_entity_id: projectId,
      target_date: `${addDays(today, p.deadlineDay)}T17:00:00.000Z`,
    })
    counts.projects++
    for (const [rank, m] of p.milestones.entries()) {
      await run(p.lead, 'memory.set_project_milestone', {
        project_entity_id: projectId,
        label: m.label,
        target_date: `${addDays(today, m.day)}T17:00:00.000Z`,
        rank,
        completed: m.done,
      })
      counts.milestones++
    }
    for (const t of p.tasks) {
      const due = addDays(today, t.dueDay)
      if (t.assignee === p.lead) {
        const task = await run(p.lead, 'memory.create_task', {
          title: `${t.title}, ${d.dueLabel} ${due}`,
          project_entity_id: projectId,
        })
        if (t.done)
          await run(p.lead, 'memory.complete_task', {
            task_id: field(task, ['task', 'id'], 'memory.create_task'),
          })
      } else {
        const task = await run(p.lead, 'tasks.assign', {
          assignee_id: person(t.assignee).id,
          title: t.title,
          context: t.context ? `${p.label}: ${t.context}` : p.label,
          due_on: due,
        })
        if (t.done)
          await run(t.assignee, 'tasks.complete', { task_id: field(task, ['id'], 'tasks.assign') })
      }
      counts.tasks++
      if (t.done) counts.tasksDone++
    }
  }
  deps.log(`projects: ${counts.projects} with ${counts.tasks} tasks (${counts.tasksDone} done)`)

  // 7. Channels and their history, each message by its author.
  const channelIds = new Map<string, string>()
  for (const c of d.channels) {
    const created = await run(OWNER, 'messages.create_channel', {
      name: c.name,
      topic: c.topic,
      private: false,
    })
    channelIds.set(c.id, field(created, ['conversation', 'id'], 'messages.create_channel'))
    counts.channels++
  }
  const keyed = new Map<string, { id: string; conversation: string }>()
  for (const m of d.messages) {
    const conversation = channelIds.get(m.channel)!
    const posted = await run(m.author, 'messages.post', { conversation_id: conversation, body: m.body })
    if (m.key !== undefined)
      keyed.set(m.key, { id: field(posted, ['message', 'id'], 'messages.post'), conversation })
    counts.messages++
  }
  for (const r of d.replies) {
    const parent = keyed.get(r.to)!
    await run(r.author, 'messages.post', {
      conversation_id: parent.conversation,
      parent_id: parent.id,
      body: r.body,
    })
    counts.replies++
  }
  for (const r of d.reactions) {
    await run(r.by, 'messages.react', { message_id: keyed.get(r.on)!.id, emoji: r.emoji })
    counts.reactions++
  }
  for (const dm of d.dms) {
    const [a, b] = dm.between
    const opened = await run(a, 'messages.open_dm', { user_ids: [person(b).id] })
    const conversation = field(opened, ['conversation', 'id'], 'messages.open_dm')
    for (const m of dm.messages)
      await run(m.author, 'messages.post', { conversation_id: conversation, body: m.body })
    counts.dms++
  }
  deps.log(
    `messages: ${counts.messages} in ${counts.channels} channels, ${counts.replies} replies, ${counts.reactions} reactions, ${counts.dms} direct messages`,
  )

  // 8. Calendar: this week and next.
  for (const e of d.events) {
    const day = addDays(monday, e.week * 7 + (e.weekday - 1))
    await run(e.organizer, 'calendar.create_event', {
      title: e.title,
      all_day: false,
      start: `${day}T${e.start}`,
      end: `${day}T${e.end}`,
      time_zone: d.timeZone,
      visibility: 'company',
      ...(e.location === undefined ? {} : { location: e.location }),
      ...(e.notes === undefined ? {} : { notes: e.notes }),
      attendees: e.attendees.map((h) => ({ member_id: person(h).id })),
    })
    counts.events++
  }
  deps.log(`calendar: ${counts.events} events`)

  // 9. Drive: one company folder everyone may edit, the documents in it.
  const folder = await run(OWNER, 'drive.create_folder', { name: d.driveFolder })
  const folderId = field(folder, ['folder', 'id'], 'drive.create_folder')
  await run(OWNER, 'drive.set_sharing', {
    type: 'folder',
    id: folderId,
    grants: [{ subject: { kind: 'company' }, level: 'edit' }],
  })
  for (const doc of d.docs) {
    const file = await run(doc.author, 'drive.create_document', {
      name: doc.name,
      kind: 'md',
      content: doc.content,
      folder_id: folderId,
    })
    field(file, ['file', 'id'], 'drive.create_document')
    counts.docs++
  }
  for (const w of d.workbooks) {
    const file = await run(w.author, 'drive.create_document', {
      name: w.name,
      kind: 'xlsx',
      folder_id: folderId,
    })
    await run(w.author, 'drive.sheet_write', {
      file_id: field(file, ['file', 'id'], 'drive.create_document'),
      sheet: 'Sheet1',
      cells: sheetCells(w.sheet),
    })
    counts.workbooks++
  }
  for (const deck of d.decks) {
    await run(deck.author, 'artifacts.create', {
      kind: 'deck',
      name: deck.name,
      slides: deck.slides.map((markdown) => ({ markdown })),
      folder_id: folderId,
    })
    counts.decks++
  }
  deps.log(`drive: ${counts.docs} documents, ${counts.workbooks} workbooks, ${counts.decks} decks`)

  // 10. Brand voice.
  const b = d.brand
  const set = await run(OWNER, 'brand.set_create', {
    locale: b.locale,
    context: {
      mission: b.mission,
      audience: b.audience,
      register: b.register,
      toneAttributes: b.toneAttributes,
    },
  })
  const setId = field(set, ['id'], 'brand.set_create')
  for (const l of b.lexicon) {
    await run(OWNER, 'brand.lexicon_add', {
      setId,
      term: l.term,
      kind: l.kind,
      ...(l.replacement ? { replacement: l.replacement } : {}),
    })
  }
  for (const e of b.examples) {
    await run(OWNER, 'brand.example_add', {
      setId,
      contentType: e.contentType,
      situation: e.situation,
      body: e.body,
      label: e.label,
      rationale: e.rationale,
    })
  }
  for (const g of b.glossary)
    await run(OWNER, 'brand.glossary_add', { setId, term: g.term, definition: g.definition })
  await run(OWNER, 'brand.set_activate', { setId })
  counts.brandSets++

  // 11. Website pages, published.
  for (const p of d.pages) {
    await run(OWNER, 'website.create_page', {
      slug: p.slug,
      title: p.title,
      body: p.body,
      kind: 'page',
      visibility: 'private',
    })
    await run(OWNER, 'website.publish_page', { slug: p.slug, visibility: 'public' })
    counts.pages++
  }
  deps.log(`brand: voice set active · website: ${counts.pages} pages`)

  // 12. Shared memories: notes the company brain answers from.
  for (const m of d.memories) {
    await run(m.author, 'memory.create_text_file', { title: m.title, body: m.body, private: false })
    counts.memories++
  }
  deps.log(`memory: ${counts.memories} shared notes`)

  await seedEverydayWork(d, run, person, groupIds, today, monday, deps.now, counts, skip)
  await seedOutreach(d, run, person, channelIds, today, counts, skip, optional, deps.log)

  return counts
}

type Run = (as: PersonHandle, tool: string, input: Record<string, unknown>) => Promise<unknown>

/** Rows from A1 as sheet cells: a string starting with '=' is a formula. */
export function sheetCells(rows: (string | number)[][]) {
  const cells: { ref: string; value?: string; formula?: string }[] = []
  rows.forEach((row, r) =>
    row.forEach((v, c) => {
      const ref = `${String.fromCharCode(65 + c)}${r + 1}`
      if (typeof v === 'string' && v.startsWith('=')) cells.push({ ref, formula: v })
      else cells.push({ ref, value: String(v) })
    }),
  )
  return cells
}

/** The org chart, reminders, team questions, handovers, booking pages and calls. */
async function seedEverydayWork(
  d: DemoDataset,
  run: Run,
  person: (h: PersonHandle) => PersonPrincipal,
  groupIds: Map<string, string>,
  today: string,
  monday: string,
  now: Date,
  counts: SeedCounts,
  skip: (what: string) => void,
) {
  for (const s of d.seats) {
    await run(OWNER, 'org.set_position', {
      user_id: person(s.who).id,
      title: s.who === OWNER ? d.ownerTitle : d.teammates.find((t) => t.handle === s.who)!.title,
      accountabilities: s.accountabilities,
      reports_to_user_ids: s.reportsTo === null ? [] : [person(s.reportsTo).id],
    })
    counts.seats++
  }
  for (const r of d.reminders) {
    await run(r.owner, 'reminders.create', {
      title: r.title,
      weekdays: r.weekdays,
      time: r.time,
      time_zone: d.timeZone,
      ...(r.note === undefined ? {} : { note: r.note }),
    })
    counts.reminders++
  }
  for (const q of d.questions) {
    const asked = await run(q.asker, 'questions.ask', {
      text: q.text,
      tags: q.tags,
      ...(q.groups === undefined
        ? { audience: 'company' }
        : { audience: 'chosen', group_ids: q.groups.map((g) => groupIds.get(g)!) }),
    })
    const questionId = field(asked, ['id'], 'questions.ask')
    counts.questions++
    for (const a of q.answers) {
      await run(a.by, 'questions.answer', { question_id: questionId, text: a.text })
      counts.answers++
    }
  }
  for (const h of d.handovers) {
    const created = await run(h.owner, 'handover.create', {
      title: h.title,
      ...(h.to === undefined ? {} : { subject_id: person(h.to).id }),
    })
    const handoverId = field(created, ['id'], 'handover.create')
    for (const e of h.entries) {
      await run(h.owner, 'handover.add_entry', {
        handover_id: handoverId,
        topic: e.topic,
        sentence: e.sentence,
        status: e.status,
        entry_on: today,
        ...(e.link === undefined ? {} : { link: e.link }),
      })
    }
    counts.handovers++
  }
  for (const b of d.bookingPages) {
    await run(b.owner, 'calendar.create_booking_page', {
      title: b.title,
      duration_minutes: b.durationMinutes,
      windows: b.windows,
      time_zone: d.timeZone,
    })
    counts.bookingPages++
  }
  for (const c of d.calls) {
    // Calls refuse a start in the past (calls ≥ 1.5): a slot of this week that has already gone by is
    // booked the same weekday and time next week, so seeding works on any day of the week.
    let startsAt = zonedIso(addDays(monday, c.week * 7 + (c.weekday - 1)), c.start, d.timeZone)
    if (new Date(startsAt).getTime() <= now.getTime()) {
      startsAt = zonedIso(addDays(monday, (c.week + 1) * 7 + (c.weekday - 1)), c.start, d.timeZone)
    }
    try {
      await run(c.host, 'calls.schedule', {
        title: c.title,
        user_ids: c.attendees.map((h) => person(h).id),
        starts_at: startsAt,
        duration_minutes: c.minutes,
        time_zone: d.timeZone,
        agenda: c.agenda.map((a) => ({ title: a.title, planned_minutes: a.minutes })),
        ...(c.notes === undefined ? {} : { notes: c.notes }),
      })
    } catch (err) {
      if (toolErrorCode(err) !== 'not_configured') throw err
      skip(`calls: the call server is not set up on this server (${(err as Error).message})`)
      break
    }
    counts.calls++
  }
}

/** An instant as ISO (UTC) for a wall time on a day in a time zone. */
export function zonedIso(day: string, hhmm: string, timeZone: string): string {
  const guess = new Date(`${day}T${hhmm}:00Z`)
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(guess)
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value)
  const shown = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'))
  return new Date(guess.getTime() - (shown - guess.getTime())).toISOString()
}

/** Brand social posts, the newsletter, Make a wish, AI co-workers, the CRM and the support chat. */
async function seedOutreach(
  d: DemoDataset,
  run: Run,
  person: (h: PersonHandle) => PersonPrincipal,
  channelIds: Map<string, string>,
  today: string,
  counts: SeedCounts,
  skip: (what: string) => void,
  optional: Set<string>,
  log: (line: string) => void,
) {
  for (const p of d.socialPosts) {
    await run(OWNER, 'brand.social_post_create', {
      title: p.title,
      format: p.format,
      graphic: {
        headline: p.headline,
        mode: p.mode,
        ...(p.body === undefined ? {} : { body: p.body }),
        ...(p.cta === undefined ? {} : { cta: p.cta }),
      },
      networks: p.networks,
      captions: p.captions,
      status: p.status,
      ...(p.plannedDay === undefined ? {} : { plannedFor: addDays(today, p.plannedDay) }),
    })
    counts.socialPosts++
  }

  // Newsletter: the subscribers confirmed already (no confirmation mail); the campaign stays a draft.
  const n = d.newsletter
  const list = await run(OWNER, 'email.list_create', {
    name: n.list.name,
    emoji: n.list.emoji,
    doubleOptIn: false,
  })
  const listId = field(list, ['id'], 'email.list_create')
  await run(OWNER, 'email.contacts_bulk_add', {
    listId,
    contacts: n.subscribers.map((s) => ({ ...s, emailConfirmed: true, subscribed: true })),
  })
  counts.newsletterSubscribers = n.subscribers.length
  const template = await run(OWNER, 'email.template_create', {
    name: n.template.name,
    format: 'owl',
    description: n.template.description,
    tags: n.template.tags,
  })
  await run(OWNER, 'email.campaign_create', {
    name: n.campaign.name,
    templateId: field(template, ['id'], 'email.template_create'),
    listIds: [listId],
    subject: n.campaign.subject,
    preheader: n.campaign.preheader,
  })
  log(`brand: ${counts.socialPosts} social posts · email: newsletter list, template, campaign draft`)

  for (const w of d.wishes) {
    const wish = await run(w.author, 'contribute.propose', { title: w.title, kind: w.kind, area: w.area })
    const id = field(wish, ['id'], 'contribute.propose')
    for (const v of w.votes) await run(v.by, 'contribute.vote', { id, direction: v.direction })
    counts.wishes++
  }

  const plan = asPlan(await run(OWNER, 'settings.plan_get', {}))

  if (!plan.coworkers) skip('co-workers: the company’s plan does not include AI co-workers')
  else {
    for (const c of d.coworkers) {
      const created = await run(OWNER, 'coworkers.create', {
        template_id: c.template,
        name: c.name,
        avatar_preset: c.avatar,
        reports_to_user_ids: [person(c.reportsTo).id],
      })
      const coworkerId = field(created, ['id'], 'coworkers.create')
      if (c.rhythm) {
        await run(OWNER, 'coworkers.rhythm_create', {
          user_id: coworkerId,
          weekdays: c.rhythm.weekdays,
          time: c.rhythm.time,
          time_zone: d.timeZone,
          instruction: c.rhythm.instruction,
          conversation_id: channelIds.get(c.rhythm.channel)!,
          enabled: true,
        })
      }
      counts.coworkers++
    }
  }

  if (!optional.has('crm')) {
    // Already listed in skipped: the module is not on this server.
  } else if (!plan.crm) skip('crm: the company’s plan does not include the CRM')
  else await seedCrm(d, run, person, today, counts)

  if (optional.has('support')) await seedSupport(d, run, person, counts)
  log(
    `wishes: ${counts.wishes} · co-workers: ${counts.coworkers} · crm: ${counts.crmCompanies} companies, ${counts.crmPeople} people, ${counts.deals} deals · support: ${counts.supportSites} site`,
  )
}

function asPlan(result: unknown): PlanFeatures {
  const r = result as Partial<PlanFeatures> | null
  if (!r || typeof r.coworkers !== 'boolean' || typeof r.crm !== 'boolean')
    throw new Error(`settings.plan_get returned an unexpected shape: ${JSON.stringify(result)}`)
  return { coworkers: r.coworkers, crm: r.crm }
}

/** The slug of a pipeline list's stage attribute: the one status attribute that lives on the entry. */
export function entryStageSlug(result: unknown): string {
  const attrs = (result as { attributes?: { slug?: unknown; type?: unknown; on?: unknown }[] } | null)?.attributes
  const stage = Array.isArray(attrs) ? attrs.filter((a) => a.type === 'status' && a.on === 'entry') : []
  if (stage.length !== 1 || typeof stage[0]!.slug !== 'string')
    throw new Error(`crm.attributes_list has no single entry stage on the pipeline: ${JSON.stringify(result)}`)
  return stage[0]!.slug
}

/** Companies and people from the dataset's clients and contacts; deals in a pipeline; notes. */
async function seedCrm(
  d: DemoDataset,
  run: Run,
  person: (h: PersonHandle) => PersonPrincipal,
  today: string,
  counts: SeedCounts,
) {
  const companyRecord = new Map<string, string>()
  for (const c of d.companies) {
    const created = await run(OWNER, 'crm.record_create', {
      object: 'companies',
      matchOn: 'domains',
      values: { name: c.name, domains: [c.domain], description: `${c.about} (${c.city})` },
    })
    companyRecord.set(c.id, field(created, ['record', 'id'], 'crm.record_create'))
    counts.crmCompanies++
  }
  const personRecord = new Map<string, string>()
  for (const c of d.contacts) {
    const created = await run(c.owner, 'crm.record_create', {
      object: 'people',
      matchOn: 'email_addresses',
      values: {
        name: c.name,
        email_addresses: [c.email],
        job_title: c.title,
        company: companyRecord.get(c.company)!,
        description: c.whyRelevant,
        ...(c.phone ? { phone_numbers: [c.phone] } : {}),
      },
    })
    personRecord.set(c.id, field(created, ['record', 'id'], 'crm.record_create'))
    counts.crmPeople++
  }
  const pipeline = await run(OWNER, 'crm.list_create', {
    title: d.crm.pipeline.title,
    object: 'deals',
    stages: d.crm.pipeline.stages,
    visibility: 'team',
  })
  const listId = field(pipeline, ['list', 'id'], 'crm.list_create')
  // The pipeline's own stage attribute (on the list entry): the CRM names it `list_stage` when the
  // object already has a `stage`, as Deals do. Read it, never assume the slug.
  const stageSlug = entryStageSlug(await run(OWNER, 'crm.attributes_list', { list: listId }))
  for (const deal of d.crm.deals) {
    const created = await run(deal.owner, 'crm.record_create', {
      object: 'deals',
      values: {
        name: deal.name,
        stage: deal.dealStage,
        owner: person(deal.owner).id,
        value: deal.valueEur,
        close_date: addDays(today, deal.closeDay),
        associated_company: companyRecord.get(deal.company)!,
        associated_people: deal.people.map((p) => personRecord.get(p)!),
      },
    })
    const recordId = field(created, ['record', 'id'], 'crm.record_create')
    await run(deal.owner, 'crm.list_entry_add', { listId, recordId, values: { [stageSlug]: deal.pipelineStage } })
    if (deal.note !== undefined) await run(deal.owner, 'crm.note_add', { recordId, body: deal.note })
    counts.deals++
  }
  for (const note of d.crm.companyNotes) {
    await run(note.author, 'crm.note_add', {
      recordId: companyRecord.get(note.company)!,
      title: note.title,
      body: note.body,
    })
  }
}

/** The support chat: the site, its areas and rules, who is on duty, what it answers from. */
async function seedSupport(
  d: DemoDataset,
  run: Run,
  person: (h: PersonHandle) => PersonPrincipal,
  counts: SeedCounts,
) {
  const s = d.support
  await run(OWNER, 'support.site_create', { name: s.site.name, allowedOrigins: s.site.origins })
  counts.supportSites++
  await run(OWNER, 'support.rules_set', { areas: s.areas, pickupMinutes: s.pickupMinutes })
  await run(OWNER, 'support.duty_set', {
    defaultPersonId: person(s.defaultPerson).id,
    slots: s.duty.map((slot) => ({
      personId: person(slot.who).id,
      weekday: slot.weekday,
      start: slot.start,
      end: slot.end,
      timeZone: d.timeZone,
    })),
  })
  await run(OWNER, 'support.knowledge_sources_set', {
    websitePages: true,
    driveFolderId: null,
    wikiPages: [],
  })
}
