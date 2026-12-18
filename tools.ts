import type { DemoDataset, DemoLocale, Teammate } from './types'
import { z } from 'zod'
import {
  GUEST_ACCESS_DEFAULT_AI_CALLS_PER_IP,
  GUEST_ACCESS_DEFAULT_EMAIL,
  GUEST_ACCESS_MAX_AI_CALLS_PER_IP,
  toolError,
  toolLocale,
  type ModuleAuth,
  type ToolContext,
  type ToolDescriptor,
} from 'eigen-sdk/official'
import { northwind } from './data/dataset'
import { northwindDe } from './data/de/dataset'
import {
  DEMO_GUEST_ACCESS_GET_TOOL,
  DEMO_GUEST_ACCESS_SET_TOOL,
  DEMO_MODULE_ID,
  DEMO_SEED_TOOL,
  DEMO_STATUS_TOOL,
} from './manifest'
import { demoMessages as m } from './messages'
import { AlreadySeededError, asMembersList, SeedRefusedError, seedDemoCompany, seedState, type PersonPrincipal, type SeedDeps } from './runner'

/**
 * demo.* kernel tools (plan/phase-demo-company.md DC1): the seed runs inside
 * the running server, so it works on any installed box (`ee` through the
 * company brain, MCP, the in-app assistant). demo.seed_company runs the
 * runner in process: every write is a registry tool executed as the person it
 * belongs to (the owner, or the teammate). It waits on the approval mode
 * (APPROVAL_REQUIRED_TOOLS) and is audited like every call.
 */

/** What the tools need from the server (modules/demo/live.ts, through ctx.auth; tests inject fakes). */
export type DemoPorts = {
  /** The member's company role, or null when there is no such member. */
  roleOf(userId: string): Promise<'owner' | 'admin' | 'member' | null>
  /** The member as a principal: their id and kernel roles (what they may do as themselves). */
  personOf(userId: string): Promise<PersonPrincipal>
  /** Make a teammate a real member: the owner invites, the invite is accepted. */
  addTeammate(owner: PersonPrincipal, t: Teammate): Promise<PersonPrincipal>
  /** Login-free demo guest access: core auth reads, checks, stores and audits it. */
  guestAccess: ModuleAuth['guestAccess']
}

export type DemoToolsOptions = {
  /** The registry the seed drives (the kernel's own; a closure because the registry is built first). */
  registry: () => SeedDeps['registry']
  /** The server's side (live.ts demoPorts(ctx)). */
  ports: () => Promise<DemoPorts>
  /** The demo company in each language; the company's language (members.get_company_language) picks one. */
  datasets?: Record<DemoLocale, DemoDataset>
  now?: () => Date
  log?: (line: string) => void
}

const noInput = z.object({}).strict()

const guestAccessSetInput = z
  .object({
    enabled: z.boolean().describe('Turn one-click login-free demo access on or off.'),
    guest_email: z
      .string()
      .email()
      .optional()
      .describe(
        `Email of the human member account visitors share (defaults to ${GUEST_ACCESS_DEFAULT_EMAIL}). Never an owner, admin, or AI co-worker.`,
      ),
    ai_calls_per_ip: z
      .number()
      .int()
      .min(0)
      .max(GUEST_ACCESS_MAX_AI_CALLS_PER_IP)
      .optional()
      .describe(
        `Maximum AI turns per visitor IP per UTC day (0 disables AI for demo visitors; defaults to ${GUEST_ACCESS_DEFAULT_AI_CALLS_PER_IP}).`,
      ),
  })
  .strict()

/** The language the company speaks (members.get_company_language's effective locale), or fail loud. */
export function asCompanyLocale(result: unknown): DemoLocale {
  const effective = (result as { effective?: unknown } | null)?.effective
  if (effective !== 'en' && effective !== 'de')
    throw new Error(`members.get_company_language returned an unexpected shape: ${JSON.stringify(result)}`)
  return effective
}

