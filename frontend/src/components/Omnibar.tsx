import { useState, useRef, useEffect } from 'react';
import { Search, MapPin, Building2, Loader2, X } from 'lucide-react';
import { useOmniSearch } from '../hooks/useOmniSearch';
import { SearchResult } from '../api/search';

interface OmnibarProps {
  onSelectResult: (result: SearchResult) => void;
}

export const Omnibar = ({ onSelectResult }: OmnibarProps) => {
  const { query, setQuery, results, isLoading } = useOmniSearch();
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close dropdown if clicking natively outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (r: SearchResult) => {
    onSelectResult(r);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative w-full max-w-md mx-auto z-50">
      <div className={`relative flex items-center w-full h-12 rounded-xl bg-dark-800 border transition-all ${isOpen && query.length > 0 ? 'border-primary-500 shadow-[0_0_15px_rgba(20,184,166,0.3)]' : 'border-dark-700 hover:border-dark-600'}`}>
        <div className="pl-4 text-gray-400">
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
        </div>
        
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search places or specific stays..."
          className="w-full bg-transparent border-none text-gray-100 placeholder-gray-500 px-3 py-2 outline-none focus:ring-0"
        />

        {query && (
          <button 
            onClick={() => setQuery('')}
            className="pr-4 text-gray-500 hover:text-gray-300 transition-colors"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {isOpen && query.length >= 2 && (
        <div className="absolute top-full mt-2 w-full bg-dark-800 border border-dark-700 rounded-xl shadow-2xl overflow-hidden glass-panel max-h-96 overflow-y-auto custom-scrollbar">
          {results.length === 0 && !isLoading ? (
            <div className="p-4 text-center text-gray-500 text-sm">
              No results found for "{query}".
            </div>
          ) : (
            <ul className="py-2">
              {results.map((r, idx) => (
                <li 
                  key={`${r.id}-${idx}`}
                  onClick={() => handleSelect(r)}
                  className="px-4 py-3 hover:bg-dark-700 flex items-start gap-3 cursor-pointer group transition-colors border-b border-dark-700/50 last:border-0"
                >
                  <div className={`mt-0.5 p-1.5 rounded-md ${r.type === 'location' ? 'bg-blue-900/30 text-blue-400' : 'bg-primary-900/30 text-primary-400'}`}>
                    {r.type === 'location' ? <MapPin size={18} /> : <Building2 size={18} />}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-gray-200 group-hover:text-primary-400 transition-colors">
                      {r.name}
                    </span>
                    <span className="text-xs text-gray-500 truncate max-w-[250px]">
                      {r.description}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
