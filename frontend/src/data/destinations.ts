// SAMPLE data for the UI until the API exists.
// Real: university names, cities, coordinates, teaching languages.
// Fictional: places, minimum GPA and English level.
// Placeholder: cost of living, not sourced yet.

export const CONTINENTS = [
  'Europe',
  'Asia',
  'Africa',
  'North America',
  'South America',
  'Oceania',
] as const
export type Continent = (typeof CONTINENTS)[number]

export type EnglishLevel = 'B2' | 'C1' | 'C2'

export const IELTS_FOR_LEVEL: Record<EnglishLevel, number> = { B2: 6.0, C1: 7.0, C2: 8.0 }

export type CountryCode =
  | 'AR'
  | 'AU'
  | 'BR'
  | 'CA'
  | 'IT'
  | 'JP'
  | 'KR'
  | 'MA'
  | 'MX'
  | 'NL'
  | 'NZ'
  | 'SE'
  | 'SG'
  | 'US'
  | 'ZA'

export type CostOfLiving = { housing: number; food: number; transport: number; other: number }

export type Destination = {
  id: string
  name: string
  fullName?: string
  city: string
  country: string
  countryCode: CountryCode
  continent: Continent
  lat: number
  lon: number
  languages: string[]
  places: number
  minGpa: number
  minEnglish: EnglishLevel
  cost: CostOfLiving
  fields: string[]
  about?: string
  localLife?: string
  sources?: string[]
}

export function monthlyCost(destination: Destination) {
  const { housing, food, transport, other } = destination.cost
  return housing + food + transport + other
}

// Splits a monthly total into housing, food, transport and other.
function split(total: number): CostOfLiving {
  const housing = Math.round((total * 0.54) / 10) * 10
  const food = Math.round((total * 0.23) / 10) * 10
  const transport = Math.round((total * 0.05) / 10) * 10
  return { housing, food, transport, other: total - housing - food - transport }
}

