import { defineMessages } from 'eigen-sdk/official'

/** Demo's own strings for what its server says to a person (coreApi 1.12.0): tool refusals. */
export const demoMessages = defineMessages('demo', {
  en: {
    demo_seed_owner_only: "Only the person who claimed the company can fill it with the demo company.",
    demo_seed_already: "{company} is already seeded on this company ({members}); it is not seeded twice.",
    demo_seed_not_fresh:
      "The company is not empty ({members} members, {invites} open invites): the demo company only fills a freshly claimed company.",
  },
  de: {
    demo_seed_owner_only: "Nur die Person, die das Unternehmen angelegt hat, kann es mit der Demo-Firma füllen.",
    demo_seed_already: "{company} ist in diesem Unternehmen schon angelegt ({members}); zweimal wird nicht befüllt.",
    demo_seed_not_fresh:
      "Das Unternehmen ist nicht leer ({members} Mitglieder, {invites} offene Einladungen): Die Demo-Firma füllt nur ein frisch angelegtes Unternehmen.",
  },
})
