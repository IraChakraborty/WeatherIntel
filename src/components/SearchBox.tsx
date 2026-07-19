import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, Loader2, Star, StarOff } from 'lucide-react';
import { GeocodingResult, FavoriteCity } from '../types';

interface SearchBoxProps {
  onSelectCity: (city: GeocodingResult) => void;
  favorites: FavoriteCity[];
  onToggleFavorite: (city: FavoriteCity) => void;
  currentCity?: GeocodingResult;
}

export default function SearchBox({
  onSelectCity,
  favorites,
  onToggleFavorite,
  currentCity,
}: SearchBoxProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch cities from Open-Meteo Geocoding API
  const searchCities = async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setResults([]);
      setErrorMsg(null);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          searchQuery
        )}&count=6&language=en&format=json`
      );
      
      if (!response.ok) {
        throw new Error('Search failed. Please try again.');
      }
      
      const data = await response.json();
      if (data.results && data.results.length > 0) {
        setResults(data.results);
        setIsOpen(true);
      } else {
        setResults([]);
        setErrorMsg('No cities found matching that name');
        setIsOpen(true);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error connecting to geocoding services');
      setIsOpen(true);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search trigger as user types
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (query.trim().length >= 2) {
      debounceTimer.current = setTimeout(() => {
        searchCities(query);
      }, 400);
    } else {
      setResults([]);
      setIsOpen(false);
    }

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [query]);

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setErrorMsg(null);
  };

  const handleSelect = (city: GeocodingResult) => {
    onSelectCity(city);
    setQuery(''); // Clear query after selection
    setIsOpen(false);
  };

  const isCurrentFavorite = currentCity
    ? favorites.some((f) => f.latitude === currentCity.latitude && f.longitude === currentCity.longitude)
    : false;

  const handleFavoriteClick = () => {
    if (!currentCity) return;
    const fav: FavoriteCity = {
      id: `${currentCity.name}-${currentCity.latitude.toFixed(4)}-${currentCity.longitude.toFixed(4)}`,
      name: currentCity.name,
      country: currentCity.country,
      admin1: currentCity.admin1,
      country_code: currentCity.country_code,
      latitude: currentCity.latitude,
      longitude: currentCity.longitude,
      timezone: currentCity.timezone,
    };
    onToggleFavorite(fav);
  };

  return (
    <div className="relative w-full z-35" ref={dropdownRef} id="city-search-container">
      {/* Search Input Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (results.length > 0 || errorMsg) setIsOpen(true);
            }}
            placeholder="Search city (e.g. London, Tokyo)..."
            className="w-full pl-11 pr-10 py-3 rounded-full bg-slate-900/60 border border-slate-700/50 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 backdrop-blur-sm text-sm font-semibold text-slate-100 placeholder-slate-500 shadow-lg transition-all duration-200"
          />
          {loading && (
            <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400 animate-spin" />
          )}
          {!loading && query && (
            <button
              onClick={handleClear}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 focus:outline-none"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Favorite Action Button */}
        {currentCity && (
          <button
            onClick={handleFavoriteClick}
            title={isCurrentFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
            className={`p-3 rounded-full border transition-all duration-200 shadow-lg flex-shrink-0 cursor-pointer
              ${
                isCurrentFavorite
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-400 hover:bg-amber-500/30'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-400 hover:text-amber-400'
              }
            `}
          >
            {isCurrentFavorite ? <Star className="w-5 h-5 fill-amber-400 text-amber-400" /> : <StarOff className="w-5 h-5" />}
          </button>
        )}
      </div>

      {/* Autocomplete Dropdown List */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50 backdrop-blur-md">
          {errorMsg ? (
            <div className="p-4 text-center text-xs font-semibold text-slate-400 bg-slate-950/40">
              {errorMsg}
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {results.map((city) => (
                <button
                  key={`${city.id}-${city.latitude}-${city.longitude}`}
                  onClick={() => handleSelect(city)}
                  className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-slate-800/80 transition-colors text-left text-xs font-semibold text-slate-300"
                >
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    <div>
                      <span className="text-slate-100 text-sm font-bold">{city.name}</span>
                      <span className="text-slate-500 text-xs ml-2">
                        {[city.admin1, city.country].filter(Boolean).join(', ')}
                      </span>
                    </div>
                  </div>
                  {city.country_code && (
                    <span className="text-slate-400 bg-slate-800 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider font-mono border border-slate-700/50">
                      {city.country_code}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Favorites / Common Quick Shortcuts */}
      <div className="flex flex-wrap items-center gap-1.5 mt-3">
        <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center select-none">
          <Star className="w-3.5 h-3.5 mr-1 text-amber-400 fill-amber-400/40" />
          Favorites:
        </span>
        {favorites.length === 0 ? (
          <span className="text-xs text-slate-500 font-medium italic select-none">
            No favorite cities yet. Search and click star icon to add!
          </span>
        ) : (
          favorites.map((fav) => (
            <button
              key={fav.id}
              onClick={() =>
                onSelectCity({
                  id: Math.random(),
                  name: fav.name,
                  latitude: fav.latitude,
                  longitude: fav.longitude,
                  timezone: fav.timezone,
                  country: fav.country,
                  admin1: fav.admin1,
                })
              }
              className="text-xs font-bold px-3 py-1 rounded-full bg-white/5 hover:bg-indigo-500/20 border border-white/5 hover:border-indigo-500/30 text-slate-300 hover:text-white cursor-pointer shadow-md transition-all duration-200"
            >
              {fav.name}
              {fav.country_code || fav.country ? `, ${fav.country_code || fav.country?.substring(0, 3)}` : ''}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
