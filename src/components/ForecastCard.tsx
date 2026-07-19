import React from 'react';
import { motion } from 'motion/react';
import { Droplets, SunDim } from 'lucide-react';
import { getWeatherCondition, formatDayName, formatDateLabel } from '../utils/weatherUtils';

export interface ForecastCardProps {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipProb: number;
  uvIndex?: number;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
}

export const ForecastCard: React.FC<ForecastCardProps> = ({
  date,
  weatherCode,
  tempMax,
  tempMin,
  precipProb,
  uvIndex,
  index,
  isSelected,
  onSelect,
}) => {
  const cond = getWeatherCondition(weatherCode, true);
  const Icon = cond.icon;

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        delay: index * 0.05,
        type: 'spring',
        stiffness: 100,
        damping: 15,
      },
    },
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{ y: -4, scale: 1.02 }}
      onClick={onSelect}
      className={`relative flex flex-col items-center justify-between p-4 rounded-2xl cursor-pointer border transition-all duration-300 select-none
        ${
          isSelected
            ? 'bg-indigo-500/20 border-indigo-400/30 shadow-xl shadow-indigo-500/10 text-white'
            : 'bg-white/5 hover:bg-white/10 border-white/5 hover:border-white/10 text-slate-300'
        }
      `}
      id={`forecast-card-${index}`}
    >
      {/* Selection Glow */}
      {isSelected && (
        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
      )}

      {/* Date */}
      <div className="text-center">
        <p className={`text-sm font-bold ${isSelected ? 'text-indigo-300' : 'text-slate-300'}`}>{formatDayName(date)}</p>
        <p className={`text-xs font-mono mt-0.5 ${isSelected ? 'text-indigo-400/70' : 'text-slate-500'}`}>{formatDateLabel(date)}</p>
      </div>

      {/* Weather Icon & Description */}
      <div className="flex flex-col items-center my-3">
        <div className={`p-3 rounded-full mb-1 bg-white/5 border border-white/10`}>
          <Icon className={`w-6 h-6 ${isSelected ? 'text-indigo-300' : 'text-slate-300'}`} />
        </div>
        <p className={`text-[11px] font-medium text-center max-w-[85px] truncate ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
          {cond.description}
        </p>
      </div>

      {/* Temp & precipitation */}
      <div className="w-full text-center">
        <div className="flex items-center justify-center space-x-1.5">
          <span className="text-sm font-bold text-white">{Math.round(tempMax)}°</span>
          <span className="text-xs text-slate-500">/</span>
          <span className="text-xs font-semibold text-slate-400">{Math.round(tempMin)}°</span>
        </div>

        {/* Rain or UV Indicators */}
        <div className="flex items-center justify-center space-x-2 mt-2">
          {precipProb > 0 && (
            <div className="flex items-center text-[10px] font-bold text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded-full border border-blue-500/20">
              <Droplets className="w-3 h-3 mr-0.5 text-blue-400" />
              <span>{precipProb}%</span>
            </div>
          )}

          {uvIndex !== undefined && uvIndex >= 3 && (
            <div className="flex items-center text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-full border border-amber-500/20">
              <SunDim className="w-3 h-3 mr-0.5 text-amber-400" />
              <span>UV {uvIndex.toFixed(0)}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ForecastCard;
