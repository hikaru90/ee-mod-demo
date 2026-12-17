import type { Teammate } from './types'
import { beforeEach, describe, expect, it } from 'vitest'
import { TestToolError, bindTestHost } from 'eigen-sdk/official/test-kernel'
import type { ToolContext } from 'eigen-sdk/official'
import { northwind } from './data/dataset'
import { AlreadySeededError, seedDemoCompany, seedState, type SeedDeps } from './runner'

type Call = { tool: string; as: string; input: Record<string, unknown> }

const OWNER_ID = 'u-owner'
const NOW = new Date('2026-11-25T09:00:00Z') // a Wednesday

/** A fake registry: records every call and answers with the ids the real tools return. */
function fakeRegistry(
  opts: {
    members?: { id: string; email: string; role: string }[]
    invites?: { email: string }[]
    gate?: Set<string>
    inactive?: string[]
    /** Modules this server does not have. */
    absent?: string[]
    plan?: { coworkers: boolean; crm: boolean }
    /** Tools that refuse with this error code. */
    refuse?: Record<string, string>
  } = {},
) {
  const calls: Call[] = []
  let n = 0
  const pendingFor = new Map<string, string>()
  const approved = new Set<string>()
  const registry: SeedDeps['registry'] = {
    async execute(tool: string, input: unknown, ctx: ToolContext) {
      const i = input as Record<string, unknown>
      calls.push({ tool, as: ctx.principal.id, input: i })
      const key = `${tool}|${ctx.principal.id}`
      if (opts.gate?.has(tool) && !approved.has(key)) {
        const id = `appr-${++n}`
        pendingFor.set(id, key)
        throw new TestToolError('approval_required', `tool ${tool} requires approval`, {
          approvalId: id,
          tool,
        })
      }
      const refusal = opts.refuse?.[tool]
      if (refusal) throw new TestToolError(refusal, `${tool}: ${refusal}`)
      const id = `${tool}-${++n}`
      switch (tool) {
        case 'members.list':
          return {
            members: opts.members ?? [{ id: OWNER_ID, email: 'founder@box.test', role: 'owner' }],
            invites: opts.invites ?? [],
          }
        case 'kernel.module_list':
          return [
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
            'crm',
            'support',
          ]
            .filter((m) => !(opts.absent ?? []).includes(m))
            .map((m) => ({ id: m, active: !(opts.inactive ?? []).includes(m) }))
        case 'settings.plan_get':
          return {
            limited: true,
            ...(opts.plan ?? { coworkers: true, crm: true }),
          }
        case 'kernel.approvals_decide': {
          const k = pendingFor.get(String(i.approval_id))
          if (k) approved.add(k)
          return { id: i.approval_id, status: 'approved' }
        }
        case 'memory.create_project':
          return { entityId: id }
        case 'memory.create_task':
          return { task: { id } }
        case 'messages.create_channel':
        case 'messages.open_dm':
          return { conversation: { id } }
        case 'messages.post':
          return { message: { id }, parent: null }
        case 'crm.record_create':
          return { record: { id }, created: true, kept: [] }
        case 'crm.list_create':
          return { list: { id } }
        case 'crm.attributes_list':
          // As the CRM answers for a Deals pipeline: the object's own `stage`, the list's `list_stage`.
          return {
            attributes: [
              { slug: 'name', type: 'text', on: 'record' },
              { slug: 'stage', type: 'status', on: 'record' },
              { slug: 'list_stage', type: 'status', on: 'entry' },
            ],
          }
        case 'contacts.create':
        case 'tasks.assign':
        case 'brand.set_create':
        case 'memory.create_text_file':
        case 'members.group_create':
        case 'questions.ask':
        case 'handover.create':
        case 'email.list_create':
        case 'email.template_create':
        case 'contribute.propose':
        case 'coworkers.create':
          return { id }
        case 'drive.create_folder':
          return { folder: { id } }
        case 'drive.create_document':
          return { file: { id } }
        default:
          return {}
      }
    },
  }
  return { registry, calls }
}

