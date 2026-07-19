/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin,
  Thermometer,
  Wind,
  Droplets,
  Sun,
  Sunset,
  Sunrise,
  Cloud,
  Compass,
  AlertCircle,
  Loader2,
  TrendingUp,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

import { GeocodingResult, WeatherData, FavoriteCity } from './types';
import { getWeatherCondition, getWindDirection } from './utils/weatherUtils';
import SearchBox from './components/SearchBox';
import ForecastCard from './components/ForecastCard';
import WeatherChart from './components/WeatherChart';
import Recommendations from './components/Recommendations';

// Default starter city: New York
const DEFAULT_CITY: GeocodingResult = {
  id: 5128581,
  name: 'New York',
  latitude: 40.7128,
  longitude: -74.0060,
  country: 'United States',
  admin1: 'New York',
  timezone: 'America/New_York',
};

export default function App() {
  const [currentCity, setCurrentCity] = useState<GeocodingResult>(DEFAULT_CITY);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Favorites list loaded from localStorage
  const [favorites, setFavorites] = useState<FavoriteCity[]>(() => {
    try {
      const saved = localStorage.getItem('weather_intel_favorites');
      return saved ? JSON.parse(saved) : [
        {
          id: 'Tokyo-35.6895-139.6917',
          name: 'Tokyo',
          country: 'Japan',
          latitude: 35.6895,
          longitude: 139.6917,
          timezone: 'Asia/Tokyo',
        },
        {
          id: 'London-51.5074-0.1278',
          name: 'London',
          country: 'United Kingdom',
          latitude: 51.5074,
          longitude: -0.1278,
          timezone: 'Europe/London',
        }
      ];
    } catch {
      return [];
    }
  });

  // Save favorites to localStorage when they change
  useEffect(() => {
    localStorage.setItem('weather_intel_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Fetch weather forecast from Open-Meteo
  const fetchWeather = async (city: GeocodingResult) => {
    setLoading(true);
    setError(null);
    setSelectedDayIndex(0); // Reset selected day to today

    try {
      const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max&hourly=temperature_2m,precipitation_probability,weather_code,relative_humidity_2m&timezone=${encodeURIComponent(city.timezone || 'auto')}`;
      
      const response = await fetch(forecastUrl);
      if (!response.ok) {
        throw new Error('Failed to retrieve forecast. Server returned an error.');
      }

      const data = await response.json();
      setWeatherData(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while loading weather intelligence.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch weather on mount or when city changes
  useEffect(() => {
    fetchWeather(currentCity);
  }, [currentCity]);

  // Toggle favorite city
  const handleToggleFavorite = (city: FavoriteCity) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.latitude === city.latitude && f.longitude === city.longitude);
      if (exists) {
        return prev.filter((f) => f.latitude !== city.latitude || f.longitude !== city.longitude);
      } else {
        return [...prev, city];
      }
    });
  };

  const handleSelectCity = (city: GeocodingResult) => {
    setCurrentCity(city);
  };

  // Helper to trigger manual refresh
  const handleRefresh = () => {
    fetchWeather(currentCity);
  };

  // Format current local time of the loaded city timezone (or fallback to user local)
  const [localTimeStr, setLocalTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      try {
        const date = new Date();
        const formatted = date.toLocaleTimeString('en-US', {
          timeZone: currentCity.timezone || undefined,
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        });
        const dateFormatted = date.toLocaleDateString('en-US', {
          timeZone: currentCity.timezone || undefined,
          month: 'short',
          day: 'numeric',
          weekday: 'short',
        });
        setLocalTimeStr(`${dateFormatted} • ${formatted}`);
      } catch {
        setLocalTimeStr(new Date().toLocaleDateString() + ' • ' + new Date().toLocaleTimeString());
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 30000); // update every 30s
    return () => clearInterval(interval);
  }, [currentCity]);

  // Get current condition card meta
  const currentCondition = weatherData
    ? getWeatherCondition(weatherData.current.weather_code, weatherData.current.is_day === 1)
    : null;
  const CurrentIcon = currentCondition?.icon || Cloud;

  return (
    <div className="min-h-screen bg-[#020617] text-slate-50 flex flex-col antialiased relative overflow-hidden">
      {/* Atmospheric Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/15 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none"></div>

      {/* Top Header Navbar */}
      <header className="sticky top-0 bg-slate-950/40 border-b border-slate-900/60 z-40 backdrop-blur-md transition-colors duration-250">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo Title */}
          <div className="flex items-center space-x-3 select-none">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white font-display">AETHER<span className="text-indigo-400">INTEL</span></h1>
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Public Open-Meteo Engine</p>
            </div>
          </div>

          {/* Quick Refresh Status & Email */}
          <div className="flex items-center space-x-3 text-xs text-slate-400 font-medium">
            <button
              onClick={handleRefresh}
              title="Refresh Forecast Data"
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-slate-300 rounded-xl transition-all cursor-pointer font-bold"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
              <span>Refresh</span>
            </button>
            <span className="hidden sm:inline text-slate-800">|</span>
            <span className="hidden sm:inline font-mono text-[11px] bg-slate-950 px-2.5 py-1 rounded-lg text-slate-400 font-semibold border border-slate-850">
              ira.chakraborty@tigeranalytics.com
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-6 flex flex-col gap-6">
        
        {/* Row 1: Search Box Widget */}
        <div className="w-full">
          <SearchBox
            onSelectCity={handleSelectCity}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            currentCity={currentCity}
          />
        </div>

        {/* Global Error Alert Banner */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start space-x-3 text-rose-200 text-sm font-semibold"
          >
            <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-rose-300">Weather Intel Unreachable</p>
              <p className="text-rose-400 font-medium mt-0.5">{error}</p>
              <button
                onClick={handleRefresh}
                className="mt-2.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 underline flex items-center space-x-1 cursor-pointer"
              >
                <span>Retry fetching weather metrics</span>
              </button>
            </div>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {loading ? (
            /* Loading Skeleton Panel */
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-24 text-center z-10"
            >
              <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mb-4" />
              <p className="text-base font-bold text-slate-200 font-display">Analyzing Meteorological Telemetry...</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Fetching coordinate charts and geolocational weather indices for {currentCity.name}.
              </p>
            </motion.div>
          ) : weatherData && currentCondition ? (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-6 z-10"
            >
              {/* Row 2: Bento Grid layout - Hero Weather + Metrics */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Hero Card: Current Weather state */}
                <div
                  className="relative overflow-hidden rounded-[32px] border border-white/10 p-8 shadow-2xl flex flex-col justify-between min-h-[340px] lg:col-span-1 bg-white/5 backdrop-blur-xl group text-slate-100"
                  id="hero-weather-card"
                >
                  {/* Local Time & Location info */}
                  <div className="z-10">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-1.5 text-indigo-400 font-semibold bg-indigo-500/10 px-3 py-1 rounded-full text-xs border border-indigo-500/20 backdrop-blur-md">
                        <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="truncate max-w-[140px] text-indigo-300 font-bold">
                          {currentCity.name}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-400 font-mono">
                        {localTimeStr}
                      </span>
                    </div>

                    <div className="mt-2.5 text-slate-400 text-xs font-semibold px-1">
                      {[currentCity.admin1, currentCity.country].filter(Boolean).join(', ')}
                    </div>
                  </div>

                  {/* Temperature Display */}
                  <div className="z-10 my-4 flex items-baseline space-x-1">
                    <span className="text-7xl font-extrabold text-white tracking-tighter font-display">
                      {Math.round(weatherData.current.temperature_2m)}
                    </span>
                    <span className="text-3xl font-extrabold text-slate-400 relative -top-6">°C</span>
                  </div>

                  {/* Weather Status Description */}
                  <div className="z-10 flex items-center space-x-3">
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 shadow-lg">
                      <CurrentIcon className="w-8 h-8 text-indigo-300 drop-shadow-[0_0_10px_rgba(165,180,252,0.4)]" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">
                        Current Observation
                      </div>
                      <h2 className="text-xl font-extrabold text-white leading-tight">
                        {currentCondition.description}
                      </h2>
                    </div>
                  </div>

                  {/* Overlay Atmospheric Background Blur Accent */}
                  <div className="absolute right-0 bottom-0 translate-x-1/6 translate-y-1/6 opacity-20 w-44 h-44 rounded-full bg-indigo-500 blur-3xl z-0" />
                </div>

                {/* Grid of Bento-style Metric Widgets */}
                <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
                  
                  {/* Widget 1: Apparent (Feels Like) Temp */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-[24px] p-5 shadow-lg backdrop-blur-md hover:bg-slate-900/50 transition-colors flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Apparent Temp</span>
                      <Thermometer className="w-4 h-4 text-orange-400" />
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl font-black text-white font-display">
                        {Math.round(weatherData.current.apparent_temperature)}°C
                      </span>
                      <p className="text-[11px] text-slate-500 font-medium mt-1">
                        Feels like standard temperature indices.
                      </p>
                    </div>
                  </div>

                  {/* Widget 2: Humidity */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-[24px] p-5 shadow-lg backdrop-blur-md hover:bg-slate-900/50 transition-colors flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Humidity</span>
                      <Droplets className="w-4 h-4 text-sky-400" />
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl font-black text-white font-display">
                        {weatherData.current.relative_humidity_2m}%
                      </span>
                      <p className="text-[11px] text-slate-500 font-medium mt-1">
                        Relative moisture in surface atmosphere.
                      </p>
                    </div>
                  </div>

                  {/* Widget 3: Wind Speeds */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-[24px] p-5 shadow-lg backdrop-blur-md hover:bg-slate-900/50 transition-colors flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Wind Indicator</span>
                      <Wind className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div className="mt-3">
                      <div className="flex items-baseline space-x-1">
                        <span className="text-2xl font-black text-white font-display">
                          {weatherData.current.wind_speed_10m.toFixed(1)}
                        </span>
                        <span className="text-xs font-bold text-slate-400">km/h</span>
                      </div>
                      <div className="flex items-center text-[10px] text-slate-400 font-semibold mt-1">
                        <Compass className="w-3.5 h-3.5 text-indigo-400 mr-1 rotate-180" style={{ transform: `rotate(${weatherData.current.wind_direction_10m}deg)` }} />
                        <span>Vector: {getWindDirection(weatherData.current.wind_direction_10m)} ({weatherData.current.wind_direction_10m}°)</span>
                      </div>
                    </div>
                  </div>

                  {/* Widget 4: UV Index (Max Today) */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-[24px] p-5 shadow-lg backdrop-blur-md hover:bg-slate-900/50 transition-colors flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Max UV Index</span>
                      <Sun className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl font-black text-white font-display">
                        {weatherData.daily.uv_index_max?.[0]?.toFixed(1) || '0.0'}
                      </span>
                      <p className="text-[11px] text-slate-500 font-medium mt-1">
                        Peak ultraviolet radiation for today.
                      </p>
                    </div>
                  </div>

                  {/* Widget 5: Sunrise / Sunset */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-[24px] p-5 shadow-lg backdrop-blur-md hover:bg-slate-900/50 transition-colors flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Sol Cycles</span>
                      <Sunrise className="w-4 h-4 text-amber-500" />
                    </div>
                    <div className="mt-2.5 space-y-1.5">
                      <div className="flex items-center text-xs font-bold text-slate-300">
                        <Sunrise className="w-3.5 h-3.5 text-amber-400 mr-1.5" />
                        <span>
                          {weatherData.daily.sunrise?.[0]
                            ? new Date(weatherData.daily.sunrise[0]).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
                            : '--:--'}
                        </span>
                      </div>
                      <div className="flex items-center text-xs font-bold text-slate-300">
                        <Sunset className="w-3.5 h-3.5 text-orange-400 mr-1.5" />
                        <span>
                          {weatherData.daily.sunset?.[0]
                            ? new Date(weatherData.daily.sunset[0]).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
                            : '--:--'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Widget 6: Cloud Cover */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-[24px] p-5 shadow-lg backdrop-blur-md hover:bg-slate-900/50 transition-colors flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Cloud Cover</span>
                      <Cloud className="w-4 h-4 text-indigo-300" />
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl font-black text-white font-display">
                        {weatherData.current.cloud_cover}%
                      </span>
                      <p className="text-[11px] text-slate-500 font-medium mt-1">
                        Percentage of skies filled with cloud layer.
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Row 3: 7-Day Forecast Row Title */}
              <div>
                <div className="flex items-center space-x-2 mb-4">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-slate-500">7-Day Meteorological Forecast</span>
                  <div className="h-[1px] flex-grow bg-slate-900" />
                  <span className="text-xs text-slate-500 font-bold italic">Click any card to inspect details</span>
                </div>
                
                {/* Daily Cards Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3.5">
                  {weatherData.daily.time.map((time, idx) => (
                    <ForecastCard
                      key={time}
                      date={time}
                      weatherCode={weatherData.daily.weather_code[idx]}
                      tempMax={weatherData.daily.temperature_2m_max[idx]}
                      tempMin={weatherData.daily.temperature_2m_min[idx]}
                      precipProb={weatherData.daily.precipitation_probability_max?.[idx] || 0}
                      uvIndex={weatherData.daily.uv_index_max?.[idx]}
                      index={idx}
                      isSelected={selectedDayIndex === idx}
                      onSelect={() => setSelectedDayIndex(idx)}
                    />
                  ))}
                </div>
              </div>

              {/* Row 4: Weather Charts component */}
              <WeatherChart data={weatherData} selectedDayIndex={selectedDayIndex} />

              {/* Row 5: Recommendation Insights Widget */}
              <Recommendations data={weatherData} />

            </motion.div>
          ) : (
            /* Standby State */
            <div className="flex flex-col items-center justify-center py-20 text-center z-10">
              <Sparkles className="w-12 h-12 text-slate-600 mb-2 animate-pulse" />
              <p className="text-sm font-semibold text-slate-400">Awaiting Weather Search Query</p>
              <p className="text-xs text-slate-500 mt-1">Search for a location using the input search bar above.</p>
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Styled Footer */}
      <footer className="px-8 py-8 mt-16 border-t border-slate-950 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-600 font-mono uppercase tracking-[3px] gap-4">
        <span>Live Satellite Uplink Active</span>
        <span>Open-Meteo Integration &bull; Geocoding Engine 1.0</span>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
          System Optimal
        </div>
      </footer>
    </div>
  );
}

