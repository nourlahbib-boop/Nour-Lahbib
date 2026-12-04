/**
 * ============================================================================
 * CENTRAL PROFILE DATA FILE — EDIT HERE TO CUSTOMIZE YOUR SITE
 * ============================================================================
 * Every personal detail, F1 allegiance, hot take, circuit note, and social
 * link on the website is driven from this single file.
 */

export interface TelemetryStat {
  label: string;
  value: string;
  unit?: string;
  note: string;
  accent: 'red' | 'cyan' | 'amber' | 'neutral';
}

export interface DriverPick {
  name: string;
  number: string;
  code: string;
  team: string;
  accentHex: string;
  tagline: string;
  why: string;
  signatureMoment: string;
}

export interface HotTake {
  id: string;
  sector: string;
  verdict: 'SPICY' | 'HILL TO DIE ON' | 'PIT WALL FACT' | 'UNPOPULAR';
  title: string;
  body: string;
  tyre: 'SOFT' | 'MEDIUM' | 'HARD' | 'INTER';
  initialAgree: number;
}

export interface IconicMoment {
  year: string;
  grandPrix: string;
  winner: string;
  headline: string;
  story: string;
  lapTag: string;
}

export interface CircuitItem {
  id: string;
  name: string;
  country: string;
  city: string;
  lengthKm: string;
  laps: number;
  corners: number;
  lapRecord: string;
  bucketStatus: 'DREAM TRIP' | 'TOP PRIORITY' | 'MUST-SEE LIVE';
  personalRating: string;
  take: string;
  /** SVG path inside viewBox="0 0 240 160" */
  svgPath: string;
  startPoint: { x: number; y: number };
}

export interface SocialLink {
  platform: string;
  handle: string;
  /** Replace '#' with your real URL when ready */
  url: string;
  note: string;
}

