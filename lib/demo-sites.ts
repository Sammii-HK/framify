/**
 * Example content for each template: the gallery shows it, and the builder fills gaps with it until people type their own.
 * Every business is made up. Phone numbers are from the ranges Ofcom keeps for fiction, and emails use example.com.
 */
import type { SiteContent } from './site-html'

const service = (title: string, description: string, price = '', duration = '') => ({ title, description, price, duration })
const item = (name: string, price: string, description = '') => ({ name, price, description })
const treat = (name: string, price: string, duration = '') => ({ name, price, duration })
const quote = (q: string, name: string, role = '') => ({ quote: q, name, role })
const step = (title: string, description: string) => ({ title, description })
const week = (weekday: string, sat: string, sun: string) => [
  { day: 'Monday to Friday', hours: weekday }, { day: 'Saturday', hours: sat }, { day: 'Sunday', hours: sun },
]

type Demo = Partial<SiteContent> & Pick<SiteContent, 'businessName' | 'tagline' | 'description' | 'palette'> & { phone: string; place: string }

const DEMOS: Record<string, Demo> = {
  standard: {
    businessName: 'Maple & Co', tagline: 'Local help, done properly', palette: 'steel-blue', phone: '01632 960 101', place: 'Harrogate, North Yorkshire',
    description: 'A small team looking after homes and offices across the town. One number to call, clear prices and no surprises.',
    services: [service('Home visits', 'We come to you, look at the job and give you a price in writing.', 'Free', '30 minutes'), service('Regular care', 'A set day each month so small problems never grow.', '£45 a month'), service('One-off jobs', 'Something needs doing this week? Tell us and we will fit you in.', 'From £60')],
    testimonials: [quote('Turned up when they said and left the place spotless.', 'Helen R.'), quote('Clear price, no fuss, and they rang to check afterwards.', 'Omar S.')],
  },
  trades: {
    businessName: 'Hartley Plumbing', tagline: 'Reliable plumbing in Bristol', palette: 'steel-blue', phone: '0117 496 0142', place: 'Bristol, BS5',
    description: 'A family plumbing firm looking after homes across Bristol. Leaks, boilers and bathrooms, with a fixed price before we start.',
    emergencyAvailable: true, accreditations: ['Gas safety registered', 'Fully insured', '12-month guarantee'], coverageArea: 'Bristol, Bath, Keynsham, Portishead and the villages between.',
    services: [service('Emergency repairs', 'Burst pipes, leaks and blockages. We aim to be with you the same day.', 'From £75', '1 to 2 hours'), service('Boiler service', 'A yearly check with a written report, so your heating is ready for winter.', '£89', '1 hour'), service('Bathroom fitting', 'Plumbing, tiling and finishing by one team.', 'From £2,500', '5 to 7 days')],
    testimonials: [quote('Called at seven with a burst pipe and they were here by eight.', 'Sarah M.', 'Clifton'), quote('They finished our bathroom on the day they promised.', 'James T.', 'Redland')],
  },
  'hair-beauty': {
    businessName: 'Rose & Thorn', tagline: 'Hair that still looks good in six weeks', palette: 'crystal-rose', phone: '0161 496 0123', place: '14 Example Street, Manchester',
    description: 'A small salon for colour, cuts and curls. We take our time, talk it through first and only use cruelty-free products.',
    treatments: [treat('Cut and finish', '£48', '45 minutes'), treat('Full head colour', 'From £85', '2 hours'), treat('Balayage', 'From £140', '3 hours'), treat('Curl cut', '£62', '1 hour'), treat('Fringe trim', '£10', '10 minutes')],
    teamMembers: [{ name: 'Rosa', role: 'Owner, colour specialist' }, { name: 'Imani', role: 'Curls and natural hair' }, { name: 'Beth', role: 'Cuts and styling' }],
    testimonials: [quote('The first person to understand my curls.', 'Naomi'), quote('My colour has never lasted this long.', 'Claire')],
  },
  'food-drink': {
    businessName: 'The Oak Kitchen', tagline: 'Wood-fired food and good company', palette: 'terracotta', phone: '0113 496 0188', place: '3 Example Yard, Leeds', cuisineType: 'Seasonal British',
    description: 'A neighbourhood restaurant with an open fire and a short menu that changes with what is growing nearby.',
    menuCategories: [{ name: 'To start', items: [item('Charred leeks', '£8', 'Romesco, toasted hazelnuts'), item('Smoked trout', '£9.50', 'Pickled cucumber, rye')] }, { name: 'From the fire', items: [item('Half chicken', '£19', 'Lemon, thyme, roast potatoes'), item('Whole squash', '£16', 'Brown butter, sage, goat’s curd'), item('Hake', '£22', 'Mussels, cider sauce')] }, { name: 'To finish', items: [item('Baked cheesecake', '£8', 'Poached rhubarb'), item('Three cheeses', '£11', 'Oatcakes, quince')] }],
    openingHours: [{ day: 'Monday and Tuesday', hours: 'Closed' }, { day: 'Wednesday to Friday', hours: '5pm to 11pm' }, { day: 'Saturday', hours: '12pm to 11pm' }, { day: 'Sunday', hours: '12pm to 6pm' }],
  },
  portfolio: {
    businessName: 'Lena Marsh', tagline: 'Portraits in natural light', palette: 'slate-grey', phone: '020 7946 0133', place: 'London and the South East',
    description: 'I photograph people as they are: at home, at work and with the ones they love. No studio, no stiff poses.',
    projects: [{ title: 'The Bakers', description: 'A week of early mornings with a family bakery, for their tenth birthday.' }, { title: 'Northbound', description: 'Portraits of long-distance runners, taken at the last mile.' }, { title: 'Anna and Joe', description: 'A small wedding by the sea in October.' }],
    services: [service('Portrait session', 'Ninety minutes, one place, twenty finished photographs.', '£280'), service('Weddings', 'A full day, from getting ready to the first dances.', 'From £1,600')],
  },
  professional: {
    businessName: 'Priya Nair Consulting', tagline: 'Clear plans for growing firms', palette: 'navy-gold', phone: '0121 496 0155', place: 'Birmingham, and online',
    description: 'I help owners of small firms work out what to do next, in what order, and what to stop doing.',
    specialisms: ['Pricing', 'Hiring your first team', 'Cash flow', 'Planning the year'],
    processSteps: [step('A short call', 'Tell me what is keeping you up at night. Free, and no pressure.'), step('A written plan', 'Three things to do in the next 90 days, and why.'), step('Monthly check-ins', 'We look at the numbers together and adjust.')],
    services: [service('90-day plan', 'Two sessions and a plan you can use the same week.', '£650'), service('Monthly support', 'One meeting a month and answers in between.', '£320 a month')],
    testimonials: [quote('We dropped two services and made more money.', 'Daniel K.', 'Owner, print shop')],
  },
  'health-fitness': {
    businessName: 'Tidewater Yoga', tagline: 'Slow classes for stiff people', palette: 'fresh-mint', phone: '01632 960 177', place: 'The Old Net Loft, Whitby',
    description: 'Small yoga and strength classes for people who have never been bendy. Eight mats, plenty of time and no mirrors.',
    treatments: [treat('Beginners yoga', '£9', 'Tuesday, 6pm'), treat('Strong backs', '£10', 'Thursday, 7pm'), treat('Saturday stretch', '£9', 'Saturday, 9am'), treat('One-to-one', '£40', '1 hour')],
    teamMembers: [{ name: 'Mags', role: 'Yoga teacher' }, { name: 'Tom', role: 'Strength coach' }],
  },
  events: {
    businessName: 'Golden Hour DJs', tagline: 'Full dance floors, no cheese unless you ask', palette: 'vivid-indigo', phone: '0151 496 0121', place: 'Liverpool and the North West',
    description: 'Music, lights and someone who reads the room. Weddings, birthdays and work parties across the North West.',
    services: [service('Evening set', 'Five hours of music, sound and lights.', '£420'), service('All day', 'Ceremony, dinner and dancing with one team.', '£690'), service('Add a saxophone', 'Live over the first two hours of the evening.', '£250')],
    projects: [{ title: 'A barn wedding for 140', description: 'Motown until ten, garage until one.' }, { title: 'A 60th by the river', description: 'Every song from 1978, by request.' }],
  },
  'pet-services': {
    businessName: 'Muddy Paws', tagline: 'Dog walks in small, happy groups', palette: 'earthy-sage', phone: '0117 496 0166', place: 'South Bristol',
    description: 'Group and solo walks with a photo every time. Never more than four dogs, and always someone who knows their names.',
    accreditations: ['Insured', 'Canine first aid'], coverageArea: 'Bedminster, Southville, Knowle and Totterdown.',
    services: [service('Group walk', 'An hour in the woods with up to three friends.', '£14', '1 hour'), service('Solo walk', 'For dogs who like their own space.', '£20', '1 hour'), service('Home visit', 'Food, a garden break and a fuss while you are out.', '£11', '30 minutes')],
    testimonials: [quote('He sleeps all afternoon and wags at the van.', 'Jo, with Biscuit')],
  },
  automotive: {
    businessName: 'Station Road Garage', tagline: 'Honest repairs, explained first', palette: 'electric-coral', phone: '0114 496 0119', place: 'Station Road, Sheffield',
    description: 'MOT, servicing and repairs for most makes. We show you what is worn before we change it.',
    accreditations: ['12-month parts guarantee', 'Courtesy car available'],
    services: [service('MOT', 'While you wait, with a plain English list of anything to watch.', '£45', '1 hour'), service('Full service', 'Oil, filters, brakes and a road test.', 'From £165', 'Half a day'), service('Brakes', 'Pads and discs fitted the same day.', 'From £120')],
    openingHours: week('8am to 5.30pm', '8am to 12pm', 'Closed'),
  },
  education: {
    businessName: 'Bright Sums', tagline: 'Maths lessons that make sense', palette: 'steel-blue', phone: '01632 960 144', place: 'Durham, and online',
    description: 'One-to-one maths for ages 9 to 16. We start from what your child already knows and build from there.',
    specialisms: ['Key Stage 2', 'GCSE maths', 'Exam nerves', 'Catching up'],
    services: [service('One lesson', 'In person or online, with notes to keep.', '£32', '1 hour'), service('Ten lessons', 'One a week through the term.', '£290')],
    processSteps: [step('Free first chat', 'Tell me where they are stuck.'), step('A trial lesson', 'See if we get on.'), step('A weekly slot', 'The same time each week, and a note home.')],
  },
  property: {
    businessName: 'Kestrel Homes', tagline: 'Selling homes in York since 2009', palette: 'navy-gold', phone: '01904 960 132', place: 'York, YO1',
    description: 'An independent agent with two people, one office and a phone that gets answered.',
    services: [service('Sell your home', 'Photographs, floor plan and viewings done by us.', '1% + VAT'), service('Let your home', 'Finding tenants, checks and paperwork.', 'From £450'), service('Free valuation', 'A visit and a realistic price in writing.', 'Free')],
    testimonials: [quote('Sold in three weeks at the price they said.', 'Mr and Mrs P.', 'Acomb')],
  },
  medical: {
    businessName: 'Lark Lane Physio', tagline: 'Find out what hurts, and why', palette: 'fresh-mint', phone: '0151 496 0147', place: 'Lark Lane, Liverpool',
    description: 'Physiotherapy for backs, knees and everything between. Longer first appointments, and a plan you can do at home.',
    treatments: [treat('First appointment', '£58', '1 hour'), treat('Follow-up', '£42', '30 minutes'), treat('Sports massage', '£45', '45 minutes')],
    teamMembers: [{ name: 'Ffion', role: 'Physiotherapist' }, { name: 'Sam', role: 'Sports therapist' }], openingHours: week('8am to 7pm', '9am to 1pm', 'Closed'),
  },
  'creative-agency': {
    businessName: 'Studio Fathom', tagline: 'Brands for people who make things', palette: 'electric-coral', phone: '0131 496 0159', place: 'Leith, Edinburgh',
    description: 'Four designers working with makers, growers and small manufacturers. We do the name, the look and the box it comes in.',
    projects: [{ title: 'Saltmarsh Gin', description: 'Name, bottle and label for a two-person distillery.' }, { title: 'Hollin Bikes', description: 'A new look for a frame builder’s first shop.' }, { title: 'Fen Pottery', description: 'Packaging that survives the post.' }],
    services: [service('Brand from scratch', 'Name, logo, colours and a guide you will actually use.', 'From £3,200'), service('Packaging', 'From first sketch to print.', 'From £1,400')],
  },
  shop: {
    businessName: 'Pebble & Post', tagline: 'Small gifts, wrapped by hand', palette: 'warm-amber', phone: '01632 960 119', place: '8 Example Row, Whitstable',
    description: 'Ceramics, candles and cards from makers within fifty miles. Come and see, or ring and we will post it.',
    services: [service('Ceramics', 'Mugs, bowls and vases thrown by local potters.', 'From £18'), service('Candles', 'Poured in the back room every Tuesday.', 'From £12'), service('Gift boxes', 'Tell us who it is for and what you want to spend.', 'From £25')],
    openingHours: week('10am to 5pm', '9.30am to 5.30pm', '11am to 4pm'),
  },
  'business-pro': {
    businessName: 'Alder & Finch Accountants', tagline: 'Accounts without the jargon', palette: 'navy-gold', phone: '0113 496 0161', place: 'Leeds, LS1',
    description: 'We look after the books for 200 small firms across Yorkshire: tax, payroll and a real person on the phone.',
    accreditations: ['Chartered accountants', 'Fixed monthly fees'], specialisms: ['Sole traders', 'Limited companies', 'Landlords', 'Charities'],
    services: [service('Year-end accounts', 'Prepared, explained and filed on time.', 'From £35 a month'), service('Payroll', 'Payslips and pension for up to 30 people.', 'From £25 a month'), service('Bookkeeping', 'Send us photos of receipts and we do the rest.', 'From £60 a month')],
    processSteps: [step('Tell us about the business', 'Fifteen minutes on the phone.'), step('A fixed price', 'In writing, the same day.'), step('We do the switch', 'We talk to your old accountant so you do not have to.')],
    teamMembers: [{ name: 'Grace Alder', role: 'Partner' }, { name: 'Tomas Finch', role: 'Partner' }, { name: 'Asha', role: 'Payroll' }],
    testimonials: [quote('I finally understand my own accounts.', 'Rachel', 'Florist'), quote('They found £1,900 I had overpaid.', 'Dev', 'Electrician')],
  },
  startup: {
    businessName: 'Shelfwise', tagline: 'Know what is running out before it does', palette: 'vivid-indigo', phone: '', place: 'Cambridge',
    description: 'Stock counting for small shops. Scan a shelf with your phone and get tomorrow’s order in a minute.',
    services: [service('Count by photo', 'Point your phone at a shelf and see what is left.', '', ''), service('Order lists', 'A ready list for each supplier, every evening.'), service('Low stock alerts', 'A message when your best sellers are nearly gone.')],
    processSteps: [step('Add your products', 'Import a spreadsheet or scan them in.'), step('Scan each evening', 'About four minutes for a small shop.'), step('Send the order', 'Check it, change it, done.')],
    teamMembers: [{ name: 'Mei', role: 'Founder' }, { name: 'Callum', role: 'Engineer' }],
  },
  'restaurant-full': {
    businessName: 'Lantern House', tagline: 'Sichuan cooking, made to share', palette: 'crystal-rose', phone: '020 7946 0171', place: '21 Example Lane, London', cuisineType: 'Sichuan',
    description: 'Big plates, bright chillies and a table for ten. Bring people, order too much and take the rest home.',
    menuCategories: [{ name: 'Small plates', items: [item('Smacked cucumber', '£6', 'Garlic, black vinegar'), item('Chilli oil wontons', '£9', 'Pork and prawn')] }, { name: 'To share', items: [item('Mapo tofu', '£14', 'Beef or mushroom'), item('Whole sea bass', '£28', 'Pickled mustard greens'), item('Dry-fried beans', '£11', 'Preserved vegetables')] }, { name: 'Drinks', items: [item('Jasmine tea', '£4', 'For the table'), item('Plum soda', '£5')] }],
    openingHours: [{ day: 'Monday', hours: 'Closed' }, { day: 'Tuesday to Thursday', hours: '5pm to 10pm' }, { day: 'Friday and Saturday', hours: '12pm to 11pm' }, { day: 'Sunday', hours: '12pm to 9pm' }],
    testimonials: [quote('The wontons. Just order the wontons.', 'Femi'), quote('We came for lunch and left at six.', 'Katie')],
    services: [service('Private room', 'Up to 24 people, with a set menu.', '£38 a head'), service('Takeaway', 'Ring ahead and collect from the side door.')],
  },
  'portfolio-full': {
    businessName: 'Ines Calder Interiors', tagline: 'Homes that feel like yours', palette: 'terracotta', phone: '0131 496 0114', place: 'Edinburgh and Fife',
    description: 'I design rooms for the way you live: where the light falls, where the coats go, and where you sit in the evening.',
    projects: [{ title: 'A tenement in Marchmont', description: 'A dark hall opened up, and a kitchen for six in a room meant for two.' }, { title: 'Farmhouse near Cupar', description: 'Stone, wool and one very long table.' }, { title: 'A first flat', description: 'Everything they needed on a careful budget.' }],
    services: [service('One room', 'Plan, samples and a shopping list you can follow yourself.', '£480'), service('Whole home', 'From first sketch to the last cushion.', 'From £4,500')],
    processSteps: [step('A visit', 'I look, measure and ask a lot of questions.'), step('Two ideas', 'Drawn up so you can see the difference.'), step('Making it happen', 'I manage the trades and the deliveries.')],
    testimonials: [quote('She saw the room we could not.', 'Morag and Ian', 'Marchmont')],
  },
  clinic: {
    businessName: 'Willow Dental', tagline: 'Gentle dentistry, explained as we go', palette: 'ethereal-light', phone: '01632 960 155', place: '2 Example Square, Cheltenham',
    description: 'A family dental practice for nervous patients and everyone else. New patients welcome.',
    treatments: [treat('New patient check-up', '£55', '40 minutes'), treat('Hygienist', '£62', '30 minutes'), treat('White filling', 'From £95'), treat('Emergency appointment', '£70', 'Same day')],
    teamMembers: [{ name: 'Dr Amara Osei', role: 'Principal dentist' }, { name: 'Dr Huw Pryce', role: 'Dentist' }, { name: 'Leanne', role: 'Hygienist' }],
    openingHours: week('8.30am to 6pm', '9am to 1pm', 'Closed'),
    services: [service('For nervous patients', 'Longer appointments and a signal to stop at any time.'), service('For children', 'First visits are free and mostly about the chair.')],
    testimonials: [quote('I had not been for nine years. They were kind about it.', 'Lucy')],
  },
  'property-full': {
    businessName: 'Harbour & Hill', tagline: 'Homes along the Cornish coast', palette: 'steel-blue', phone: '01632 960 188', place: 'Falmouth, Cornwall',
    description: 'Sales, lettings and honest advice from people who live here all year round.',
    specialisms: ['Coastal homes', 'First-time buyers', 'Holiday lets', 'Long lets'],
    services: [service('Selling', 'Drone photographs, accompanied viewings and weekly calls.', '1.25% + VAT'), service('Letting', 'Tenants found and checked, rent collected.', '10% a month'), service('Valuation', 'A visit, a price and no pressure.', 'Free')],
    processSteps: [step('We visit', 'And tell you what we would change first.'), step('We launch', 'Photographs, plan and listing in a week.'), step('We stay with it', 'One person from the first viewing to the keys.')],
    teamMembers: [{ name: 'Jenna', role: 'Sales' }, { name: 'Petroc', role: 'Lettings' }],
    testimonials: [quote('They told us the truth about the damp, and still sold it.', 'The Trevanions')],
  },
}
const SAME: Record<string, string> = { salon: 'hair-beauty', restaurant: 'food-drink', consultant: 'professional' }

