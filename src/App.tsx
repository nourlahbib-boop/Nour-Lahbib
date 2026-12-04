import { DriverHeroSection } from './components/DriverHeroSection';
import { GridAllegiancesSection } from './components/GridAllegiancesSection';
import { HotTakesSection } from './components/HotTakesSection';
import { MomentsAndCircuitsSection } from './components/MomentsAndCircuitsSection';
import { PitWallNav } from './components/PitWallNav';
import { RacePulseSection } from './components/RacePulseSection';

export function App() {
  return (
    <div className="min-h-screen bg-[#0A0B0E] text-[#F3F4F6]">
      <PitWallNav />
      <main>
        <DriverHeroSection />
        <GridAllegiancesSection />
        <HotTakesSection />
        <MomentsAndCircuitsSection />
        <RacePulseSection />
      </main>
    </div>
  );
}

export default App;
