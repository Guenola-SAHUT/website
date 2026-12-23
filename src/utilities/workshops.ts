import { emailLink } from './contact.ts';
import type { Language } from './language.ts';
import { parisDate } from './paris-date.ts';

interface Session {
  dates: [string, ...string[]];
  endDate?: string;
}

interface WorkshopText {
  name: string;
  agendaName?: string;
  duration: string;
  price: string;
  description: string;
  materials?: string[];
  // What the price covers, for a trip.
  included?: string;
}

interface Workshop extends Record<Language, WorkshopText> {
  identifier: string;
  inStudio?: boolean;
  sessions: Session[];
}

const today = parisDate();

export function courseInstances(sessions: Session[]) {
  // A single start/end range would advertise the days off in a split session.
  // ISO calendar dates parse at midnight UTC, independent of daylight saving.
  const instances = sessions
    .filter(({ dates }) => dates.every((day, i) =>
      i === 0 || Date.parse(day) - Date.parse(dates[i - 1]) === 86_400_000))
    .map(({ dates, endDate }) => ({
      '@type': 'CourseInstance',
      courseMode: 'onsite',
      startDate: dates[0],
      endDate: endDate ?? dates.at(-1)!,
    }));
  return instances.length > 0 ? instances : undefined;
}

// "Les 6, 8 et 9 juillet 2027", "Du 29 mars au 5 avril 2027" or "6, 8 and 9 July 2027",
// "29 March to 5 April 2027".
function sessionLabel({ dates, endDate }: Session, language: Language) {
  const locale = language === 'fr' ? 'fr-FR' : 'en-GB';
  const french = language === 'fr';
  const full = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', dateStyle: 'long' });
  const monthAndYear = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'long', year: 'numeric' });
  const list = new Intl.ListFormat(locale);
  const day = (date: string) => full.format(new Date(date));
  const [first, ...others] = dates;
  if (endDate) {
    // The year appears once when both dates have the same one.
    const short = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'long' });
    const start = first.slice(0, 4) === endDate.slice(0, 4) ? short.format(new Date(first)) : day(first);
    return french ? `Du ${start} au ${day(endDate)}` : `${start} to ${day(endDate)}`;
  }
  if (others.length === 0) return french ? `Le ${day(first)}` : day(first);

  const last = dates.at(-1)!;
  const sameMonth = dates.every((date) => date.startsWith(last.slice(0, 7)));
  const label = sameMonth
    ? `${list.format(dates.map((date) => String(new Date(date).getUTCDate())))} ${monthAndYear.format(new Date(last))}`
    : list.format(dates.map(day));
  return french ? `Les ${label}` : label;
}

const workshops: Workshop[] = [
  {
    identifier: 'stage-daquarelle-1-jour',
    inStudio: true,
    fr: {
      name: 'Stage d’aquarelle (1 jour)',
      agendaName: 'Aquarelle',
      duration: '1 jour',
      price: '90 €',
      description: 'Que vous débutiez ou que vous peigniez déjà, je vous explique comment commencer et je vous guide un par un. À la fin, je vous aide à choisir le meilleur cadrage pour l’encadrement.',
      materials: ['Boîte d’aquarelle', 'Papier Arches', 'Pinceaux d’aquarelle'],
    },
    en: {
      name: 'Watercolour workshop (1 day)',
      agendaName: 'Watercolour',
      duration: '1 day',
      price: '€90',
      description: 'Whether you are a beginner or already paint, I explain how to start and give each of you individual guidance. At the end, I help you decide how to frame your watercolour.',
      materials: ['Watercolour paint set', 'Arches paper', 'Watercolour brushes'],
    },
    sessions: [
      { dates: ['2027-01-13'] },
      { dates: ['2027-04-21'] },
      { dates: ['2027-06-09'] },
    ],
  },
  {
    identifier: 'stage-dhuile-3-jours',
    inStudio: true,
    fr: {
      name: 'Stage d’huile (3 jours)',
      agendaName: 'Huile',
      duration: '3 jours',
      price: '250 €',
      description: 'Trois jours, trois natures mortes. Je vous accompagne pas à pas dans la méthode « ombre et lumière ».',
      materials: ['Chevalet pliant avec tiroir', 'Peintures Rembrandt', 'Brosses plates (5 à 30 mm)', 'Tablier et chiffon'],
    },
    en: {
      name: 'Oil painting workshop (3 days)',
      agendaName: 'Oil painting',
      duration: '3 days',
      price: '€250',
      description: 'Three days, three still lifes. I take you step by step through the “shadow and light” method.',
      materials: ['Folding easel with a drawer', 'Rembrandt oil paints', 'Flat brushes (5 to 30 mm)', 'Apron and rag'],
    },
    sessions: [
      { dates: ['2026-12-08', '2026-12-09', '2026-12-10'] },
      { dates: ['2027-07-06', '2027-07-08', '2027-07-09'] },
    ],
  },
  {
    identifier: 'stage-ouarzazate',
    fr: {
      name: 'Croquis aquarelle et gouache à Ouarzazate (Maroc)',
      duration: 'Séjour de 7 jours',
      price: 'environ 1 000 €',
      description: 'Nous peignons dans la Vallée des Roses, entre jardins et kasbahs. Au fil des paysages, vous composez votre carnet de voyage.',
      included: 'Le prix comprend l’enseignement, les billets d’avion, l’hébergement et les repas.',
    },
    en: {
      name: 'Watercolour and gouache sketching in Ouarzazate (Morocco)',
      duration: '7-day trip',
      price: 'about €1,000',
      description: 'We paint in the Valley of Roses, among gardens and kasbahs. You fill your travel sketchbook as the landscapes go by.',
      included: 'The price includes teaching, flights, accommodation and meals.',
    },
    sessions: [
      { dates: ['2027-03-29'], endDate: '2027-04-05' },
    ],
  },
];

export function workshopSession(
  { name, agendaName }: Pick<WorkshopText, 'name' | 'agendaName'>,
  session: Session,
  { inStudio = false, language = 'fr' }: { inStudio?: boolean; language?: Language } = {},
) {
  const dateLabel = sessionLabel(session, language);
  const [subject, questions] = language === 'fr'
    ? [`Disponibilités : ${name.toLowerCase()}, ${dateLabel.toLowerCase()}`, ['Nombre de personnes', 'Avez-vous déjà peint']]
    : [`Availability: ${name.toLowerCase()}, ${dateLabel}`, ['Number of people', 'Have you painted before']];
  return {
    dates: session.dates,
    dateLabel,
    emailLink: inStudio ? emailLink(subject, questions, language) : undefined,
    label: `${dateLabel} - ${agendaName ?? name}`,
    startDate: session.dates[0],
    endDate: session.endDate ?? session.dates.at(-1)!,
  };
}

export function upcomingWorkshops(language: Language) {
  return workshops
    .map(({ identifier, inStudio, sessions, [language]: text }) => ({
      identifier,
      ...text,
      sessions: sessions
        .map((session) => workshopSession(text, session, { inStudio, language }))
        .filter(({ endDate }) => endDate >= today),
    }))
    .filter(({ sessions, materials }) => sessions.length > 0 || materials !== undefined);
}

// All the dates in their order: a visitor compares them with a calendar.
export function workshopAgenda(language: Language) {
  return upcomingWorkshops(language).flatMap(({ identifier, name, agendaName, duration, price, sessions }) =>
    sessions.map((session) => ({ ...session, identifier, name: agendaName ?? name, duration, price })),
  ).sort((first, second) => first.startDate.localeCompare(second.startDate));
}
