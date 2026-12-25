import { siteKind, type SiteBase } from './site-html'

/** What a builder template really does, for the template pages. If the site maker can't draw it, it doesn't go here. */
const SHARED = [
  { title: 'Phones first', description: 'Reads well on a small screen, with your number one tap away.' },
  { title: 'Contact form', description: 'Messages are saved to your dashboard. Your phone number and email are on the page too.' },
  { title: 'Fast, and easy for Google to read', description: 'A plain, quick page with your name, place and services written into it.' },
]
const BY_BASE: Record<SiteBase, { title: string; description: string }[]> = {
  standard: [{ title: 'Services with prices', description: 'Say what you do, what it costs and how long it takes.' }, { title: 'Opening hours and reviews', description: 'Add them if you have them. Anything you leave out does not show.' }, { title: 'Your photos', description: 'Add up to 20. The first one becomes the main picture.' }],
  trades: [{ title: 'Emergency call-out bar', description: 'Switch it on and your number sits at the very top of the page.' }, { title: 'Accreditations and coverage', description: 'List your badges and the places you work.' }, { title: 'Services with prices', description: 'Say what you do, what it costs and how long it takes.' }],
  salon: [{ title: 'Price list', description: 'Every treatment or session with its price and length, easy to scan.' }, { title: 'Booking button', description: 'Links straight to the booking page you already use.' }, { title: 'Your team', description: 'Names and what each person does.' }],
  restaurant: [{ title: 'Your menu on the page', description: 'Sections, dishes and prices as real text. No PDF to pinch and zoom.' }, { title: 'Opening hours', description: 'Clear for every day of the week.' }, { title: 'Table requests', description: 'A form and a number to call.' }],
  portfolio: [{ title: 'Your work first', description: 'Projects with a short story each, then a photo gallery.' }, { title: 'Packages and prices', description: 'So people know if you are right for them before they write.' }, { title: 'Quiet design', description: 'Plain edges and plenty of space, so the pictures do the talking.' }],
  consultant: [{ title: 'What you help with', description: 'A clear list of your specialisms.' }, { title: 'How it works', description: 'Your steps, from first call to finished job.' }, { title: 'Services with prices', description: 'Say what you do, what it costs and how long it takes.' }],
}

export function templateFacts(type: string, multi: boolean) {
  const base = siteKind(type).base
  return [
    ...BY_BASE[base],
    ...(multi ? [{ title: 'A page for each part', description: 'Each part you fill in, such as services, prices or your team, gets its own page.' }] : []),
    ...SHARED,
  ].slice(0, 6)
}
