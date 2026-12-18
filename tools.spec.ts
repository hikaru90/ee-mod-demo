import type { DemoPorts } from './tools'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  GUEST_ACCESS_DEFAULT_EMAIL,
  type GuestAccessView,
  type ToolContext,
} from 'eigen-sdk/official'
import { bindTestHost, bindTestReaderLocale, TestToolError } from 'eigen-sdk/official/test-kernel'
import { northwind } from './data/dataset'
import { northwindDe } from './data/de/dataset'
import {
  DEMO_GUEST_ACCESS_GET_TOOL,
  DEMO_GUEST_ACCESS_SET_TOOL,
  DEMO_MODULE_ID,
  DEMO_SEED_TOOL,
  DEMO_STATUS_TOOL,
} from './manifest'
import { SEED_MODULES } from './runner'
import { createDemoTools } from './tools'

const OWNER_ID = 'u-owner'
const ADMIN_ID = 'u-admin'

/** A registry that answers the seed's reads and ids; every call is recorded. */
function fakeRegistry(
  roster: { members: { id: string; email: string; role: string }[]; invites: { email: string }[] },
  language: 'en' | 'de' | null = null,
) {
  const calls: { tool: string; as: string; kind: string }[] = []
  const inputs: { tool: string; input: unknown }[] = []
  let n = 0
  return {
    calls,
    inputs,
    registry: {
      async execute(tool: string, input: unknown, ctx: ToolContext) {
        calls.push({ tool, as: ctx.principal.id, kind: ctx.principal.kind })
        inputs.push({ tool, input })
        const id = `${tool}-${++n}`
        switch (tool) {
          case 'members.list':
            return roster
          case 'members.get_company_language':
            return { locale: language, effective: language ?? 'en' }
          case 'kernel.module_list':
            return SEED_MODULES.map((id) => ({ id, active: true }))
          case 'memory.create_project':
            return { entityId: id }
          case 'memory.create_task':
            return { task: { id } }
          case 'messages.create_channel':
          case 'messages.open_dm':
            return { conversation: { id } }
          case 'messages.post':
            return { message: { id } }
          case 'settings.plan_get':
            return { limited: false, coworkers: true, crm: true }
          case 'drive.create_folder':
            return { folder: { id } }
          case 'drive.create_document':
            return { file: { id } }
          default:
            return { id }
        }
      },
    },
  }
}

type Roster = { members: { id: string; email: string; role: string }[]; invites: { email: string }[] }
const FRESH: Roster = { members: [{ id: OWNER_ID, email: 'founder@box.test', role: 'owner' }], invites: [] }

function ports(): DemoPorts & { added: string[]; audited: unknown[] } {
  const added: string[] = []
  const audited: unknown[] = []
  // Core auth's guest access, faked: who may read and change it (its rules are core's,
  // src/lib/server/demo/guest-access.spec.ts); the tools only pass the caller through.
  let view: GuestAccessView = { enabled: false, guest_user_id: null, guest_email: null, guest_name: null, ai_calls_per_ip: 2 }
  return {
    added,
    audited,
    roleOf: async (id) => (id === OWNER_ID ? 'owner' : id === ADMIN_ID ? 'admin' : null),
    personOf: async (id) => ({ id, roles: ['admin', 'member'] }),
    addTeammate: async (_owner, t) => {
      added.push(t.handle)
      return { id: `u-${t.handle}`, roles: ['member'] }
    },
    guestAccess: {
      read: async (actorId) => {
        if (actorId !== OWNER_ID && actorId !== ADMIN_ID) throw new TestToolError('permission_denied', 'owner or admin')
        return view
      },
      configure: async (actorId, input) => {
        if (actorId !== OWNER_ID) throw new TestToolError('permission_denied', 'owner only')
        view = input.enabled
          ? { enabled: true, guest_user_id: 'u-sophie', guest_email: GUEST_ACCESS_DEFAULT_EMAIL, guest_name: 'Sophie Wagner', ai_calls_per_ip: input.ai_calls_per_ip ?? view.ai_calls_per_ip }
          : { ...view, enabled: false }
        audited.push({ actorId, input })
        return view
      },
    },
  }
}