export const PROFILE = {
  identity: {
    name: 'Nour Lahbib',
    firstName: 'Nour',
    lastName: 'Lahbib',
    number: '55',
    driverCode: 'LAH',
    handle: '@nourlahbib.f1',
    paddockBadge: 'PIT WALL // TIFOSI PASS',
    headline: 'Built on Sunday Lights-Out, Smooth Operations, and Ferrari Heartbreaks.',
    subheadline:
      'Personal Formula 1 paddock hub for Nour Lahbib — equal parts Tifosi optimism, Hammer Time respect, and zero tolerance for bad pit strategy.',
    originStory: [
      'I came for the 300 km/h wheel-to-wheel chaos and stayed for the radio passive-aggressiveness. Somewhere between "Stop inventing" and "Still I rise," Sunday afternoons stopped being optional.',
      'Supporting Scuderia Ferrari while worshiping both Carlos Sainz’s cockpit race-engineer brain and Lewis Hamilton’s relentless wet-weather mastery means my resting heart rate spikes every time the formation lap starts.',
    ],
    badges: [
      'SCUDERIA FERRARI',
      'CARLOS SAINZ #55',
      'LEWIS HAMILTON #44',
      'LIGHTS OUT REGULAR',
    ],
  },

  fanTelemetry: [
    {
      label: 'HEART RATE // LAP 1 TURN 1',
      value: '148',
      unit: 'BPM',
      note: 'Doubles whenever Ferrari says "We are checking."',
      accent: 'red',
    },
    {
      label: 'PREFERRED COMPOUND',
      value: 'C5 SOFT',
      unit: 'QUALY',
      note: 'Maximum grip, zero long-run patience.',
      accent: 'cyan',
    },
    {
      label: 'PIT RADIO TRUST',
      value: '12.4',
      unit: '%',
      note: 'Would rather let Carlos call the undercut himself.',
      accent: 'amber',
    },
    {
      label: 'SUNDAY AVAILABILITY',
      value: '0.000',
      unit: 'SEC',
      note: 'Do not schedule brunch during a Grand Prix.',
      accent: 'neutral',
    },
  ] satisfies TelemetryStat[],

  allegiances: {
    favoriteTeam: {
      name: 'Scuderia Ferrari',
      shortName: 'FERRARI',
      base: 'Maranello, Italy',
      colorHex: '#E10600',
      motto: 'Forza Ferrari — pain is temporary, Monza podiums are eternal.',
      why: 'No badge in motorsport carries the same weight, drama, or sound. Being a Ferrari fan builds character—mostly through last-minute strategy calls—and when a scarlet car wins, nothing in sport comes close.',
    },
    favoriteLegend: {
      name: 'Lewis Hamilton',
      number: '44',
      titles: '7× WORLD CHAMPION',
      tagline: 'The Standard. Rainmaster. Still Rising.',
      why: 'Seven titles, 100+ poles, Silverstone 2024 in the damp, and the nerve to reinvent himself in scarlet. Whether you look at raw single-lap speed or tire whispering over 50 laps, Lewis is the benchmark of an entire era.',
    },
    favoriteDrivers: [
      {
        name: 'Carlos Sainz',
        number: '55',
        code: 'SAI',
        team: 'Smooth Operator',
        accentHex: '#E10600',
        tagline: 'Driver, Strategist, and Chief Reality Checker',
        why: 'The sharpest racing brain on the grid. Wins races with broken strategy, drops iconic radio one-liners mid-corner, and makes every overtake look effortlessly calculated.',
        signatureMoment: 'Silverstone 2022 maiden win & Singapore 2023 DRS chess match.',
      },
      {
        name: 'Lewis Hamilton',
        number: '44',
        code: 'HAM',
        team: '7× World Champion',
        accentHex: '#00F0FF',
        tagline: 'Hammer Time Personified',
        why: 'When the visor drops and rain hits the tarmac, nobody finds grip like #44. Watching him take a record-breaking 9th Silverstone win proved greatness never ages out.',
        signatureMoment: 'Interlagos 2021 sprint-to-victory charge & Silverstone 2024.',
      },
    ] satisfies DriverPick[],
    dreamLineup: {
      constructor: 'Scuderia Ferrari // Dream Garage',
      tagline: 'The two-car scarlet lineup the sport deserved to see side by side.',
      car1: { driver: 'Lewis Hamilton', number: '44', role: 'CAR 01 // HAMMER TIME' },
      car2: { driver: 'Carlos Sainz', number: '55', role: 'CAR 02 // SMOOTH OPERATOR' },
      teamPrincipalNote:
        'Pit wall policy: Drivers are allowed to veto questionable Plan E calls immediately.',
    },
  },

  hotTakes: [
    {
      id: 'take-1',
      sector: 'S1 // STRATEGY',
      verdict: 'PIT WALL FACT',
      title: 'Carlos Sainz is the best live strategist in an F1 cockpit.',
      body: 'Half the grid waits for a spreadsheet; Carlos calculates a two-stop undercut while defending at 310 km/h and telling his engineer to stop inventing.',
      tyre: 'SOFT',
      initialAgree: 94,
    },
    {
      id: 'take-2',
      sector: 'S2 // LEGACY',
      verdict: 'HILL TO DIE ON',
      title: 'Wet-weather Lewis Hamilton is an unfair cheat code.',
      body: 'Give #44 changing grip, greasy curbs, and a drying racing line—he will find two tenths in sectors nobody else even dares to brake late in.',
      tyre: 'INTER',
      initialAgree: 88,
    },
    {
      id: 'take-3',
      sector: 'S3 // CALENDAR',
      verdict: 'SPICY',
      title: 'Classic European & Interlagos tracks beat every sterile street circuit.',
      body: 'Gravel traps, elevation changes, and real overtaking zones will always clear 90-degree concrete walls under floodlights. Keep Spa, Silverstone, Suzuka, and Interlagos untouchable.',
      tyre: 'MEDIUM',
      initialAgree: 91,
    },
    {
      id: 'take-4',
      sector: 'S4 // TIFOSI',
      verdict: 'UNPOPULAR',
      title: 'A chaotic Ferrari double-podium feels better than a boring 20-second sweep.',
      body: 'Wait—would I love an easy dominant Ferrari season? Obviously. But winning after surviving three heart-attack moments is peak Formula 1 theater.',
      tyre: 'HARD',
      initialAgree: 79,
    },
  ] satisfies HotTake[],

  iconicMoments: [
    {
      year: '2022',
      grandPrix: 'British Grand Prix — Silverstone',
      winner: 'Carlos Sainz (#55)',
      headline: 'Maiden Victory & "Stop Inventing"',
      story:
        'Pole position, relentless chaos, and Carlos holding his nerve on fresh softs to take his first Formula 1 win in Ferrari red.',
      lapTag: 'LAP 52 // P1',
    },
    {
      year: '2023',
      grandPrix: 'Singapore Grand Prix — Marina Bay',
      winner: 'Carlos Sainz (#55)',
      headline: 'The DRS Masterclass',
      story:
        'Intentionally feeding Lando Norris DRS on purpose to hold off faster charging Mercedes cars—pure chess at 280 km/h.',
      lapTag: 'LAP 62 // IQ 200',
    },
    {
      year: '2024',
      grandPrix: 'British Grand Prix — Silverstone',
      winner: 'Lewis Hamilton (#44)',
      headline: 'Nine Times at Home',
      story:
        'Mixed rain, razor-thin tire calls, and Lewis nursing softs to the flag for an emotional 9th Silverstone triumph.',
      lapTag: 'LAP 52 // 9× KING',
    },
    {
      year: '2021',
      grandPrix: 'São Paulo Grand Prix — Interlagos',
      winner: 'Lewis Hamilton (#44)',
      headline: '25 Overtakes Across One Weekend',
      story:
        'DSQ in qualifying, P20 to P5 in the Sprint, P10 to P1 on Sunday—proof that #44 thrives when his back is against the barrier.',
      lapTag: 'P20 → P1',
    },
  ] satisfies IconicMoment[],

  circuits: [
    {
      id: 'monza',
      name: 'Autodromo Nazionale Monza',
      country: 'Italy',
      city: 'Monza',
      lengthKm: '5.793 km',
      laps: 53,
      corners: 11,
      lapRecord: '1:21.046',
      bucketStatus: 'TOP PRIORITY',
      personalRating: '10 / 10 TIFOSI CATHEDRAL',
      take: 'Temple of Speed. Standing under the podium when a Ferrari crosses the line here is non-negotiable on my life checklist.',
      svgPath:
        'M 34 118 L 164 118 C 176 118 184 109 180 99 L 172 86 C 168 78 176 70 185 72 L 198 75 C 210 77 215 62 204 54 L 166 30 C 154 23 142 29 138 41 L 130 62 C 126 70 116 70 110 62 L 96 42 C 86 28 66 30 58 44 L 36 86 C 28 100 24 118 34 118 Z',
      startPoint: { x: 98, y: 118 },
    },
    {
      id: 'silverstone',
      name: 'Silverstone Circuit',
      country: 'United Kingdom',
      city: 'Northamptonshire',
      lengthKm: '5.891 km',
      laps: 52,
      corners: 18,
      lapRecord: '1:27.097',
      bucketStatus: 'MUST-SEE LIVE',
      personalRating: '9.9 / 10 HIGH-SPEED FLOW',
      take: 'Home to both Carlos’s maiden F1 victory and Lewis’s 9th British GP win. Maggotts-Becketts-Chapel is pure G-force poetry.',
      svgPath:
        'M 48 122 L 106 122 L 128 104 L 146 116 L 176 106 L 198 76 L 184 44 L 154 32 L 134 52 L 114 30 L 82 34 L 68 58 L 88 74 L 54 88 L 36 108 Z',
      startPoint: { x: 76, y: 122 },
    },
    {
      id: 'spa',
      name: 'Circuit de Spa-Francorchamps',
      country: 'Belgium',
      city: 'Stavelot',
      lengthKm: '7.004 km',
      laps: 44,
      corners: 19,
      lapRecord: '1:44.701',
      bucketStatus: 'DREAM TRIP',
      personalRating: '10 / 10 ARDENNES CLASSIC',
      take: 'Eau Rouge and Raidillon in person, unpredictable microclimate rain, and the longest lap on the calendar. Pure driver territory.',
      svgPath:
        'M 40 94 L 62 56 L 96 34 L 144 26 L 194 42 L 210 66 L 186 86 L 158 76 L 142 98 L 166 118 L 136 134 L 94 122 L 72 134 L 46 122 Z',
      startPoint: { x: 54, y: 74 },
    },
    {
      id: 'interlagos',
      name: 'Autódromo José Carlos Pace',
      country: 'Brazil',
      city: 'São Paulo',
      lengthKm: '4.309 km',
      laps: 71,
      corners: 15,
      lapRecord: '1:10.540',
      bucketStatus: 'TOP PRIORITY',
      personalRating: '9.8 / 10 CHAOS GUARANTEED',
      take: 'Senna S into Descida do Lago—anti-clockwise elevation magic that turns every single race into a season highlight.',
      svgPath:
        'M 52 120 L 144 124 L 192 98 L 198 62 L 168 38 L 124 44 L 106 68 L 136 84 L 116 102 L 76 92 L 54 62 L 36 86 Z',
      startPoint: { x: 102, y: 122 },
    },
    {
      id: 'suzuka',
      name: 'Suzuka International Racing Course',
      country: 'Japan',
      city: 'Suzuka',
      lengthKm: '5.807 km',
      laps: 53,
      corners: 18,
      lapRecord: '1:30.983',
      bucketStatus: 'DREAM TRIP',
      personalRating: '9.7 / 10 FIGURE-8 PERFECTION',
      take: 'The only figure-eight circuit in F1. Watching qualifying through Sector 1’s Esses feels like watching a fighter jet thread a needle.',
      svgPath:
        'M 42 104 L 78 118 L 116 96 L 142 58 L 178 36 L 208 52 L 196 86 L 162 96 L 136 124 L 96 128 L 76 88 L 46 66 L 32 82 Z',
      startPoint: { x: 96, y: 126 },
    },
    {
      id: 'monaco',
      name: 'Circuit de Monaco',
      country: 'Monaco',
      city: 'Monte Carlo',
      lengthKm: '3.337 km',
      laps: 78,
      corners: 19,
      lapRecord: '1:12.909',
      bucketStatus: 'MUST-SEE LIVE',
      personalRating: '9.4 / 10 SATURDAY PERFECTION',
      take: 'Sunday is a chess match, sure—but Saturday Q3 around Swimming Pool and Rascasse millimeters from the Armco is unrivaled.',
      svgPath:
        'M 40 112 L 96 116 L 146 102 L 188 74 L 204 42 L 176 28 L 146 44 L 124 38 L 104 62 L 74 68 L 52 88 Z',
      startPoint: { x: 70, y: 114 },
    },
  ] satisfies CircuitItem[],

  /**
   * Replace '#' with your actual profile links whenever you want!
   */
  socials: [
    {
      platform: 'Instagram',
      handle: '@nourlahbib.f1',
      url: '#',
      note: 'Race-day fits, hot takes & paddock stories',
    },
    {
      platform: 'X / Twitter',
      handle: '@nourlahbib',
      url: '#',
      note: 'Live Sunday lap-by-lap reactions',
    },
    {
      platform: 'GitHub',
      handle: 'github.com/nourlahbib',
      url: '#',
      note: 'Code, side projects & telemetry builds',
    },
    {
      platform: 'Email',
      handle: 'hello@nourlahbib.example',
      url: 'mailto:hello@nourlahbib.example',
      note: 'Direct pit-wall comms',
    },
  ] satisfies SocialLink[],
};
