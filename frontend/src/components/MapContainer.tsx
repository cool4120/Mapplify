import { useRef, useCallback, useEffect, useState } from 'react';
import Map, { Marker, NavigationControl, GeolocateControl, MapRef } from 'react-map-gl/maplibre';
import { Hotel, Bounds } from '../types';
import { SearchResult } from '../api/search';
import { MapPin } from 'lucide-react';
import 'maplibre-gl/dist/maplibre-gl.css';

interface MapContainerProps {
  hotels: Hotel[];
  onBoundsChange: (bounds: Bounds) => void;
  activeHotelId?: string | null;
  onMarkerClick?: (id: string) => void;
  targetLocation?: SearchResult | null;
}

export const MapContainer = ({ hotels, onBoundsChange, activeHotelId, onMarkerClick, targetLocation }: MapContainerProps) => {

  const mapRef = useRef<MapRef | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  const handleMoveEnd = useCallback(() => {
    if (!mapRef.current) return;
    const bounds = mapRef.current.getMap().getBounds();
    if (bounds) {
      onBoundsChange({
        north: bounds.getNorth(),
        south: bounds.getSouth(),
        east: bounds.getEast(),
        west: bounds.getWest()
      });
    }
  }, [onBoundsChange]);

  const handleMapLoad = useCallback(() => {
    setIsMapLoaded(true);
    handleMoveEnd();
  }, [handleMoveEnd]);

  // Synchronously drive the map perfectly directly from Omnibar selection events!
  useEffect(() => {
    if (isMapLoaded && targetLocation && mapRef.current) {
      if (targetLocation.bounds) {
        mapRef.current.fitBounds(
          [
            [targetLocation.bounds.west, targetLocation.bounds.south],
            [targetLocation.bounds.east, targetLocation.bounds.north]
          ],
          { padding: 50, duration: 2500 }
        );
      } else {
        mapRef.current.flyTo({
          center: [targetLocation.lng, targetLocation.lat],
          zoom: 15,
          duration: 2500
        });
      }
    }
  }, [targetLocation, isMapLoaded]);

  // Request actual physical hardware geolocation from the browser to set Default bounds
  // Wait until `isMapLoaded` flips to true to prevent MapRef hydration race conditions!
  useEffect(() => {
    if (isMapLoaded && !targetLocation && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          mapRef.current?.flyTo({
            center: [position.coords.longitude, position.coords.latitude],
            zoom: 14,
            duration: 3000
          });
        },
        (error) => console.log('Location services were denied or timed out securely.', error),
        { enableHighAccuracy: false, timeout: 5000 }
      );
    }
  }, [isMapLoaded]); // Run strictly once after map load finishes initializing

  return (
    <div className="w-full h-full relative overflow-hidden bg-dark-900 rounded-2xl shadow-xl border border-dark-700/50">
      <Map
        ref={mapRef}
        initialViewState={{
          longitude: -0.12, 
          latitude: 51.50, // Hardcoded London center (Only applies before Geolocation snaps)
          zoom: 11
        }}
        mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
        onMoveEnd={handleMoveEnd}
        onLoad={handleMapLoad} 
      >
        <GeolocateControl position="top-right" trackUserLocation={true} />
        <NavigationControl position="top-right" />
        
        {hotels.map((hotel) => {
          const isActive = activeHotelId === hotel._id;
          
          return (
            <Marker
              key={hotel._id}
              longitude={hotel.location.coordinates[0]}
              latitude={hotel.location.coordinates[1]}
              anchor="bottom"
              style={{ zIndex: isActive ? 50 : 1 }}
            >
              <div 
                onClick={(e) => {
                  e.stopPropagation();
                  if (onMarkerClick) onMarkerClick(hotel._id);
                }}
                className={`relative group cursor-pointer flex flex-col items-center justify-center transform transition-all drop-shadow-xl ${isActive ? 'scale-125 mb-3 z-50' : 'hover:scale-110 mb-1 z-10'}`}
              >
                {/* 
                  Aesthetic Fix: Added border-dark-900 mathematically forces visual 
                  separation when hundreds of pins overlap! Added flex centering to 
                  guarantee perfect circle rendering against SVG descender spacing.
                */}
                <div className={`flex items-center justify-center rounded-full p-2 text-white shadow-[0_4px_10px_rgba(0,0,0,0.5)] border-2 border-dark-900 transition-colors ${isActive ? 'bg-primary-400 ring-2 ring-primary-500/50' : 'bg-primary-600 group-hover:bg-primary-500'}`}>
                  <MapPin size={isActive ? 16 : 14} className="text-white"/>
                </div>
                
                {/* 
                  Tooltip with a built-in tiny downward pointing CSS arrow 
                */}
                <div className={`absolute bottom-full mb-2 w-max max-w-[200px] text-center transition-all bg-dark-800 text-gray-100 text-xs px-3 py-2 rounded-lg border border-dark-600 shadow-2xl pointer-events-none origin-bottom 
                  after:content-[''] after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-[6px] after:border-transparent after:border-t-dark-600
                  before:content-[''] before:absolute before:-bottom-[10px] before:left-1/2 before:-translate-x-1/2 before:border-[5px] before:border-transparent before:border-t-dark-800 before:z-10
                  ${isActive ? 'opacity-100 scale-100 -translate-y-2' : 'opacity-0 scale-95 translate-y-0 group-hover:opacity-100 group-hover:-translate-y-2 group-hover:scale-100 z-50'}`}>
                  <div className="font-semibold truncate">{hotel.name}</div>
                  <div className="font-bold text-primary-400 mt-0.5 text-sm">${hotel.price}</div>
                </div>
              </div>
            </Marker>
          );
        })}
      </Map>
    </div>
  );
};
