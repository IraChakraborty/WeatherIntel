import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { Thermometer, Droplets, Calendar, Clock } from 'lucide-react';
import { WeatherData } from '../types';
import { formatDayName, formatDateLabel } from '../utils/weatherUtils';

interface WeatherChartProps {
  data: WeatherData;
  selectedDayIndex: number;
}

export default function WeatherChart({ data, selectedDayIndex }: WeatherChartProps) {
  const [chartMode, setChartMode] = useState<'hourly' | 'daily'>('hourly');

  // Prepare hourly data for the selected day (24 hours)
  const startIdx = selectedDayIndex * 24;
  const endIdx = startIdx + 24;
  
  const hourlyChartData = [];
  for (let i = startIdx; i < endIdx; i++) {
    if (data.hourly.time[i] !== undefined) {
      const timeStr = data.hourly.time[i];
      // Create a date. To handle safari/mobile date parsing, we replace space with T if needed, or just parse direct ISO.
      const date = new Date(timeStr);
      const hour = date.getHours();
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const formattedHour = `${hour % 12 || 12} ${ampm}`;
      
      hourlyChartData.push({
        time: formattedHour,
        rawHour: hour,
        temperature: parseFloat(data.hourly.temperature_2m[i].toFixed(1)),
        precipProb: data.hourly.precipitation_probability[i],
      });
    }
  }

  // Prepare 7-day daily chart data
  const dailyChartData = data.daily.time.map((timeStr, idx) => {
    return {
      day: formatDayName(timeStr),
      date: formatDateLabel(timeStr),
      high: parseFloat(data.daily.temperature_2m_max[idx].toFixed(1)),
      low: parseFloat(data.daily.temperature_2m_min[idx].toFixed(1)),
      precipProb: data.daily.precipitation_probability_max?.[idx] || 0,
    };
  });

  const selectedDayLabel = data.daily.time[selectedDayIndex]
    ? `${formatDayName(data.daily.time[selectedDayIndex])}, ${formatDateLabel(data.daily.time[selectedDayIndex])}`
    : 'Selected Day';

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-[32px] p-6 shadow-lg backdrop-blur-xl relative" id="weather-intelligence-chart">
      {/* Header and Toggles */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-200 tracking-tight flex items-center">
            {chartMode === 'hourly' ? (
              <>
                <Clock className="w-5 h-5 mr-2 text-indigo-400" />
                <span>Hourly Outlook</span>
              </>
            ) : (
              <>
                <Calendar className="w-5 h-5 mr-2 text-indigo-400" />
                <span>7-Day Temperature Trend</span>
              </>
            )}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {chartMode === 'hourly'
              ? `Interactive temperature & precipitation for ${selectedDayLabel}`
              : 'Weekly temperature spread & max precipitation chance'}
          </p>
        </div>

        {/* Toggles */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-850 self-start sm:self-auto">
          <button
            onClick={() => setChartMode('hourly')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-250 select-none cursor-pointer
              ${
                chartMode === 'hourly'
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-slate-500 hover:text-slate-300'
              }
            `}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Hourly</span>
          </button>
          <button
            onClick={() => setChartMode('daily')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-250 select-none cursor-pointer
              ${
                chartMode === 'daily'
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-slate-500 hover:text-slate-300'
              }
            `}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>7-Day Trend</span>
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === 'hourly' ? (
            <AreaChart data={hourlyChartData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="precipGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="time"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis
                yAxisId="left"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={['auto', 'auto']}
                unit="°"
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#38bdf8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={[0, 100]}
                unit="%"
                hide={hourlyChartData.every((item) => item.precipProb === 0)}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const tempVal = payload.find((p) => p.name === 'temp')?.value;
                    const precipVal = payload.find((p) => p.name === 'precip')?.value;
                    return (
                      <div className="bg-slate-950/95 text-white p-3 rounded-xl shadow-2xl border border-slate-800 text-xs font-sans backdrop-blur-md">
                        <p className="font-semibold text-slate-300 mb-1.5">{payload[0].payload.time}</p>
                        <div className="space-y-1">
                          <p className="flex items-center space-x-1.5">
                            <span className="w-2 h-2 rounded-full bg-indigo-400" />
                            <span className="text-slate-400">Temp:</span>
                            <span className="font-bold">{tempVal}°C</span>
                          </p>
                          {precipVal !== undefined && precipVal > 0 && (
                            <p className="flex items-center space-x-1.5">
                              <span className="w-2 h-2 rounded-full bg-sky-400" />
                              <span className="text-slate-400">Precipitation:</span>
                              <span className="font-bold text-sky-300">{precipVal}%</span>
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="temperature"
                name="temp"
                stroke="#6366f1"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#tempGradient)"
              />
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="precipProb"
                name="precip"
                stroke="#38bdf8"
                strokeWidth={1}
                fillOpacity={1}
                strokeDasharray="4 4"
                fill="url(#precipGradient)"
              />
            </AreaChart>
          ) : (
            <LineChart data={dailyChartData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="day"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={['auto', 'auto']}
                unit="°"
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const highVal = payload.find((p) => p.name === 'high')?.value;
                    const lowVal = payload.find((p) => p.name === 'low')?.value;
                    const precipVal = payload.find((p) => p.name === 'precip')?.value;
                    return (
                      <div className="bg-slate-950/95 text-white p-3 rounded-xl shadow-2xl border border-slate-800 text-xs font-sans backdrop-blur-md">
                        <p className="font-semibold text-slate-300 mb-0.5">
                          {payload[0].payload.day}
                        </p>
                        <p className="text-[10px] text-slate-500 mb-1.5">
                          {payload[0].payload.date}
                        </p>
                        <div className="space-y-1">
                          <p className="flex items-center space-x-1.5">
                            <span className="w-2 h-2 rounded-full bg-rose-400" />
                            <span className="text-slate-400">High:</span>
                            <span className="font-bold text-rose-400">{highVal}°C</span>
                          </p>
                          <p className="flex items-center space-x-1.5">
                            <span className="w-2 h-2 rounded-full bg-indigo-400" />
                            <span className="text-slate-400">Low:</span>
                            <span className="font-bold text-indigo-400">{lowVal}°C</span>
                          </p>
                          {precipVal !== undefined && precipVal > 0 && (
                            <p className="flex items-center space-x-1.5">
                              <span className="w-2 h-2 rounded-full bg-sky-400" />
                              <span className="text-slate-400">Precip Prob:</span>
                              <span className="font-bold text-sky-400">{precipVal}%</span>
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend
                verticalAlign="top"
                height={36}
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8' }}
              />
              <Line
                type="monotone"
                dataKey="high"
                name="High Temp"
                stroke="#f43f5e"
                strokeWidth={3}
                dot={{ r: 4, strokeWidth: 1, fill: '#0f172a' }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="low"
                name="Low Temp"
                stroke="#6366f1"
                strokeWidth={3}
                dot={{ r: 4, strokeWidth: 1, fill: '#0f172a' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Chart legend/indicators footer */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-slate-800/60 mt-4 pt-4 text-xs font-medium text-slate-400">
        <div className="flex items-center">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 mr-2" />
          <span>Temperature (°C)</span>
        </div>
        {chartMode === 'hourly' && hourlyChartData.some((item) => item.precipProb > 0) && (
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 mr-2 border-dashed border border-sky-500" />
            <span>Precipitation probability (%)</span>
          </div>
        )}
        <div className="flex items-center">
          <Thermometer className="w-3.5 h-3.5 text-slate-500 mr-1" />
          <span>Celsius Metric scale</span>
        </div>
      </div>
    </div>
  );
}
