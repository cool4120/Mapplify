import { useState, useRef, useEffect } from 'react';
import { useHotels } from './hooks/useHotels';
import { MapContainer } from './components/MapContainer';
import { HotelCard } from './components/HotelCard';
import { Omnibar } from './components/Omnibar';
import { SearchResult } from './api/search';
import { Compass, Loader2 } from 'lucide-react';

function App() {
  const { hotels, isLoading, error, fetchHotelsInBounds } = useHotels();
  const [activeHotelId, setActiveHotelId] = useState<string | null>(null);
  const [targetLocation, setTargetLocation] = useState<SearchResult | null>(null);
  
  // Object to track refs of all sidebar cards dynamically
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const handleMarkerClick = (id: string) => {
    setActiveHotelId(id);
    // Smoothly scroll the sidebar to natively focus on this card
    const targetCard = cardRefs.current[id];
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleOmniSelect = (result: SearchResult) => {
    setTargetLocation(result);
    if (result.type === 'hotel') {
      setActiveHotelId(result.id);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-dark-900 overflow-hidden font-sans text-gray-100">
      
      {/* Sidebar List */}
      <aside className="w-96 flex-shrink-0 bg-dark-900 border-r border-dark-700 flex flex-col z-10 shadow-2xl relative">
        {/* Header */}
        <header className="p-6 pb-4 border-b border-dark-800 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-primary-500">
            <Compass className="animate-[spin_3s_linear_infinite]" size={28}/>
            <h1 className="text-2xl font-bold tracking-tight text-white">Mappli<span className="text-primary-500">fy</span></h1>
          </div>
          
          {/* Universal Search Controller */}
          <Omnibar onSelectResult={handleOmniSelect} />
        </header>

        {/* Content Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 custom-scrollbar relative">
          
          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute top-4 right-4 flex items-center justify-center bg-dark-800/80 backdrop-blur-sm p-1.5 rounded-lg border border-dark-700 text-primary-400 z-50">
               <Loader2 className="animate-spin" size={16}/>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-900/30 border border-red-500/50 rounded-lg text-red-400 text-sm mb-2 text-center">
              Cannot connect to map server. Ensure the NestJS backend is running on port 3000.
            </div>
          )}

          {hotels.length === 0 && !isLoading ? (
            <div className="flex flex-col items-center justify-center flex-1 text-gray-500 text-center py-10 opacity-70">
              <Compass size={40} className="mb-4 text-dark-700" />
              <p>No properties found in this area.</p>
              <p className="text-xs mt-1">Try zooming out or searching globally.</p>
            </div>
          ) : (
            hotels.map((hotel) => (
              <HotelCard 
                key={hotel._id} 
                hotel={hotel} 
                isActive={activeHotelId === hotel._id}
                onClick={() => handleMarkerClick(hotel._id)}
                ref={(el) => (cardRefs.current[hotel._id] = el)}
              />
            ))
          )}
        </div>
      </aside>

      {/* Main Map Area */}
      <main className="flex-1 p-4 bg-dark-950 relative">
        <MapContainer 
          hotels={hotels}
          onBoundsChange={fetchHotelsInBounds}
          activeHotelId={activeHotelId}
          onMarkerClick={handleMarkerClick}
          targetLocation={targetLocation}
        />
      </main>

    </div>
  );
}

export default App;
