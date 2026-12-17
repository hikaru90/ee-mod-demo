import type { BrandVoice, DriveDoc, WebsitePage } from '../../types'

export const driveFolder = 'Northwind Studio'

export const docs: DriveDoc[] = [
  {
    name: 'Angebot: Händlersuche und Shop für Kranich Bikes',
    author: 'owner',
    content: `# Angebot: Händlersuche und Shop für Kranich Bikes

## Ziel
Ein Onlineshop für Lasten- und Stadträder und eine Händlersuche für 420 Händler in Deutschland, Österreich und den Niederlanden.

## Umfang
- Shop auf einer Headless-Commerce-Plattform, ersetzt die bisherige Magento-Installation
- Händlersuche mit Karte, Filtern (Lastenrad, Stadtrad, Service) und Probefahrt-Buchung
- Import der Händlerdaten aus der bestehenden Händlerliste (CSV)
- Drei Sprachen: Deutsch, Englisch, Niederländisch

## Zeitplan
14 Wochen ab Kick-off: Analyse (2), Gestaltung (4), Umsetzung (6), Livegang und Übergabe (2).

## Preis
48.000 EUR pauschal, dazu 900 EUR pro Monat für Hosting und Wartung.

## Team
Projektleitung: Mira Petersen · Design: Lena Hoffmann · Entwicklung: Jonas Becker, Tarek Aydin
`,
  },
  {
    name: 'Kreativbriefing: Markenauffrischung Elbtal Coffee',
    author: 'lena',
    content: `# Kreativbriefing: Markenauffrischung Elbtal Coffee

**Kunde:** Elbtal Coffee Roasters (Anna Schulz)

## Hintergrund
Spezialitätenrösterei mit zwei Cafés in Hamburg und einem Onlineshop. Die aktuelle Marke stammt von 2016.

## Was Anna sich wünscht
- Weniger rustikal, trotzdem warm
- Verpackung, die auf 250-g- und 1-kg-Beuteln funktioniert
- Ein Abo-Angebot im Shop

## Richtung aus der Moodboard-Runde
Hafenblau mit Kraftpapier, handgezeichnete Details sparsam eingesetzt.

## Lieferumfang
Logo (zwei Entwürfe), Farben und Schrift, Verpackung für drei Herkünfte, Markenhandbuch als PDF, Anpassung des Shops.
`,
  },
  {
    name: 'Protokoll: Studiorunde (dieser Montag)',
    author: 'mira',
    content: `# Studiorunde

Anwesend: alle

## Projekte
- **Acme-Relaunch:** Startseiten-Entwurf 2 verschickt; Spezifikation für den Depot-Feed steht an; Karriere-Vorlagen in Arbeit.
- **Elbtal:** Logopräsentation diese Woche.
- **Nordlicht:** Storybook-Vorführung am Donnerstag.
- **Hafenstimmen:** Eröffnung nächste Woche; Lasttest am Donnerstag.

## Akquise
- Kranich Bikes: Angebot raus, der Vorstand tagt nächste Woche.
- Fjord Health: Kennenlerngespräch noch zu buchen.

## Aufgaben
- Jonas: Spezifikation Depot-Feed an Emre
- Sophie: finale Objekttexte an die Kuratorin
- Mira: Termin fürs Fotoshooting mit Acme
`,
  },
  {
    name: 'Protokoll: Komponenten-Review Nordlicht',
    author: 'jonas',
    content: `# Komponenten-Review Nordlicht

Mit: Birte Jansen, Henrik Claassen (Nordlicht), Jonas, Lena, Tarek

- Die ersten 12 Komponenten in Storybook durchgesehen.
- Birte wünscht sich ein Kontrastthema für das Kundenportal.
- Henrik fragte, wie die Tokens veröffentlicht werden: als versioniertes npm-Paket.
- Als Nächstes: Storybook-Vorführung von Buttons, Formularen und Karten; danach Tabellen.
`,
  },
  {
    name: 'Briefing: Microsite zur Ausstellung Hafenstimmen',
    author: 'sophie',
    content: `# Briefing: Microsite Hafenstimmen

**Kunde:** Stiftung Speicherstadt-Museum (Dr. Katrin Friedrich)

- 18 Ausstellungsobjekte, jeweils mit Foto, Kurztext, Audio und Transkript
- Funktioniert auf dem Handy in der Ausstellung (QR-Codes an den Objektschildern)
- Deutsch und Englisch
- Livegang: am Abend vor der Eröffnung

## Offene Punkte
- 4 Audiodateien kommen noch vom Museum
- Schlusskorrektur der Objekttexte
`,
  },
  {
    name: 'Einarbeitung: So arbeiten wir bei Northwind',
    author: 'owner',
    content: `# So arbeiten wir bei Northwind

- Jedes Kundenprojekt hat eine Projektleitung und liegt in Memory als Projekt.
- Aufgaben für andere werden ihnen zugewiesen, mit Fälligkeitstag.
- Kundengespräche werden am Kontakt festgehalten, damit alle sehen, wo es steht.
- Studiorunde: montags 9:30. Design-Kritik: freitags 11:00.
- Stundenzettel bis Freitagmittag.
`,
  },
]

