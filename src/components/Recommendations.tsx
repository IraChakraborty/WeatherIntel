import { motion } from 'motion/react';
import { Sparkles, Activity, Shirt, Umbrella, ShieldAlert } from 'lucide-react';
import { generatePlanningRecommendations, RecommendationItem } from '../utils/weatherUtils';
import { WeatherData } from '../types';

interface RecommendationsProps {
  data: WeatherData;
}

export default function Recommendations({ data }: RecommendationsProps) {
  const recommendations = generatePlanningRecommendations(data);

  const getCategoryMeta = (cat: RecommendationItem['category']) => {
    switch (cat) {
      case 'activity':
        return {
          label: 'Outdoors & Activity',
          icon: Activity,
          iconColor: 'text-emerald-400',
          bgColor: 'bg-emerald-500/15',
          borderColor: 'border-emerald-500/20',
          cardBg: 'bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-300',
        };
      case 'clothing':
        return {
          label: 'Clothing Advice',
          icon: Shirt,
          iconColor: 'text-orange-400',
          bgColor: 'bg-orange-500/15',
          borderColor: 'border-orange-500/20',
          cardBg: 'bg-orange-500/5 hover:bg-orange-500/10 text-orange-300',
        };
      case 'gear':
        return {
          label: 'Suggested Gear',
          icon: Umbrella,
          iconColor: 'text-sky-400',
          bgColor: 'bg-sky-500/15',
          borderColor: 'border-sky-500/20',
          cardBg: 'bg-sky-500/5 hover:bg-sky-500/10 text-sky-300',
        };
      case 'warning':
        return {
          label: 'Caution / Alert',
          icon: ShieldAlert,
          iconColor: 'text-rose-400',
          bgColor: 'bg-rose-500/15',
          borderColor: 'border-rose-500/20',
          cardBg: 'bg-rose-500/5 hover:bg-rose-500/10 text-rose-300',
        };
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 10 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 120,
        damping: 14,
      },
    },
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-[32px] p-6 shadow-lg backdrop-blur-xl" id="planning-recommendations">
      <div className="flex items-center space-x-2.5 mb-5">
        <div className="p-2 bg-indigo-500/20 rounded-xl border border-indigo-500/30 shadow-lg shadow-indigo-500/10">
          <Sparkles className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-200 tracking-tight">Smart Planning Insights</h3>
          <p className="text-xs text-slate-500">AI-style recommendations based on current and upcoming weather</p>
        </div>
      </div>

      {recommendations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center bg-slate-950/40 rounded-2xl border border-dashed border-slate-800">
          <Sparkles className="w-8 h-8 text-slate-600 mb-2" />
          <p className="text-sm font-semibold text-slate-400">All set for normal routines</p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">No specific clothing or activity alerts are active today.</p>
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {recommendations.map((item) => {
            const meta = getCategoryMeta(item.category);
            const CatIcon = meta.icon;
            const ItemIcon = item.icon;

            return (
              <motion.div
                key={item.id}
                variants={itemVariants}
                whileHover={{ scale: 1.01 }}
                className={`flex gap-4 p-4 rounded-2xl border transition-all duration-300 ${meta.cardBg} ${meta.borderColor}`}
              >
                {/* Visual Category Badge Icon */}
                <div className="flex-shrink-0 self-start mt-0.5">
                  <div className={`p-2.5 rounded-xl ${meta.bgColor}`}>
                    <ItemIcon className={`w-5 h-5 ${meta.iconColor}`} />
                  </div>
                </div>

                {/* Recommendation message */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${meta.bgColor} ${meta.iconColor}`}>
                      {meta.label}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-100 mt-1.5 leading-tight">{item.title}</h4>
                  <p className="text-xs text-slate-400 font-medium mt-1 leading-relaxed">
                    {item.message}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
