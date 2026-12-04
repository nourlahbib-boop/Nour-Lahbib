export interface CarLivery {
  body: string;
  secondary: string;
  wing: string;
  helmet: string;
  tyreRing: string;
}

export function getTeamLivery(constructorName: string, driverName = ''): CarLivery {
  const key = `${constructorName} ${driverName}`.toLowerCase();

  if (key.includes('ferrari') || key.includes('leclerc')) {
    return {
      body: '#DC0000',
      secondary: '#FFFFFF',
      wing: '#14161B',
      helmet: key.includes('hamilton') ? '#FACC15' : '#E10600',
      tyreRing: '#E10600',
    };
  }
  if (key.includes('williams') || key.includes('sainz')) {
    return {
      body: '#005AFF',
      secondary: '#00F0FF',
      wing: '#0A1024',
      helmet: '#E10600',
      tyreRing: '#E10600',
    };
  }
  if (key.includes('mclaren') || key.includes('norris') || key.includes('piastri')) {
    return {
      body: '#FF8000',
      secondary: '#181A20',
      wing: '#14161B',
      helmet: '#C7F000',
      tyreRing: '#F5C518',
    };
  }
  if (key.includes('red bull') || key.includes('verstappen')) {
    return {
      body: '#1E2C6B',
      secondary: '#E10600',
      wing: '#111528',
      helmet: '#FACC15',
      tyreRing: '#E10600',
    };
  }
  if (key.includes('mercedes') || key.includes('russell') || key.includes('antonelli')) {
    return {
      body: '#1B2028',
      secondary: '#00D2BE',
      wing: '#0F1318',
      helmet: '#00F0FF',
      tyreRing: '#F3F4F6',
    };
  }
  if (key.includes('aston') || key.includes('alonso')) {
    return {
      body: '#006F62',
      secondary: '#CEDC00',
      wing: '#0B1E1B',
      helmet: '#00F0FF',
      tyreRing: '#22C55E',
    };
  }
  return {
    body: '#E10600',
    secondary: '#00F0FF',
    wing: '#14161B',
    helmet: '#FFFFFF',
    tyreRing: '#E10600',
  };
}