/** Example content for a template, or null when there is none (the hand-built kits have their own demos). */
export function demoSite(type: string): SiteContent | null {
  const key = SAME[type] || type
  if (!Object.prototype.hasOwnProperty.call(DEMOS, key)) return null
  const { phone, place, ...d } = DEMOS[key]
  return {
    services: [], testimonials: [], social: { instagram: '', facebook: '', twitter: '' }, ...d, templateType: type,
    contact: { email: 'hello@example.com', phone, location: place },
  }
}

const filled = (v: unknown): boolean => (Array.isArray(v) ? v.some(filled) : v && typeof v === 'object' ? Object.values(v).some(filled) : typeof v === 'string' ? !!v.trim() : !!v)

/** What the builder shows while someone is still typing: their words where they have written some, the example's everywhere else. */
export function withExample(mine: SiteContent): { content: SiteContent; borrowed: boolean } {
  const demo = demoSite(mine.templateType || 'standard') || demoSite('standard')!
  let borrowed = false
  const out = { ...mine } as Record<string, unknown>
  for (const [k, v] of Object.entries(demo)) {
    if (k === 'palette' || k === 'theme' || k === 'templateType') continue
    if (k === 'contact') {
      const c = { ...demo.contact, ...Object.fromEntries(Object.entries(mine.contact || {}).filter(([, x]) => filled(x))) }
      if (JSON.stringify(c) !== JSON.stringify(mine.contact)) borrowed = true
      out.contact = c
    } else if (!filled(out[k]) && filled(v)) { out[k] = v; borrowed = true }
  }
  return { content: out as unknown as SiteContent, borrowed }
}
