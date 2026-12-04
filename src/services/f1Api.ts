/**
 * Free public F1 API client (Jolpica / Ergast-compatible, no API key required)
 * with graceful static fallback so the Pit Wall Pulse always renders cleanly.
 */

export interface NextRaceInfo {
  round: string;
  season: string;
  raceName: string;
  circuitName: string;
  locality: string;
  country: string;
  dateTimeIso: string;
  isFallback: boolean;
  statusNote: string;
}

export interface DriverStandingRow {
  position: string;
  points: string;
  wins: string;
  driverName: string;
  code: string;
  number: string;
  constructorName: string;
}

export interface ConstructorStandingRow {
  position: string;
  points: string;
  wins: string;
  name: string;
}

export interface F1LiveBundle {
  nextRace: NextRaceInfo;
  drivers: DriverStandingRow[];
  constructors: ConstructorStandingRow[];
  sourceMode: 'LIVE_API' | 'FALLBACK_CACHE';
}

const FALLBACK_BUNDLE: F1LiveBundle = {
  sourceMode: 'FALLBACK_CACHE',
  nextRace: {
    round: '24',
    season: '2026',
    raceName: 'Abu Dhabi Grand Prix',
    circuitName: 'Yas Marina Circuit',
    locality: 'Abu Dhabi',
    country: 'UAE',
    // Keep a realistic upcoming Sunday slot relative to early Dec 2026
    dateTimeIso: '2026-12-06T13:00:00Z',
    isFallback: true,
    statusNote: 'Pit-Wall Cache Active (Season Finale Weekend)',
  },
  drivers: [
    { position: '1', points: '398', wins: '7', driverName: 'Lando Norris', code: 'NOR', number: '4', constructorName: 'McLaren' },
    { position: '2', points: '384', wins: '6', driverName: 'Charles Leclerc', code: 'LEC', number: '16', constructorName: 'Ferrari' },
    { position: '3', points: '362', wins: '5', driverName: 'Lewis Hamilton', code: 'HAM', number: '44', constructorName: 'Ferrari' },
    { position: '4', points: '351', wins: '6', driverName: 'Max Verstappen', code: 'VER', number: '1', constructorName: 'Red Bull' },
    { position: '5', points: '246', wins: '2', driverName: 'Carlos Sainz', code: 'SAI', number: '55', constructorName: 'Williams' },
  ],
  constructors: [
    { position: '1', points: '746', wins: '11', name: 'Ferrari' },
    { position: '2', points: '718', wins: '10', name: 'McLaren' },
    { position: '3', points: '544', wins: '6', name: 'Red Bull' },
    { position: '4', points: '482', wins: '3', name: 'Mercedes' },
    { position: '5', points: '298', wins: '2', name: 'Williams' },
  ],
};

const JOLPICA_BASE = 'https://api.jolpi.ca/ergast/f1';

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 4500): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

interface JolpicaRace {
  season: string;
  round: string;
  raceName: string;
  date: string;
  time?: string;
  Circuit: {
    circuitName: string;
    Location: {
      locality: string;
      country: string;
    };
  };
}

interface JolpicaScheduleResponse {
  MRData?: {
    RaceTable?: {
      Races?: JolpicaRace[];
    };
  };
}

interface JolpicaDriverStandingResponse {
  MRData?: {
    StandingsTable?: {
      StandingsLists?: Array<{
        DriverStandings?: Array<{
          position: string;
          points: string;
          wins: string;
          Driver: {
            givenName: string;
            familyName: string;
            code?: string;
            permanentNumber?: string;
          };
          Constructors: Array<{ name: string }>;
        }>;
      }>;
    };
  };
}

interface JolpicaConstructorStandingResponse {
  MRData?: {
    StandingsTable?: {
      StandingsLists?: Array<{
        ConstructorStandings?: Array<{
          position: string;
          points: string;
          wins: string;
          Constructor: { name: string };
        }>;
      }>;
    };
  };
}

export async function loadF1LiveData(): Promise<F1LiveBundle> {
  try {
    const [scheduleRes, driverRes, constructorRes] = await Promise.all([
      fetchJsonWithTimeout<JolpicaScheduleResponse>(`${JOLPICA_BASE}/current.json`),
      fetchJsonWithTimeout<JolpicaDriverStandingResponse>(`${JOLPICA_BASE}/current/driverStandings.json`),
      fetchJsonWithTimeout<JolpicaConstructorStandingResponse>(`${JOLPICA_BASE}/current/constructorStandings.json`),
    ]);

    const races = scheduleRes.MRData?.RaceTable?.Races ?? [];
    const now = Date.now();
    const upcoming = races.find((r) => {
      const iso = `${r.date}T${r.time ?? '14:00:00Z'}`;
      return new Date(iso).getTime() > now - 3 * 60 * 60 * 1000;
    });

    const chosenRace = upcoming ?? races[races.length - 1];
    const nextRace: NextRaceInfo = chosenRace
      ? {
          round: chosenRace.round,
          season: chosenRace.season,
          raceName: chosenRace.raceName,
          circuitName: chosenRace.Circuit.circuitName,
          locality: chosenRace.Circuit.Location.locality,
          country: chosenRace.Circuit.Location.country,
          dateTimeIso: `${chosenRace.date}T${chosenRace.time ?? '14:00:00Z'}`,
          isFallback: false,
          statusNote: upcoming
            ? `Live Calendar • Round ${chosenRace.round}`
            : `Season Finale Archive • Round ${chosenRace.round}`,
        }
      : FALLBACK_BUNDLE.nextRace;

    const rawDrivers =
      driverRes.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings ?? [];
    const drivers: DriverStandingRow[] =
      rawDrivers.length > 0
        ? rawDrivers.slice(0, 5).map((d) => ({
            position: d.position,
            points: d.points,
            wins: d.wins,
            driverName: `${d.Driver.givenName} ${d.Driver.familyName}`,
            code: d.Driver.code ?? d.Driver.familyName.slice(0, 3).toUpperCase(),
            number: d.Driver.permanentNumber ?? '--',
            constructorName: d.Constructors?.[0]?.name ?? 'F1',
          }))
        : FALLBACK_BUNDLE.drivers;

    const rawConstructors =
      constructorRes.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings ?? [];
    const constructors: ConstructorStandingRow[] =
      rawConstructors.length > 0
        ? rawConstructors.slice(0, 5).map((c) => ({
            position: c.position,
            points: c.points,
            wins: c.wins,
            name: c.Constructor.name,
          }))
        : FALLBACK_BUNDLE.constructors;

    return {
      nextRace,
      drivers,
      constructors,
      sourceMode: 'LIVE_API',
    };
  } catch {
    return FALLBACK_BUNDLE;
  }
}