function deps(registry: SeedDeps['registry']) {
  const added: Teammate[] = []
  const d: SeedDeps = {
    registry,
    owner: { id: OWNER_ID, roles: ['admin', 'member'] },
    addTeammate: async (t) => {
      added.push(t)
      return { id: `u-${t.handle}`, roles: t.role === 'admin' ? ['admin', 'member'] : ['member'] }
    },
    now: NOW,
    log: () => {},
  }
  return { d, added }
}

/** The tools in call order with consecutive repeats folded: the seed's phases. */
const phases = (calls: Call[]) => calls.map((c) => c.tool).filter((t, i, all) => t !== all[i - 1])

beforeEach(() => bindTestHost())

describe('seedDemoCompany', () => {
  it('drives the registry tools in order, each as the right person', async () => {
    const { registry, calls } = fakeRegistry()
    const { d, added } = deps(registry)
    const counts = await seedDemoCompany(northwind, d)

    expect(added.map((t) => t.handle)).toEqual(['lena', 'jonas', 'mira', 'tarek', 'sophie'])
    const order = phases(calls)
    const first = (tool: string) => order.indexOf(tool)
    // The guard reads the roster before anything else (nothing is written before it passes).
    expect(order[0]).toBe('members.list')
    expect(order[1]).toBe('kernel.module_list')
    const sequence = [
      'settings.update',
      'members.set_my_name',
      'members.group_create',
      'contacts.set_company_default_visibility',
      'contacts.create',
      'memory.create_project',
      'messages.create_channel',
      'calendar.create_event',
      'drive.create_folder',
      'brand.set_create',
      'website.create_page',
      'memory.create_text_file',
      'org.set_position',
      'reminders.create',
      'questions.ask',
      'handover.create',
      'calendar.create_booking_page',
      'calls.schedule',
      'brand.social_post_create',
      'email.list_create',
      'contribute.propose',
      'coworkers.create',
      'crm.record_create',
      'support.site_create',
    ]
    const positions = sequence.map(first)
    expect(positions.every((p) => p >= 0)).toBe(true)
    expect([...positions].sort((a, b) => a - b)).toEqual(positions)

    // Each message is posted by its author; each teammate names themselves.
    // Channel history first, then thread replies, then the direct messages.
    const allPosts = calls.filter((c) => c.tool === 'messages.post')
    expect(allPosts).toHaveLength(
      northwind.messages.length +
        northwind.replies.length +
        northwind.dms.reduce((n, dm) => n + dm.messages.length, 0),
    )
    const posts = allPosts.slice(0, northwind.messages.length)
    expect(posts.map((p) => p.as)).toEqual(
      northwind.messages.map((m) => (m.author === 'owner' ? OWNER_ID : `u-${m.author}`)),
    )
    expect(calls.filter((c) => c.tool === 'members.set_my_name').map((c) => c.as)).toEqual(
      added.map((t) => `u-${t.handle}`),
    )

    // A task for the lead goes into the lead's project; a task for someone else is assigned by the lead.
    const assigned = calls.filter((c) => c.tool === 'tasks.assign')
    expect(assigned.every((c) => c.as !== c.input.assignee_id)).toBe(true)
    const own = calls.filter((c) => c.tool === 'memory.create_task')
    expect(own.every((c) => typeof c.input.project_entity_id === 'string')).toBe(true)
    expect(assigned.length + own.length).toBe(northwind.projects.flatMap((p) => p.tasks).length)
    const done = northwind.projects.flatMap((p) => p.tasks).filter((t) => t.done).length
    expect(
      calls.filter((c) => c.tool === 'tasks.complete' || c.tool === 'memory.complete_task'),
    ).toHaveLength(done)

    // Dates are relative to the run: the first studio meeting is this Monday, Hamburg time.
    const meeting = calls.find((c) => c.tool === 'calendar.create_event')!
    expect(meeting.input).toMatchObject({
      start: '2026-11-23T09:30',
      end: '2026-11-23T10:15',
      time_zone: 'Europe/Berlin',
    })
    const firstLog = calls.find((c) => c.tool === 'contacts.log_contact')!
    expect(firstLog.input.on).toBe('2026-11-01') // 24 days before the run day

    expect(counts).toMatchObject({
      teammates: 5,
      contacts: northwind.contacts.length,
      projects: 4,
      tasks: northwind.projects.flatMap((p) => p.tasks).length,
      channels: northwind.channels.length,
      messages: northwind.messages.length,
      events: northwind.events.length,
      docs: northwind.docs.length,
      pages: northwind.pages.length,
      memories: northwind.memories.length,
      replies: northwind.replies.length,
      reactions: northwind.reactions.length,
      dms: northwind.dms.length,
      reminders: northwind.reminders.length,
      questions: northwind.questions.length,
      handovers: northwind.handovers.length,
      bookingPages: northwind.bookingPages.length,
      calls: northwind.calls.length,
      workbooks: northwind.workbooks.length,
      decks: northwind.decks.length,
      socialPosts: northwind.socialPosts.length,
      wishes: northwind.wishes.length,
      coworkers: northwind.coworkers.length,
      crmCompanies: northwind.companies.length,
      crmPeople: northwind.contacts.length,
      deals: northwind.crm.deals.length,
      supportSites: 1,
      skipped: [],
    })

    // Replies hang under their message; the newsletter subscribers are stored confirmed (no mail).
    const replies = calls.filter((c) => c.tool === 'messages.post' && c.input.parent_id)
    expect(replies).toHaveLength(northwind.replies.length)
    const bulk = calls.find((c) => c.tool === 'email.contacts_bulk_add')!
    expect(
      (bulk.input.contacts as { emailConfirmed: boolean }[]).every((c) => c.emailConfirmed),
    ).toBe(true)
    // Deals go on the pipeline under the list's own stage attribute (the CRM's `list_stage` beside
    // the Deals object's `stage`), never an assumed `stage` (refused on demo, 2026-12-15).
    const entries = calls.filter((c) => c.tool === 'crm.list_entry_add')
    expect(entries).toHaveLength(northwind.crm.deals.length)
    expect(entries.map((c) => c.input.values)).toEqual(
      northwind.crm.deals.map((deal) => ({ list_stage: deal.pipelineStage })),
    )
    // Calls invite colleagues only: no guest mail to the made-up addresses.
    expect(calls.filter((c) => c.tool === 'calls.schedule').every((c) => !c.input.guests)).toBe(
      true,
    )
    // A call at 14:00 Hamburg time on this Thursday (CET, UTC+1).
    expect(calls.find((c) => c.tool === 'calls.schedule')!.input.starts_at).toBe(
      '2026-11-26T13:00:00.000Z',
    )
    // Calls refuse a past start: every call is booked after now (a slot already gone this week moves a week on).
    const starts = calls.filter((c) => c.tool === 'calls.schedule').map((c) => String(c.input.starts_at))
    expect(starts.length).toBeGreaterThan(0)
    expect(starts.every((at) => new Date(at).getTime() > NOW.getTime())).toBe(true)
  })

  it('names what this server cannot hold in skipped, and seeds the rest', async () => {
    const { registry, calls } = fakeRegistry({
      absent: ['support'],
      plan: { coworkers: false, crm: false },
      refuse: { 'calls.schedule': 'not_configured' },
    })
    const { d } = deps(registry)
    const counts = await seedDemoCompany(northwind, d)
    expect(counts.skipped).toHaveLength(4)
    expect(counts.skipped.join('\n')).toMatch(/support: the module is not installed/)
    expect(counts.skipped.join('\n')).toMatch(/co-workers: the company’s plan/)
    expect(counts.skipped.join('\n')).toMatch(/crm: the company’s plan/)
    expect(counts.skipped.join('\n')).toMatch(/calls: the call server is not set up/)
    for (const tool of ['support.site_create', 'coworkers.create', 'crm.record_create'])
      expect(calls.some((c) => c.tool === tool)).toBe(false)
    expect(counts.calls).toBe(0)
    expect(counts.wishes).toBe(northwind.wishes.length)
  })

  it('fails loud on any other refusal of a call', async () => {
    const { registry } = fakeRegistry({ refuse: { 'calls.schedule': 'forbidden' } })
    const { d } = deps(registry)
    await expect(seedDemoCompany(northwind, d)).rejects.toThrow(/calls.schedule: forbidden/)
  })

  it('has the owner approve a gated call (the approval mode applies) and retries it once', async () => {
    const { registry, calls } = fakeRegistry({ gate: new Set(['contacts.create']) })
    const { d } = deps(registry)
    await seedDemoCompany(northwind, d)
    const decisions = calls.filter((c) => c.tool === 'kernel.approvals_decide')
    expect(decisions.length).toBeGreaterThan(0)
    expect(decisions.every((c) => c.as === OWNER_ID && c.input.decision === 'approved')).toBe(true)
    // One approval per person who creates contacts; afterwards their calls pass.
    const creators = new Set(northwind.contacts.map((c) => c.owner))
    expect(decisions).toHaveLength(creators.size)
  })

  it('activates a module that is switched off before using it', async () => {
    const { registry, calls } = fakeRegistry({ inactive: ['calendar'] })
    const { d } = deps(registry)
    await seedDemoCompany(northwind, d)
    expect(calls.find((c) => c.tool === 'kernel.module_activate')?.input).toEqual({
      module_id: 'calendar',
    })
  })

  it('fails loud on a company that is already seeded, and writes nothing', async () => {
    const { registry, calls } = fakeRegistry({
      members: [
        { id: OWNER_ID, email: 'founder@box.test', role: 'owner' },
        { id: 'u-lena', email: 'lena.hoffmann@northwind-studio.example', role: 'admin' },
      ],
    })
    const { d, added } = deps(registry)
    await expect(seedDemoCompany(northwind, d)).rejects.toThrow(AlreadySeededError)
    await expect(seedDemoCompany(northwind, d)).rejects.toThrow(/already seeded/)
    // Only the roster was read: no module switched on, nothing written.
    expect(calls.every((c) => c.tool === 'members.list')).toBe(true)
    expect(added).toEqual([])
  })

  it('refuses a company that already has other members, before switching any module on', async () => {
    const { registry, calls } = fakeRegistry({
      inactive: ['calendar'],
      members: [
        { id: OWNER_ID, email: 'founder@box.test', role: 'owner' },
        { id: 'u-x', email: 'someone@else.test', role: 'member' },
      ],
    })
    const { d } = deps(registry)
    await expect(seedDemoCompany(northwind, d)).rejects.toThrow(/not empty/)
    expect(calls.map((c) => c.tool)).toEqual(['members.list'])
  })

  it('refuses a company with an open invite (not freshly claimed)', async () => {
    const { registry, calls } = fakeRegistry({ invites: [{ email: 'pending@else.test' }] })
    const { d } = deps(registry)
    await expect(seedDemoCompany(northwind, d)).rejects.toThrow(/1 open invites/)
    expect(calls.map((c) => c.tool)).toEqual(['members.list'])
  })

  it('refuses an invalid dataset before calling anything', async () => {
    const { registry, calls } = fakeRegistry()
    const { d } = deps(registry)
    const broken = structuredClone(northwind)
    broken.messages[0]!.author = 'ghost'
    await expect(seedDemoCompany(broken, d)).rejects.toThrow(/unknown author "ghost"/)
    expect(calls).toEqual([])
  })
})

describe('seedState', () => {
  const owner = { id: OWNER_ID, email: 'founder@box.test', role: 'owner' }
  it('a freshly claimed company: the owner alone, nobody invited', () => {
    expect(seedState(northwind, { members: [owner], invites: [] })).toEqual({
      seeded: false,
      seededMembers: [],
      members: 1,
      openInvites: 0,
      fresh: true,
    })
  })
  it('seeded once anyone at the dataset domain is a member or invited (any case)', () => {
    const s = seedState(northwind, {
      members: [owner],
      invites: [{ email: 'Lena.Hoffmann@NORTHWIND-STUDIO.example' }],
    })
    expect(s).toMatchObject({ seeded: true, fresh: false, openInvites: 1 })
  })
})