export function createDemoTools(opts: DemoToolsOptions): ToolDescriptor[] {
  const datasets = opts.datasets ?? { en: northwind, de: northwindDe }
  // Names, addresses and the "seeded" marker are the same in every language.
  const dataset = datasets.en
  const ports = opts.ports
  const now = opts.now ?? (() => new Date())
  const log = opts.log ?? ((line: string) => console.info(`[demo] ${line}`))
  return [
    {
      name: DEMO_SEED_TOOL,
      module: DEMO_MODULE_ID,
      summary: `Fill this freshly claimed company with the demo company ${dataset.companyName}: teammates (real members, fictitious addresses, no mail sent), groups and the org chart, contacts and pipeline, projects with milestones and tasks, reminders, team questions, handovers, channels with threads and reactions, direct messages, calendar events, booking pages, calls with agendas, Drive documents, a workbook and a slide deck, brand voice and social posts, a newsletter list, email and campaign draft (nothing is sent), Make a wish proposals, AI co-workers and the CRM (when the plan includes them), the support chat, published website pages and shared notes, dated around today, written in the company's language (Settings → Members; English when none is set — set it first for another). A part this server cannot hold (a module not installed, the plan, no call server) is left out and named in skipped. Owner only. Refused, writing nothing, when the company is already seeded or is not freshly claimed (the owner must be the only member, with no open invites). Takes a while; returns what was made.`,
      auditClass: 'mutate',
      // Publishes website pages to the world and makes member accounts.
      approvalRisk: 'public',
      activity: () => `Seeded the demo company ${dataset.companyName}`,
      inputSchema: noInput,
      permission: { roles: ['admin', 'agent'] },
      handler: async (ctx, input) => {
        noInput.parse(input)
        const p = await ports()
        // The owner's own act: their session, their API key, or the brain acting for them.
        if ((await p.roleOf(ctx.principal.id)) !== 'owner') {
          throw toolError('permission_denied', m.t('demo_seed_owner_only', await toolLocale(ctx)))
        }
        const owner = await p.personOf(ctx.principal.id)
        // Written in the company's language (Settings → Members), English when it never chose one.
        // Read as the owner in person, like every call of the seed (never as the calling agent).
        const asOwner: ToolContext = {
          principal: { id: owner.id, kind: 'human', roles: owner.roles },
          requestId: crypto.randomUUID(),
        }
        const locale = asCompanyLocale(
          await opts.registry().execute('members.get_company_language', {}, asOwner),
        )
        const counts = await seedDemoCompany(datasets[locale], {
          registry: opts.registry(),
          owner,
          addTeammate: (t) => p.addTeammate(owner, t),
          now: now(),
          log,
        }).catch(async (err: unknown) => {
          // The refusals the caller reads, in their language (the English original stays the cause).
          if (err instanceof AlreadySeededError)
            throw new AlreadySeededError(m.t('demo_seed_already', await toolLocale(ctx), err.facts), err.facts)
          if (err instanceof SeedRefusedError && err.facts)
            throw new SeedRefusedError(m.t('demo_seed_not_fresh', await toolLocale(ctx), err.facts), err.facts)
          throw err
        })
        return { seeded: dataset.companyName, language: locale, ...counts }
      },
    },
    {
      name: DEMO_STATUS_TOOL,
      module: DEMO_MODULE_ID,
      summary: `Whether this company holds the demo company ${dataset.companyName} (seeded, and its teammates' addresses) and whether demo.seed_company can run (freshly claimed: the owner the only member, no open invites).`,
      auditClass: 'read',
      inputSchema: noInput,
      permission: { roles: ['admin', 'agent'] },
      handler: async (ctx, input) => {
        noInput.parse(input)
        const s = seedState(dataset, asMembersList(await opts.registry().execute('members.list', {}, ctx)))
        return {
          company: dataset.companyName,
          seeded: s.seeded,
          seeded_members: s.seededMembers,
          members: s.members,
          open_invites: s.openInvites,
          can_seed: !s.seeded && s.fresh,
        }
      },
    },
    {
      name: DEMO_GUEST_ACCESS_GET_TOOL,
      module: DEMO_MODULE_ID,
      summary:
        'Read login-free demo guest access settings: whether one-click entry is on, which shared member account visitors enter as, and the daily AI turn limit per IP.',
      auditClass: 'read',
      inputSchema: noInput,
      permission: { roles: ['admin', 'agent'] },
      handler: async (ctx, input) => {
        noInput.parse(input)
        // Owner or admin (core auth refuses anyone else with permission_denied).
        return (await ports()).guestAccess.read(ctx.principal.id)
      },
    },
    {
      name: DEMO_GUEST_ACCESS_SET_TOOL,
      module: DEMO_MODULE_ID,
      summary: `Turn one-click login-free demo access on or off (owner only). When on, visitors click one button on /login and sign in as one shared human member account (default ${GUEST_ACCESS_DEFAULT_EMAIL}, never owner/admin), with AI calls capped per visitor IP per UTC day (default 2; 0 disables AI for demo visitors).`,
      auditClass: 'mutate',
      approvalRisk: 'public',
      activity: (input: z.infer<typeof guestAccessSetInput>) =>
        input.enabled
          ? `Enabled login-free demo access (${input.ai_calls_per_ip ?? 2} AI calls/IP/day)`
          : 'Disabled login-free demo access',
      inputSchema: guestAccessSetInput,
      permission: { roles: ['admin', 'agent'] },
      handler: async (ctx, input) => {
        const parsed = guestAccessSetInput.parse(input)
        // The owner only (core auth refuses anyone else with permission_denied).
        return (await ports()).guestAccess.configure(ctx.principal.id, parsed)
      },
    },
  ]
}
