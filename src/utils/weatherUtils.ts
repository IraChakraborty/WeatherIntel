import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  CloudLightning,
  Wind,
  Droplets,
  SunDim,
  Eye,
  Umbrella,
  Thermometer,
  ShieldAlert,
  Compass
} from 'lucide-react';
import React from 'react';
import { WeatherData } from '../types';

export interface WeatherCondition {
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  textColor: string;
  badgeColor: string;
}

export function getWeatherCondition(code: number, isDay: boolean = true): WeatherCondition {
  // WMO Weather interpretation codes (WMOCode)
  switch (code) {
    case 0:
      return {
        description: 'Clear Sky',
        icon: isDay ? Sun : Moon,
        gradient: isDay ? 'from-amber-400/20 via-orange-400/10 to-transparent' : 'from-slate-900 via-indigo-950 to-slate-950',
        textColor: isDay ? 'text-amber-600' : 'text-indigo-400',
        badgeColor: isDay ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-900 text-indigo-300 border-indigo-900',
      };
    case 1:
    case 2:
    case 3:
      return {
        description: code === 1 ? 'Mainly Clear' : code === 2 ? 'Partly Cloudy' : 'Overcast',
        icon: isDay ? CloudSun : CloudMoon,
        gradient: isDay ? 'from-sky-300/20 via-blue-200/10 to-transparent' : 'from-slate-800 via-indigo-950/40 to-slate-950',
        textColor: isDay ? 'text-sky-600' : 'text-slate-400',
        badgeColor: isDay ? 'bg-sky-50 text-sky-700 border-sky-100' : 'bg-slate-900 text-slate-300 border-slate-800',
      };
    case 45:
    case 48:
      return {
        description: 'Foggy',
        icon: CloudFog,
        gradient: 'from-gray-300/20 via-slate-200/10 to-transparent',
        textColor: 'text-zinc-500',
        badgeColor: 'bg-zinc-50 text-zinc-700 border-zinc-200',
      };
    case 51:
    case 53:
    case 55:
      return {
        description: 'Drizzle',
        icon: CloudDrizzle,
        gradient: 'from-blue-300/25 via-indigo-200/10 to-transparent',
        textColor: 'text-blue-500',
        badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    case 56:
    case 57:
      return {
        description: 'Freezing Drizzle',
        icon: CloudSnow,
        gradient: 'from-sky-300/30 via-teal-100/10 to-transparent',
        textColor: 'text-sky-500',
        badgeColor: 'bg-sky-50/50 text-sky-700 border-sky-200',
      };
    case 61:
    case 63:
    case 65:
      return {
        description: code === 61 ? 'Slight Rain' : code === 63 ? 'Moderate Rain' : 'Heavy Rain',
        icon: CloudRain,
        gradient: 'from-indigo-400/20 via-blue-300/10 to-transparent',
        textColor: 'text-indigo-600',
        badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      };
    case 66:
    case 67:
      return {
        description: 'Freezing Rain',
        icon: CloudSnow,
        gradient: 'from-teal-300/20 via-sky-200/10 to-transparent',
        textColor: 'text-teal-600',
        badgeColor: 'bg-teal-50 text-teal-700 border-teal-200',
      };
    case 71:
    case 73:
    case 75:
      return {
        description: code === 71 ? 'Light Snow' : code === 73 ? 'Moderate Snow' : 'Heavy Snow',
        icon: CloudSnow,
        gradient: 'from-sky-100/30 via-slate-100/20 to-transparent',
        textColor: 'text-sky-500',
        badgeColor: 'bg-slate-50 text-slate-700 border-slate-200',
      };
    case 77:
      return {
        description: 'Snow Grains',
        icon: CloudSnow,
        gradient: 'from-sky-100/30 via-slate-50/10 to-transparent',
        textColor: 'text-sky-600',
        badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
      };
    case 80:
    case 81:
    case 82:
      return {
        description: 'Rain Showers',
        icon: CloudRainWind,
        gradient: 'from-indigo-500/25 via-slate-300/10 to-transparent',
        textColor: 'text-indigo-600',
        badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-300',
      };
    case 85:
    case 86:
      return {
        description: 'Snow Showers',
        icon: CloudSnow,
        gradient: 'from-sky-200/25 via-slate-200/10 to-transparent',
        textColor: 'text-sky-500',
        badgeColor: 'bg-sky-50 text-sky-600 border-sky-200',
      };
    case 95:
    case 96:
    case 99:
      return {
        description: 'Thunderstorm',
        icon: CloudLightning,
        gradient: 'from-purple-500/20 via-slate-800/15 to-transparent',
        textColor: 'text-purple-600',
        badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
      };
    default:
      return {
        description: 'Unknown Conditions',
        icon: Cloud,
        gradient: 'from-slate-200/20 to-transparent',
        textColor: 'text-slate-600',
        badgeColor: 'bg-slate-50 text-slate-700 border-slate-200',
      };
  }
}

export interface RecommendationItem {
  id: string;
  category: 'activity' | 'clothing' | 'warning' | 'gear';
  title: string;
  message: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

export function generatePlanningRecommendations(data: WeatherData): RecommendationItem[] {
  const recommendations: RecommendationItem[] = [];
  const cur = data.current;
  const temp = cur.temperature_2m;
  const code = cur.weather_code;
  const uvMax = data.daily.uv_index_max?.[0] || 0;
  const rainProb = data.daily.precipitation_probability_max?.[0] || 0;
  const wind = cur.wind_speed_10m;

  // Temp-based advice
  if (temp >= 30) {
    recommendations.push({
      id: 'temp-hot',
      category: 'clothing',
      title: 'Beat the Heat',
      message: 'Wear extremely lightweight, breathable fabrics. Light colors will reflect the sun.',
      icon: Thermometer,
      color: 'text-orange-500 bg-orange-50 border-orange-200',
    });
    recommendations.push({
      id: 'temp-hot-activity',
      category: 'activity',
      title: 'Outdoor Advisory',
      message: 'Stay well-hydrated. Avoid strenuous outdoor activities between 11 AM and 3 PM.',
      icon: ShieldAlert,
      color: 'text-amber-600 bg-amber-50 border-amber-200',
    });
  } else if (temp >= 18 && temp < 26) {
    recommendations.push({
      id: 'temp-pleasant',
      category: 'activity',
      title: 'Ideal Outdoor Weather',
      message: 'Perfect conditions for walks, running, hiking, or dining on outdoor patios!',
      icon: Sun,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    });
  } else if (temp >= 5 && temp < 13) {
    recommendations.push({
      id: 'temp-cool',
      category: 'clothing',
      title: 'Chilly Vibes',
      message: 'A light-to-medium jacket or sweater layering is highly recommended.',
      icon: Thermometer,
      color: 'text-sky-500 bg-sky-50 border-sky-100',
    });
  } else if (temp < 5) {
    recommendations.push({
      id: 'temp-cold',
      category: 'clothing',
      title: 'Winter Layers Required',
      message: 'Bundle up in thermal layers, a heavy coat, scarf, and insulated gloves.',
      icon: Thermometer,
      color: 'text-blue-600 bg-blue-50 border-blue-200',
    });
  }

  // Precipitation-based advice
  if (code >= 51 && code <= 67) {
    recommendations.push({
      id: 'rain-active',
      category: 'gear',
      title: 'Umbrella Required',
      message: 'Rain is falling. An umbrella, waterproof raincoat, and water-resistant shoes are highly recommended.',
      icon: Umbrella,
      color: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    });
  } else if (code >= 71 && code <= 77) {
    recommendations.push({
      id: 'snow-active',
      category: 'warning',
      title: 'Slippery Surfaces',
      message: 'Snow falling. Wear warm, high-grip winter boots and allow extra travel time.',
      icon: ShieldAlert,
      color: 'text-slate-600 bg-slate-100 border-slate-300',
    });
  } else if (code >= 80 && code <= 82) {
    recommendations.push({
      id: 'shower-active',
      category: 'gear',
      title: 'Sudden Showers',
      message: 'Active rain showers in the area. Keep a raincoat close at hand.',
      icon: Umbrella,
      color: 'text-blue-500 bg-blue-50 border-blue-200',
    });
  } else if (rainProb > 50 && code < 51) {
    recommendations.push({
      id: 'rain-probable',
      category: 'gear',
      title: 'Rain Expected Later',
      message: `There is a high chance of rain today (${rainProb}%). Consider carrying a travel umbrella today.`,
      icon: Umbrella,
      color: 'text-blue-500 bg-blue-50/60 border-blue-100',
    });
  }

  // Thunderstorm
  if (code >= 95) {
    recommendations.push({
      id: 'lightning-active',
      category: 'warning',
      title: 'Seek Safe Shelter',
      message: 'Active thunderstorms. Avoid tall trees and open fields; stay indoors when thunder roars.',
      icon: ShieldAlert,
      color: 'text-red-600 bg-red-50 border-red-200',
    });
  }

  // UV-based advice
  if (uvMax >= 6) {
    recommendations.push({
      id: 'uv-high',
      category: 'warning',
      title: 'Very High UV Index',
      message: `UV index today is high (${uvMax.toFixed(1)}). Apply SPF 30+ sunscreen, wear a hat, and wear UV sunglasses.`,
      icon: SunDim,
      color: 'text-amber-500 bg-amber-50 border-amber-200',
    });
  } else if (uvMax >= 3 && uvMax < 6) {
    recommendations.push({
      id: 'uv-moderate',
      category: 'clothing',
      title: 'Moderate UV Exposure',
      message: `UV index is ${uvMax.toFixed(1)}. Protection is recommended if spending more than 45 minutes in direct midday sun.`,
      icon: SunDim,
      color: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    });
  }

  // Wind-based advice
  if (wind >= 25) {
    recommendations.push({
      id: 'wind-high',
      category: 'warning',
      title: 'High Wind Advisory',
      message: `Strong winds of ${wind.toFixed(0)} km/h. Secure loose outdoor items and be prepared for strong head/crosswinds.`,
      icon: Wind,
      color: 'text-teal-600 bg-teal-50 border-teal-200',
    });
  }

  return recommendations;
}

// Convert wind direction in degrees to compass direction
export function getWindDirection(deg: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(((deg %= 360) < 0 ? deg + 360 : deg) / 22.5) % 16;
  return directions[index];
}

// Format date to local readable format
export function formatDayName(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00'); // append time to avoid timezone offset shifts
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatDateLabel(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
