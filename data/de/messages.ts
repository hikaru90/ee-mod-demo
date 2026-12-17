import type { Channel, DirectMessage, Message, Reaction, Reply } from '../../types'

/** Öffentliche Kanäle: für alle in der Firma offen, also kann jedes Teammitglied posten. */
export const channels: Channel[] = [
  { id: 'general', name: 'allgemein', topic: 'Neuigkeiten und Fragen fürs ganze Studio' },
  {
    id: 'acme',
    name: 'acme-relaunch',
    topic: 'Relaunch der Website von Acme Logistics',
  },
  {
    id: 'design',
    name: 'design-kritik',
    topic: 'Zwischenstände zeigen, Feedback holen',
  },
  {
    id: 'museum',
    name: 'hafenstimmen',
    topic: 'Microsite fürs Speicherstadt-Museum, Eröffnung steht bevor',
  },
]

/** In dieser Reihenfolge gepostet, jeweils von der Person, die sie geschrieben hat. */
export const messages: Message[] = [
  {
    channel: 'general',
    author: 'owner',
    key: 'kranich',
    body: 'Moin zusammen. Kranich Bikes hat unser Angebot, ihr Vorstand tagt nächste Woche. Daumen drücken.',
  },
  {
    channel: 'general',
    author: 'mira',
    body: 'Erinnerung: Studio-Meeting am Montag um 9:30, die Agenda lege ich in den Drive.',
  },
  {
    channel: 'general',
    author: 'jonas',
    body: 'Das WLAN-Passwort im Büro hat sich geändert, es steht auf dem Whiteboard in der Küche.',
  },
  {
    channel: 'general',
    author: 'sophie',
    body: 'Wer hat das lange HDMI-Kabel aus dem Besprechungsraum? Ich brauche es um 14 Uhr für einen Kundencall.',
  },
  { channel: 'general', author: 'tarek', body: 'Liegt in meiner Tasche, sorry. Ich bring’s gleich zurück.' },
  {
    channel: 'general',
    author: 'lena',
    body: 'Die Logo-Präsentation für Elbtal ist heute um 15:00, ich habe den großen Raum gebucht.',
  },
  {
    channel: 'general',
    author: 'owner',
    body: 'Habe beim Startup-Frühstück Dr. Berg von Fjord Health getroffen. Fünf Praxen, drei Buchungstools. Ich mache ein Kennenlerngespräch aus.',
  },
  { channel: 'general', author: 'mira', body: 'Bitte die Stundenzettel der letzten Woche bis Freitagmittag.' },
  {
    channel: 'general',
    author: 'jonas',
    body: 'Kurze Info: Ich bin Freitagnachmittag weg, ab Montag wieder da.',
  },
  {
    channel: 'general',
    author: 'sophie',
    key: 'cake',
    body: 'Kuchen in der Küche! Carla von Elbtal hat Kaffee und Kuchen fürs Team geschickt.',
  },

  {
    channel: 'acme',
    author: 'mira',
    key: 'acme-draft',
    body: 'Entwurf 2 der Startseite ist gestern an Daniela rausgegangen. Feedback hat sie bis Donnerstag versprochen.',
  },
  {
    channel: 'acme',
    author: 'lena',
    body: 'Die Depotsuche geht jetzt oben über die volle Breite, so wie sie es wollte.',
  },
  {
    channel: 'acme',
    author: 'jonas',
    body: 'Die Staging-Umgebung läuft auf dem deutschen Hosting. Emre hat den Zugang.',
  },
  {
    channel: 'acme',
    author: 'jonas',
    body: 'Emre möchte für die Depots JSON statt des nächtlichen CSV. Ich schreibe heute die Spezifikation.',
  },
  {
    channel: 'acme',
    author: 'tarek',
    body: 'Karriere-Vorlagen: Stellenliste ist fertig, als Nächstes die Stellendetailseite. Haben wir schon echte Stellenanzeigen?',
  },
  {
    channel: 'acme',
    author: 'sophie',
    body: 'Nadia schickt diese Woche vier Stellenanzeigen. Am Mittwoch interviewe ich zwei der Mitarbeitenden.',
  },
  {
    channel: 'acme',
    author: 'mira',
    body: 'Fotoshooting: Nadia hat das Depot in Billbrook vorgeschlagen. Ich prüfe Termine.',
  },
  {
    channel: 'acme',
    author: 'owner',
    body: 'Holger hat mich nach dem Go-live-Termin gefragt. Ich habe ihm gesagt, laut Plan Ende nächsten Monats.',
  },
  { channel: 'acme', author: 'tarek', body: 'Die Vorlage für die Stellendetailseite ist jetzt auf Staging.' },
  {
    channel: 'acme',
    author: 'mira',
    body: 'Die Abnahme vor dem Launch mit Holger steht für übernächste Woche im Kalender.',
  },

  {
    channel: 'design',
    author: 'lena',
    key: 'logo-routes',
    body: 'Elbtal-Logo, Variante A: Wortmarke mit Hafenkran. Variante B: runder Stempel auf Kraftpapier. Meinungen vor 15:00?',
  },
  {
    channel: 'design',
    author: 'sophie',
    body: 'B funktioniert in meinen Mock-ups besser auf den kleinen 250-g-Tüten.',
  },
  {
    channel: 'design',
    author: 'tarek',
    body: 'A ist als Favicon besser lesbar. Habe beide in 32 px getestet.',
  },
  {
    channel: 'design',
    author: 'lena',
    body: 'Guter Punkt, ich zeige in der Präsentation beide Größen.',
  },
  {
    channel: 'design',
    author: 'lena',
    body: 'Kontrastreiches Theme für Nordlicht, erster Wurf. Alle Kontrastverhältnisse liegen über 7:1.',
  },
  {
    channel: 'design',
    author: 'jonas',
    body: 'Die Tokens tragen das als drittes Theme, an den Komponenten muss nichts geändert werden.',
  },
  {
    channel: 'design',
    author: 'sophie',
    body: 'Im kontrastreichen Theme verschwindet der Fokusrahmen auf den gelben Buttons.',
  },
  { channel: 'design', author: 'lena', body: 'Behoben, danke. Die neue Version liegt in der Figma-Datei.' },
  {
    channel: 'design',
    author: 'owner',
    body: 'Das Key Visual fürs Museum hängt jetzt auf den Plakaten in der U-Bahn, hab’s heute Morgen gesehen.',
  },
  {
    channel: 'design',
    author: 'sophie',
    body: 'Das Icon-Set für Nordlicht ist zur Freigabe an Svenja raus, 64 Icons.',
  },

  {
    channel: 'museum',
    author: 'sophie',
    body: 'Dr. Friedrich hat Korrekturen zu 6 der 18 Objekttexte geschickt. Schlusskorrektur ist morgen.',
  },
  {
    channel: 'museum',
    author: 'tarek',
    body: 'Der Audioplayer mit Transkripten läuft auf dem Handy. 4 der 18 Audiodateien fehlen noch.',
  },
  {
    channel: 'museum',
    author: 'sophie',
    body: 'Die fehlenden Audiodateien kommen am Mittwoch vom Museum.',
  },
  {
    channel: 'museum',
    author: 'jonas',
    body: 'Den Lasttest mache ich am Donnerstag. Die Pressemitteilung geht am Eröffnungstag raus.',
  },
  {
    channel: 'museum',
    author: 'mira',
    body: 'Ole Kaiser hat bestätigt: Die Pressemitteilung verlinkt auf die Microsite.',
  },
  {
    channel: 'museum',
    author: 'lena',
    body: 'Die Vorschaubilder für Social Media zu allen 18 Objekten sind in den Drive exportiert.',
  },
  {
    channel: 'museum',
    author: 'tarek',
    key: 'lighthouse',
    body: 'Lighthouse auf Staging: 98 Performance, 100 Barrierefreiheit.',
  },
  {
    channel: 'museum',
    author: 'sophie',
    body: 'Eröffnung ist nächste Woche. Go-live am Abend davor, ich bin dann im Büro.',
  },
  {
    channel: 'museum',
    author: 'owner',
    body: 'Ich gehe mit dem Museumsvorstand zur Eröffnung. Kommt noch jemand mit?',
  },
  { channel: 'museum', author: 'mira', body: 'Sophie und ich. Ich bringe die Launch-Checkliste mit.' },
]