export const brand: BrandVoice = {
  locale: 'de',
  mission:
    'Northwind Studio gestaltet und baut Websites und Marken für Firmen in Norddeutschland.',
  audience: 'Marketingverantwortliche und Gründerinnen und Gründer kleiner und mittlerer Firmen.',
  register: 'Schlicht, freundlich, direkt. Kurze Sätze. Wir duzen.',
  toneAttributes: [
    'klar, aber nie knapp angebunden',
    'herzlich ohne Smalltalk',
    'selbstbewusst, nicht großspurig',
    'praktisch statt clever',
  ],
  lexicon: [
    { term: 'Synergie', kind: 'banned', replacement: 'Zusammenarbeit' },
    { term: 'innovativ', kind: 'banned', replacement: 'modern' },
    { term: 'Studio', kind: 'allowed' },
  ],
  examples: [
    {
      contentType: 'email',
      situation: 'Antwort auf eine neue Anfrage',
      body: 'Danke für deine Nachricht. Wir haben Zeit für ein 30-minütiges Gespräch am Dienstag oder Donnerstag; welcher Tag passt dir?',
      label: 'good',
      rationale: 'Kurz, freundlich und endet mit genau einem klaren nächsten Schritt.',
    },
    {
      contentType: 'email',
      situation: 'Antwort auf eine neue Anfrage',
      body: 'Wir freuen uns riesig, mit unseren innovativen Synergien deinen Onlineauftritt zu revolutionieren!',
      label: 'bad',
      rationale: 'Schlagwörter und Übertreibung, statt zu sagen, was als Nächstes passiert.',
    },
  ],
  glossary: [
    {
      term: 'Relaunch',
      definition: 'Der komplette Neubau einer Kunden-Website: Inhalte, Gestaltung und Code.',
    },
    {
      term: 'Designsystem',
      definition: 'Eine gemeinsame Bibliothek aus Komponenten und Design-Tokens, mit der die Teams eines Kunden bauen.',
    },
  ],
}

export const pages: WebsitePage[] = [
  {
    slug: 'about',
    title: 'Über Northwind Studio',
    body: `# Über Northwind Studio

Wir sind ein Design- und Webstudio mit sechs Leuten in Hamburg. Seit 2019 bauen wir Websites, Shops und Marken für Firmen in Norddeutschland: Logistik, Kaffee, Hotels, Energie und Kultur.
`,
  },
  {
    slug: 'services',
    title: 'Leistungen',
    body: `# Was wir machen

- **Websites und Relaunches:** Inhalte, Gestaltung, Umsetzung und Hosting in Deutschland
- **Marken:** Logo, Farben, Schrift, Verpackung und Markenhandbuch
- **Designsysteme:** Komponenten und Tokens, mit denen dein eigenes Team bauen kann
- **Shops:** Headless Commerce mit Abos
`,
  },
  {
    slug: 'contact',
    title: 'Kontakt',
    body: `# Sag hallo

Northwind Studio · Hamburg

Schreib an hello@northwind-studio.example, wir antworten innerhalb eines Tages.
`,
  },
]
