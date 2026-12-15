import { contactEmail } from './contact.ts';
import { parisDate } from './paris-date.ts';

interface Session {
  dates: [string, ...string[]];
  endDate?: string;
}

interface Workshop {
  identifier: string;
  name: string;
  agendaName?: string;
  inStudio?: boolean;
  description: string;
  materials?: string[];
  practicalInformation: string;
  sessions: Session[];
}

const today = parisDate();
const frenchDate = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', dateStyle: 'long' });
const frenchList = new Intl.ListFormat('fr-FR');
const frenchMonthAndYear = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', month: 'long', year: 'numeric' });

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

function sessionLabel({ dates, endDate }: Session) {
  const [first, ...others] = dates;
  if (endDate) return `Du ${frenchDate.format(new Date(first))} au ${frenchDate.format(new Date(endDate))}`;
  if (others.length === 0) return `Le ${frenchDate.format(new Date(first))}`;

  const last = dates.at(-1)!;
  const month = last.slice(0, 7);
  if (dates.every((date) => date.startsWith(month))) {
    const days = dates.map((date) => String(new Date(date).getUTCDate()));
    const monthAndYear = frenchMonthAndYear.format(new Date(last));
    return `Les ${frenchList.format(days)} ${monthAndYear}`;
  }
  return `Les ${frenchList.format(dates.map((date) => frenchDate.format(new Date(date))))}`;
}

const workshops: Workshop[] = [
  {
    identifier: 'stage-daquarelle-1-jour',
    name: 'Stage d’aquarelle (1 jour)',
    agendaName: 'Aquarelle',
    inStudio: true,
    description: 'Une journée intensive pour découvrir ou progresser : je vous explique comment débuter, je vous guide individuellement tout au long de votre création, et je vous aide à choisir le meilleur cadrage pour l’encadrement.',
    materials: ['Boîte d’aquarelle', 'Papier Arches', 'Pinceaux d’aquarelle'],
    practicalInformation: 'De 9 h à 18 h avec le déjeuner partagé offert. Le tarif est de 90 € TTC la journée.',
    sessions: [
      { dates: ['2027-01-13'] },
      { dates: ['2027-04-21'] },
      { dates: ['2027-06-09'] },
    ],
  },
  {
    identifier: 'stage-dhuile-3-jours',
    name: 'Stage d’huile (3 jours)',
    agendaName: 'Huile',
    inStudio: true,
    description: 'Trois jours pour peindre trois natures mortes : je vous accompagne pas à pas pour maîtriser la méthode « ombre et lumière » et réaliser trois œuvres complètes.',
    materials: ['Chevalet pliant avec tiroir', 'Peintures Rembrandt', 'Brosses plates (5 à 30 mm)', 'Tablier et chiffon'],
    practicalInformation: 'De 9 h à 18 h avec le déjeuner partagé offert. Le tarif est de 250 € TTC pour les 3 jours de stage.',
    sessions: [
      { dates: ['2026-12-08', '2026-12-09', '2026-12-10'] },
      { dates: ['2027-07-06', '2027-07-08', '2027-07-09'] },
    ],
  },
  {
    identifier: 'stage-ouarzazate',
    name: 'Croquis aquarelle et gouache à Ouarzazate (Maroc)',
    description: 'Au programme, une immersion totale dans la Vallée des Roses : entre jardins et kasbahs, apprenez à capturer la lumière du Sud marocain et à composer votre carnet de voyage au fil des paysages.',
    practicalInformation: 'Séjour de 7 jours. Formule « tout compris » à environ 1 000 € TTC (incluant l’enseignement, les billets d’avion, l’hébergement et les repas).',
    sessions: [
      { dates: ['2027-03-29'], endDate: '2027-04-05' },
    ],
  },
];

export function workshopSession(
  { name, agendaName, inStudio }: Pick<Workshop, 'name' | 'agendaName' | 'inStudio'>,
  session: Session,
) {
  const dateLabel = sessionLabel(session);
  const subject = `Disponibilités : ${name.toLowerCase()}, ${dateLabel.toLowerCase()}`;
  return {
    dates: session.dates,
    dateLabel,
    emailLink: inStudio ? `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}` : undefined,
    label: `${dateLabel} - ${agendaName ?? name}`,
    startDate: session.dates[0],
    endDate: session.endDate ?? session.dates.at(-1)!,
  };
}

export const upcomingWorkshops = workshops
  .map((workshop) => ({
    ...workshop,
    sessions: workshop.sessions
      .map((session) => workshopSession(workshop, session))
      .filter(({ endDate }) => endDate >= today),
  }))
  .filter(({ sessions, materials }) => sessions.length > 0 || materials !== undefined);

export const workshopAgenda = upcomingWorkshops.flatMap(({ identifier, sessions, practicalInformation }) =>
  sessions.map((session) => ({ ...session, identifier, practicalInformation })),
).sort((first, second) => first.startDate.localeCompare(second.startDate));