/** Antworten im Thread unter Nachrichten mit Schlüssel, nach dem Kanalverlauf gepostet. */
export const replies: Reply[] = [
  { to: 'kranich', author: 'mira', body: 'Julia Hahn hat mir gesagt, dass der Vorstand am Dienstag tagt.' },
  { to: 'kranich', author: 'owner', body: 'Danke. Ich rufe Tobias am Mittwochvormittag an.' },
  { to: 'logo-routes', author: 'owner', body: 'Mir gefällt B auf den Tüten und A am Bildschirm. Können wir beide zeigen?' },
  { to: 'logo-routes', author: 'lena', body: 'Ja. Folie 6 zeigt beide nebeneinander.' },
  { to: 'acme-draft', author: 'lena', body: 'Daniela hat den Link gestern zweimal geöffnet.' },
  { to: 'lighthouse', author: 'jonas', body: 'Gleiche Werte auf meinem Handy über 4G.' },
]

/** Reaktionen auf Nachrichten mit Schlüssel. */
export const reactions: Reaction[] = [
  { on: 'kranich', by: 'lena', emoji: '🤞' },
  { on: 'kranich', by: 'tarek', emoji: '🤞' },
  { on: 'cake', by: 'owner', emoji: '🎂' },
  { on: 'cake', by: 'jonas', emoji: '☕' },
  { on: 'cake', by: 'mira', emoji: '🙏' },
  { on: 'lighthouse', by: 'sophie', emoji: '🚀' },
  { on: 'lighthouse', by: 'owner', emoji: '👏' },
  { on: 'logo-routes', by: 'sophie', emoji: '👀' },
]

/** Direktnachrichten; Sophie (der Platz der Demo-Besucher) hat ein paar eigene. */
export const dms: DirectMessage[] = [
  {
    between: ['mira', 'sophie'],
    messages: [
      { author: 'mira', body: 'Kannst du mir die Fragen für die Acme-Interviews vor Mittwoch schicken?' },
      { author: 'sophie', body: 'Klar, die liegen im Drive unter Northwind Studio. Zehn Fragen, je 30 Minuten.' },
      { author: 'mira', body: 'Perfekt. Ich drucke sie für Nadia aus.' },
    ],
  },
  {
    between: ['lena', 'sophie'],
    messages: [
      { author: 'lena', body: 'Kannst du die Verpackungstexte für Elbtal auf Länge prüfen? Auf die 250-g-Tüte passen 180 Zeichen.' },
      { author: 'sophie', body: 'Erledigt. Zwei Texte waren zu lang, ich habe sie im Dokument gekürzt.' },
    ],
  },
  {
    between: ['owner', 'jonas'],
    messages: [
      { author: 'owner', body: 'Brauchen wir noch etwas von der Kranich-IT, bevor wir den Händlerimport schätzen können?' },
      { author: 'jonas', body: 'Die Händler-CSV und Zugang zu ihrem Magento-Admin. Beides hat Lukas Sommer.' },
    ],
  },
]
