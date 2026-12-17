import type { MemoryNote } from '../../types'

/**
 * Geteilte Memory-Notizen, aus denen das Firmengehirn antwortet ("Wie steht es um
 * Acme?"). Beobachtung, kein Urteil: was passiert ist, wer was wann getan hat.
 * (German version of ../memories.ts: same entries, same order.)
 */
export const memories: MemoryNote[] = [
  // Acme Logistics
  {
    company: 'acme',
    author: 'mira',
    title: 'Acme Logistics: Stand des Relaunchs',
    body: 'Startseiten-Entwurf 2 ging vor zwei Tagen an Daniela Kraus; sie will bis Donnerstag Feedback schicken. Die Sitemap ist freigegeben (22 Seiten). Die Staging-Umgebung läuft auf deutschem Hosting. Der Livegang ist für Ende nächsten Monats geplant.',
  },
  {
    company: 'acme',
    author: 'jonas',
    title: 'Acme Depot-Feed',
    body: 'Emre Yilmaz (IT bei Acme) hat statt des nächtlichen CSV-Exports einen JSON-Endpunkt für die 14 Depots angefragt. Jonas schreibt die API-Spezifikation; sie ist morgen fällig.',
  },
  {
    company: 'acme',
    author: 'sophie',
    title: 'Acme Karrierebereich',
    body: 'Nadia Petrov (Personal) hat vier Mitarbeitergeschichten zugesagt. Zwei Interviews sind für Mittwoch in der Acme-Zentrale gebucht. Tarek hat die Vorlagen für Stellenliste und Stellendetail auf Staging.',
  },
  {
    company: 'acme',
    author: 'owner',
    title: 'Acme Vertrag und Budget',
    body: 'Holger Brandt hat den Relaunch-Vertrag vor einem Monat unterschrieben. Umfang: 22 Seiten, Karrierebereich, Depotsuche. Die Abnahme vor dem Livegang mit ihm steht für übernächste Woche im Kalender.',
  },
  {
    company: 'acme',
    author: 'mira',
    title: 'Acme Fotoshooting',
    body: 'Nadia hat das Depot in Billbrook für das Mitarbeiter-Fotoshooting vorgeschlagen. Mira klärt die Termine mit dem Fotografen.',
  },
  // Elbtal Coffee
  {
    company: 'elbtal',
    author: 'lena',
    title: 'Elbtal Coffee: Stand der Markenauffrischung',
    body: 'Anna Schulz hat sich in der Moodboard-Runde für die Richtung Hafenblau und Kraftpapier entschieden. Die Logoentwürfe A (Wortmarke mit Kran) und B (runder Stempel) werden diese Woche präsentiert. Das Markenhandbuch ist in zehn Tagen fällig.',
  },
  {
    company: 'elbtal',
    author: 'tarek',
    title: 'Elbtal Abo-Checkout',
    body: 'Paul Meier möchte wöchentliche und monatliche Kaffee-Abos, die Kundinnen und Kunden pausieren können. Tarek baut den Checkout-Prototyp. Die Produktfotos von Paul sind noch nicht da.',
  },
  {
    company: 'elbtal',
    author: 'sophie',
    title: 'Elbtal Über-uns-Seite',
    body: 'Der Text der Über-uns-Seite ist aus dem 40-minütigen Interview mit Carla Ruiz (Röstmeisterin) entstanden und fertig.',
  },
  // Hafenblick Hotels
  {
    company: 'hafenblick',
    author: 'mira',
    title: 'Hafenblick Hotels: Landingpage für Winterangebote',
    body: 'Marie Lorenz hat eine Landingpage für die Winterangebote angefragt, live bis Mitte Dezember. Northwind schuldet ihr noch ein Angebot. Die Buchungsquote lag im letzten Quartal bei 3,1 %.',
  },
  {
    company: 'hafenblick',
    author: 'jonas',
    title: 'Hafenblick Buchungswidget',
    body: 'Felix Voss hat neue Ratencodes geschickt; das Buchungswidget wurde am selben Tag angepasst.',
  },
  {
    company: 'hafenblick',
    author: 'sophie',
    title: 'Hafenblick Inhaltspflege',
    body: 'Ines Engel schickt jeden Monat die Texte zu den Veranstaltungen. Die Veranstaltungen für November sind veröffentlicht.',
  },
  // Kranich Bikes
  {
    company: 'kranich',
    author: 'owner',
    title: 'Kranich Bikes: Stand des Angebots',
    body: 'Angebot vor einer Woche verschickt: 48.000 EUR, 14 Wochen, Shop und Händlersuche für 420 Händler. Tobias Wolf sagte, ihr Vorstand entscheidet in der Sitzung nächste Woche. Das Nachfassgespräch steht im Kalender.',
  },
  {
    company: 'kranich',
    author: 'mira',
    title: 'Kranich Bikes Anforderungen',
    body: 'Im Workshop in Bremen kamen 31 Anforderungen zusammen. Der Shop läuft heute auf einer alten Magento-Installation. Julia Hahn würde das Projekt auf Kundenseite leiten.',
  },
  {
    company: 'kranich',
    author: 'tarek',
    title: 'Kranich Händlerdaten',
    body: 'Lukas Sommer pflegt die Händlerliste: 420 Händler in Deutschland, Österreich und den Niederlanden, als CSV geführt.',
  },
  // Nordlicht Energy
  {
    company: 'nordlicht',
    author: 'jonas',
    title: 'Nordlicht Energy: Stand des Designsystems',
    body: 'Tokens für zwei Themes sowie die Komponenten Button, Formular und Karte sind fertig. Die Storybook-Vorführung mit Birte Jansen ist am Donnerstag. Als Nächstes kommen Tabellen und Datenraster. Die Projektfrist ist in etwa einem Monat.',
  },
  {
    company: 'nordlicht',
    author: 'lena',
    title: 'Nordlicht Kontrastthema',
    body: 'Birte Jansen hat beim letzten Review ein Kontrastthema für das Kundenportal angefragt. Der erste Entwurf hat Kontrastverhältnisse über 7:1. Jonas hat es als drittes Token-Theme ergänzt.',
  },
  {
    company: 'nordlicht',
    author: 'lena',
    title: 'Nordlicht Iconset',
    body: '64 Icons gingen vor vier Tagen zur Freigabe an Svenja Ehlers. Noch keine Antwort.',
  },
  {
    company: 'nordlicht',
    author: 'tarek',
    title: 'Nordlicht Token-Paket',
    body: 'Henrik Claassen hat gefragt, wie die Tokens veröffentlicht werden. Antwort: als versioniertes npm-Paket; Jonas veröffentlicht es nächste Woche.',
  },
  // Speicherstadt Museum
  {
    company: 'speicherstadt',
    author: 'sophie',
    title: 'Microsite Hafenstimmen: Stand',
    body: 'Die Ausstellung eröffnet nächste Woche; der Livegang ist am Abend davor. Dr. Katrin Friedrich hat Korrekturen zu 6 von 18 Objekttexten zurückgeschickt; die Schlusskorrektur ist morgen. 4 der 18 Audiodateien kommen noch vom Museum.',
  },
  {
    company: 'speicherstadt',
    author: 'jonas',
    title: 'Hafenstimmen Lasttest',
    body: 'Der Lasttest ist am Donnerstag. Die Pressemitteilung geht am Eröffnungstag raus und verlinkt die Microsite.',
  },
  {
    company: 'speicherstadt',
    author: 'tarek',
    title: 'Hafenstimmen Performance',
    body: 'Lighthouse auf Staging: 98 Performance, 100 Barrierefreiheit. Der Audioplayer mit Transkripten funktioniert auf dem Handy.',
  },
  {
    company: 'speicherstadt',
    author: 'mira',
    title: 'Hafenstimmen Kommunikation zum Start',
    body: 'Ole Kaiser hat bestätigt, dass die Pressemitteilung die Microsite verlinkt. Mira führt die Checkliste für den Start.',
  },
  {
    company: 'speicherstadt',
    author: 'sophie',
    title: 'Schulversion fürs Museum',
    body: 'Greta Neumann hat eine Version der Microsite für Schulklassen im Frühjahr erwähnt. Noch kein Briefing.',
  },
  // Fjord Health
  {
    company: 'fjord',
    author: 'owner',
    title: 'Fjord Health: neuer Kontakt',
    body: 'Dr. Nils Berg beim Hamburg Startup Breakfast kennengelernt. Fjord Health betreibt fünf Physiotherapiepraxen und nutzt drei verschiedene Buchungstools. Das Kennenlerngespräch mit Mira ist für nächsten Dienstag gebucht.',
  },
  {
    company: 'fjord',
    author: 'mira',
    title: 'Fjord Health Ansprechpersonen',
    body: 'Selin Arslan ist Praxismanagerin und Ansprechpartnerin im Alltag. Mats Lange betreut ihre sozialen Medien als Freiberufler.',
  },
  // Brückner & Partner
  {
    company: 'brueckner',
    author: 'owner',
    title: 'Brückner & Partner Wartungsvertrag',
    body: 'Kleiner Wartungsvertrag seit 2023. Letzten Monat kamen zwei neue Associates auf die Teamseite. Dr. Jan Roth hat eine Buchungsseite für Seminare im nächsten Jahr erwähnt.',
  },
  {
    company: 'brueckner',
    author: 'tarek',
    title: 'Brückner Datenschutzseite',
    body: 'Kai Scholz hat eine aktualisierte Datenschutzerklärung angefragt; sie war zwei Tage später veröffentlicht.',
  },
  // Studio
  {
    author: 'owner',
    title: 'Rhythmus im Studio',
    body: 'Studiorunde montags 9:30, Design-Kritik freitags 11:00. Stundenzettel sind bis Freitagmittag fällig.',
  },
  {
    author: 'mira',
    title: 'Wer welches Projekt leitet',
    body: 'Acme-Relaunch: Mira. Markenauffrischung Elbtal: Lena. Designsystem Nordlicht: Jonas. Microsite Hafenstimmen: Sophie.',
  },
  {
    author: 'jonas',
    title: 'Hosting',
    body: 'Kundenseiten laufen auf deutschem Hosting. Staging-Umgebungen gibt es für Acme, Elbtal und Hafenstimmen.',
  },
  {
    author: 'lena',
    title: 'Designdateien',
    body: 'Figma-Dateien liegen in einem Team-Workspace pro Kunde. Exporte für Kunden kommen in den Kundenordner in Drive.',
  },
]