function tools(roster: Roster = FRESH, language: 'en' | 'de' | null = null) {
  const { registry, calls, inputs } = fakeRegistry(roster, language)
  const p = ports()
  const list = createDemoTools({
    registry: () => registry,
    ports: async () => p,
    now: () => new Date('2026-11-25T09:00:00Z'),
    log: () => {},
  })
  const by = Object.fromEntries(list.map((t) => [t.name, t]))
  return { by, calls, inputs, ports: p }
}

const as = (id: string, kind: 'human' | 'agent' = 'human'): ToolContext => ({
  principal: { id, kind, roles: kind === 'agent' ? ['admin', 'agent'] : ['admin', 'member'] },
  requestId: 'r1',
})

beforeEach(() => bindTestHost())

describe('demo tools', () => {
  it('declares a gated, audited seed and a read-only status in the demo module', () => {
    const { by } = tools()
    expect(by[DEMO_SEED_TOOL]).toMatchObject({
      module: DEMO_MODULE_ID,
      auditClass: 'mutate',
      approvalRisk: 'public',
      permission: { roles: ['admin', 'agent'] },
    })
    expect(by[DEMO_SEED_TOOL]!.activity!({}, undefined)).toBe('Seeded the demo company Northwind Studio')
    expect(by[DEMO_STATUS_TOOL]).toMatchObject({ module: DEMO_MODULE_ID, auditClass: 'read' })
  })

  it('seed_company is the owner’s: an admin is refused before anything is read or written', async () => {
    const { by, calls, ports: p } = tools()
    await expect(by[DEMO_SEED_TOOL]!.handler(as(ADMIN_ID), {})).rejects.toMatchObject({
      code: 'permission_denied',
    })
    await expect(by[DEMO_SEED_TOOL]!.handler(as('u-stranger'), {})).rejects.toBeInstanceOf(TestToolError)
    expect(calls).toEqual([])
    expect(p.added).toEqual([])
  })

  it('refuses in the caller’s language: a German-speaking admin reads the refusal in German', async () => {
    bindTestReaderLocale('en', { people: { [ADMIN_ID]: 'de' } })
    try {
      const { by } = tools()
      await expect(by[DEMO_SEED_TOOL]!.handler(as(ADMIN_ID), {})).rejects.toMatchObject({
        code: 'permission_denied',
        message: 'Nur die Person, die das Unternehmen angelegt hat, kann es mit der Demo-Firma füllen.',
      })
    } finally {
      bindTestReaderLocale('en')
    }
  })

  it('seeds as the owner: every call runs as a person (the owner, or the teammate), never as the calling agent', async () => {
    const { by, calls, ports: p } = tools()
    // The owner's own MCP key arrives as an agent principal carrying the owner's id.
    const out = (await by[DEMO_SEED_TOOL]!.handler(as(OWNER_ID, 'agent'), {})) as Record<string, unknown>
    expect(out).toMatchObject({ seeded: 'Northwind Studio', language: 'en', teammates: 5, messages: northwind.messages.length })
    expect(p.added).toEqual(['lena', 'jonas', 'mira', 'tarek', 'sophie'])
    expect(calls.length).toBeGreaterThan(100)
    expect(calls.every((c) => c.kind === 'human')).toBe(true)
    expect(new Set(calls.map((c) => c.as))).toEqual(
      new Set([OWNER_ID, 'u-lena', 'u-jonas', 'u-mira', 'u-tarek', 'u-sophie']),
    )
  })

  it('writes the demo company in the company’s language: German when it speaks German, English when it never chose one', async () => {
    const posted = (inputs: { tool: string; input: unknown }[]) =>
      inputs.filter((c) => c.tool === 'messages.create_channel').map((c) => (c.input as { name: string }).name)

    const german = tools(FRESH, 'de')
    expect(await german.by[DEMO_SEED_TOOL]!.handler(as(OWNER_ID), {})).toMatchObject({ language: 'de' })
    expect(posted(german.inputs)).toEqual(northwindDe.channels.map((c) => c.name))
    expect(posted(german.inputs)).toContain('allgemein')
    const germanPosts = german.inputs.filter((c) => c.tool === 'messages.post').map((c) => (c.input as { body: string }).body)
    expect(germanPosts.slice(0, northwindDe.messages.length)).toEqual(northwindDe.messages.map((m) => m.body))
    const ownerSeat = german.inputs.find((c) => c.tool === 'org.set_position' && (c.input as { user_id: string }).user_id === OWNER_ID)
    expect(ownerSeat?.input).toMatchObject({ title: 'Geschäftsführung' })

    const unset = tools(FRESH, null)
    expect(await unset.by[DEMO_SEED_TOOL]!.handler(as(OWNER_ID), {})).toMatchObject({ language: 'en' })
    expect(posted(unset.inputs)).toEqual(northwind.channels.map((c) => c.name))
  })

  it('refuses an already-seeded company and one that is not freshly claimed, writing nothing', async () => {
    const seeded = tools({
      members: [...FRESH.members, { id: 'u-lena', email: 'lena.hoffmann@northwind-studio.example', role: 'admin' }],
      invites: [],
    })
    await expect(seeded.by[DEMO_SEED_TOOL]!.handler(as(OWNER_ID), {})).rejects.toThrow(/already seeded/)
    expect(seeded.calls.map((c) => c.tool)).toEqual(['members.get_company_language', 'members.list'])

    const busy = tools({ members: FRESH.members, invites: [{ email: 'someone@else.test' }] })
    await expect(busy.by[DEMO_SEED_TOOL]!.handler(as(OWNER_ID), {})).rejects.toThrow(/not empty/)
    expect(busy.calls.map((c) => c.tool)).toEqual(['members.get_company_language', 'members.list'])
    expect(busy.ports.added).toEqual([])
  })

  it('status says whether the company is seeded and whether it can be, read as the caller', async () => {
    const fresh = tools()
    expect(await fresh.by[DEMO_STATUS_TOOL]!.handler(as(ADMIN_ID), {})).toEqual({
      company: 'Northwind Studio',
      seeded: false,
      seeded_members: [],
      members: 1,
      open_invites: 0,
      can_seed: true,
    })
    expect(fresh.calls).toEqual([{ tool: 'members.list', as: ADMIN_ID, kind: 'human' }])

    const seeded = tools({
      members: [...FRESH.members, { id: 'u-lena', email: 'lena.hoffmann@northwind-studio.example', role: 'admin' }],
      invites: [],
    })
    expect(await seeded.by[DEMO_STATUS_TOOL]!.handler(as(OWNER_ID), {})).toMatchObject({
      seeded: true,
      seeded_members: ['lena.hoffmann@northwind-studio.example'],
      can_seed: false,
    })
  })

  it('takes no input', () => {
    const { by } = tools()
    expect(by[DEMO_SEED_TOOL]!.inputSchema.safeParse({ force: true }).success).toBe(false)
    expect(by[DEMO_STATUS_TOOL]!.inputSchema.safeParse({}).success).toBe(true)
    expect(by[DEMO_GUEST_ACCESS_GET_TOOL]!.inputSchema.safeParse({}).success).toBe(true)
  })

  it('guest_access_set is owner-only, gated public, audited, and guest_access_get reads it back', async () => {
    const { by, ports: p } = tools()
    expect(by[DEMO_GUEST_ACCESS_SET_TOOL]).toMatchObject({
      module: DEMO_MODULE_ID,
      auditClass: 'mutate',
      approvalRisk: 'public',
    })
    await expect(
      by[DEMO_GUEST_ACCESS_SET_TOOL]!.handler(as(ADMIN_ID), { enabled: true }),
    ).rejects.toMatchObject({ code: 'permission_denied' })

    const on = await by[DEMO_GUEST_ACCESS_SET_TOOL]!.handler(as(OWNER_ID), {
      enabled: true,
      ai_calls_per_ip: 2,
    })
    expect(on).toEqual({
      enabled: true,
      guest_user_id: 'u-sophie',
      guest_email: GUEST_ACCESS_DEFAULT_EMAIL,
      guest_name: 'Sophie Wagner',
      ai_calls_per_ip: 2,
    })
    expect(p.audited).toHaveLength(1)
    expect(await by[DEMO_GUEST_ACCESS_GET_TOOL]!.handler(as(ADMIN_ID), {})).toEqual(on)

    const off = await by[DEMO_GUEST_ACCESS_SET_TOOL]!.handler(as(OWNER_ID), { enabled: false })
    expect(off).toMatchObject({ enabled: false })
  })
})