export const DESTINATIONS: Destination[] = [
  {
    id: 'tu-delft',
    name: 'TU Delft',
    fullName: 'Delft University of Technology',
    city: 'Delft',
    country: 'Netherlands',
    countryCode: 'NL',
    continent: 'Europe',
    lat: 52.0022,
    lon: 4.3736,
    languages: ['English'],
    places: 8,
    minGpa: 3.4,
    minEnglish: 'C1',
    cost: { housing: 700, food: 300, transport: 60, other: 240 },
    fields: [
      'Aerospace Engineering',
      'Computer Science',
      'Electrical Engineering',
      'Civil Engineering',
      'Architecture',
      'Industrial Design',
    ],
    about:
      'TU Delft is the oldest and largest public technical university in the Netherlands, founded in 1842. It is known for engineering, design and architecture, with a strong focus on sustainability and research with industry partners.',
    localLife:
      "A compact, bike-friendly student city between Rotterdam and The Hague. Most exchange students rent a room through the university's housing partners. Amsterdam is under an hour away by train.",
    sources: ['tudelft.nl', 'QS World University Rankings', 'Erasmus+ catalogue'],
  },
  {
    id: 'university-of-tokyo',
    name: 'University of Tokyo',
    city: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    continent: 'Asia',
    lat: 35.7126,
    lon: 139.762,
    languages: ['English', 'Japanese'],
    places: 4,
    minGpa: 3.6,
    minEnglish: 'C1',
    cost: split(1100),
    fields: ['Engineering', 'Computer Science', 'Physics'],
  },
  {
    id: 'university-of-toronto',
    name: 'University of Toronto',
    city: 'Toronto',
    country: 'Canada',
    countryCode: 'CA',
    continent: 'North America',
    lat: 43.6629,
    lon: -79.3957,
    languages: ['English'],
    places: 6,
    minGpa: 3.5,
    minEnglish: 'C1',
    cost: split(1600),
    fields: ['Computer Science', 'Engineering', 'Mathematics'],
  },
  {
    id: 'universidade-de-sao-paulo',
    name: 'Universidade de São Paulo',
    city: 'São Paulo',
    country: 'Brazil',
    countryCode: 'BR',
    continent: 'South America',
    lat: -23.5614,
    lon: -46.7256,
    languages: ['Portuguese'],
    places: 10,
    minGpa: 3.0,
    minEnglish: 'B2',
    cost: split(750),
    fields: ['Engineering', 'Computer Science'],
  },
  {
    id: 'university-of-melbourne',
    name: 'University of Melbourne',
    city: 'Melbourne',
    country: 'Australia',
    countryCode: 'AU',
    continent: 'Oceania',
    lat: -37.7963,
    lon: 144.9614,
    languages: ['English'],
    places: 6,
    minGpa: 3.4,
    minEnglish: 'C1',
    cost: split(1500),
    fields: ['Engineering', 'Computer Science', 'Design'],
  },
  {
    id: 'university-of-cape-town',
    name: 'University of Cape Town',
    city: 'Cape Town',
    country: 'South Africa',
    countryCode: 'ZA',
    continent: 'Africa',
    lat: -33.9577,
    lon: 18.4612,
    languages: ['English'],
    places: 12,
    minGpa: 3.0,
    minEnglish: 'B2',
    cost: split(700),
    fields: ['Engineering', 'Computer Science'],
  },
  {
    id: 'kaist',
    name: 'KAIST',
    fullName: 'Korea Advanced Institute of Science and Technology',
    city: 'Daejeon',
    country: 'South Korea',
    countryCode: 'KR',
    continent: 'Asia',
    lat: 36.3721,
    lon: 127.3604,
    languages: ['English'],
    places: 5,
    minGpa: 3.5,
    minEnglish: 'B2',
    cost: split(900),
    fields: ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering'],
  },
  {
    id: 'politecnico-di-milano',
    name: 'Politecnico di Milano',
    city: 'Milan',
    country: 'Italy',
    countryCode: 'IT',
    continent: 'Europe',
    lat: 45.4781,
    lon: 9.2273,
    languages: ['English', 'Italian'],
    places: 10,
    minGpa: 3.2,
    minEnglish: 'B2',
    cost: split(1200),
    fields: ['Engineering', 'Architecture', 'Design'],
  },
  {
    id: 'kth',
    name: 'KTH Royal Institute of Technology',
    city: 'Stockholm',
    country: 'Sweden',
    countryCode: 'SE',
    continent: 'Europe',
    lat: 59.3498,
    lon: 18.0707,
    languages: ['English'],
    places: 8,
    minGpa: 3.3,
    minEnglish: 'C1',
    cost: split(1250),
    fields: ['Engineering', 'Computer Science'],
  },
  {
    id: 'universidad-de-buenos-aires',
    name: 'Universidad de Buenos Aires',
    city: 'Buenos Aires',
    country: 'Argentina',
    countryCode: 'AR',
    continent: 'South America',
    lat: -34.5997,
    lon: -58.3731,
    languages: ['Spanish'],
    places: 10,
    minGpa: 3.0,
    minEnglish: 'B2',
    cost: split(600),
    fields: ['Engineering', 'Computer Science'],
  },
  {
    id: 'national-university-of-singapore',
    name: 'National University of Singapore',
    city: 'Singapore',
    country: 'Singapore',
    countryCode: 'SG',
    continent: 'Asia',
    lat: 1.2966,
    lon: 103.7764,
    languages: ['English'],
    places: 5,
    minGpa: 3.6,
    minEnglish: 'C1',
    cost: split(1400),
    fields: ['Computer Science', 'Engineering'],
  },
  {
    id: 'uc-berkeley',
    name: 'UC Berkeley',
    fullName: 'University of California, Berkeley',
    city: 'Berkeley',
    country: 'United States',
    countryCode: 'US',
    continent: 'North America',
    lat: 37.8719,
    lon: -122.2585,
    languages: ['English'],
    places: 4,
    minGpa: 3.7,
    minEnglish: 'C1',
    cost: split(2000),
    fields: ['Computer Science', 'Electrical Engineering'],
  },
  {
    id: 'unam',
    name: 'UNAM',
    fullName: 'Universidad Nacional Autónoma de México',
    city: 'Mexico City',
    country: 'Mexico',
    countryCode: 'MX',
    continent: 'North America',
    lat: 19.3326,
    lon: -99.1867,
    languages: ['Spanish'],
    places: 8,
    minGpa: 3.0,
    minEnglish: 'B2',
    cost: split(700),
    fields: ['Engineering', 'Architecture'],
  },
  {
    id: 'universite-cadi-ayyad',
    name: 'Université Cadi Ayyad',
    city: 'Marrakesh',
    country: 'Morocco',
    countryCode: 'MA',
    continent: 'Africa',
    lat: 31.6295,
    lon: -7.9811,
    languages: ['French', 'Arabic'],
    places: 8,
    minGpa: 2.9,
    minEnglish: 'B2',
    cost: split(550),
    fields: ['Engineering', 'Computer Science'],
  },
  {
    id: 'university-of-auckland',
    name: 'University of Auckland',
    city: 'Auckland',
    country: 'New Zealand',
    countryCode: 'NZ',
    continent: 'Oceania',
    lat: -36.8523,
    lon: 174.7691,
    languages: ['English'],
    places: 6,
    minGpa: 3.3,
    minEnglish: 'C1',
    cost: split(1350),
    fields: ['Engineering', 'Computer Science'],
  },
]

export const LANGUAGES = [...new Set(DESTINATIONS.flatMap((d) => d.languages))].sort()

export function getDestination(id: string | undefined) {
  return DESTINATIONS.find((d) => d.id === id)
}
