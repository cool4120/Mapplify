import { forwardRef } from 'react';
import { Hotel } from '../types';
import { MapPin } from 'lucide-react';

interface HotelCardProps {
  hotel: Hotel;
  isActive?: boolean;
  onClick?: () => void;
}

export const HotelCard = forwardRef<HTMLDivElement, HotelCardProps>(({ hotel, isActive, onClick }, ref) => {
  return (
    <div 
      ref={ref}
      onClick={onClick}
      className={`glass-panel p-4 rounded-xl flex flex-col gap-3 transition-all cursor-pointer group ${isActive ? 'scale-[1.02] border-primary-500 shadow-[0_0_15px_rgba(20,184,166,0.3)] bg-dark-800' : 'hover:scale-[1.02] hover:border-primary-500/50'}`}
    >
      <div className="flex justify-between items-start gap-2">
        <h3 className={`text-lg font-bold leading-tight transition-colors line-clamp-2 ${isActive ? 'text-primary-400' : 'text-gray-100 group-hover:text-primary-500'}`}>
          {hotel.name}
        </h3>
        
        {/* Aesthetic Fix: The Price Badge! Extracts price from standard typography plane */}
        <div className={`shrink-0 flex items-baseline gap-0.5 px-3 py-1.5 rounded-lg font-bold border transition-colors ${isActive ? 'bg-primary-500 text-white border-primary-400' : 'bg-primary-500/10 text-primary-400 border-primary-500/20 group-hover:bg-primary-500/20'}`}>
          <span className="text-[10px] uppercase tracking-wider opacity-60">USD</span>
          <span className="text-base">${hotel.price}</span>
        </div>
      </div>

      {hotel.description && !hotel.description.includes('OpenStreetMap') && (
        <p className="text-xs text-gray-500 italic line-clamp-1">
          {hotel.description}
        </p>
      )}
      
      {(hotel.locality || hotel.city) && (
        <div className="flex items-center justify-between mt-1 pt-3 border-t border-dark-700/50">
          <div className="flex items-center gap-1.5 text-xs font-mono text-gray-500 w-full overflow-hidden">
            <MapPin size={12} className={`shrink-0 ${isActive ? 'text-primary-400' : 'text-gray-600'}`} />
            <span className="truncate">
               <span className="font-sans text-gray-400 tracking-wide">
                 {[hotel.locality, hotel.city].filter(Boolean).join(', ')}
               </span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
});
