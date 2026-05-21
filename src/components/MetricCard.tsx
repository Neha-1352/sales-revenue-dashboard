import React from "react";
import { LucideIcon } from "lucide-react";
import { motion } from "motion/react";

interface MetricCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  color: string; // Tailwind bg color class for icon parent box
  id: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  description,
  icon: Icon,
  trend,
  color,
  id,
}) => {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-slate-200 transition-all duration-300 relative overflow-hidden group"
    >
      {/* Top subtle colored accent line on hover */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-slate-200 group-hover:${color.replace('bg-', 'bg-')} transition-all`} />

      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-slate-500 tracking-tight">{title}</span>
        <div className={`p-2.5 rounded-lg ${color} text-slate-700 group-hover:scale-105 transition-transform duration-300`}>
          <Icon className="w-5 h-5 text-slate-800" />
        </div>
      </div>

      <div>
        <h3 className="text-2xl font-bold font-mono text-slate-900 tracking-tight mb-1">
          {value}
        </h3>
        <div className="flex items-center gap-1.5 mt-1">
          {trend && (
            <span
              className={`text-xs font-semibold px-1.5 py-0.5 rounded-sm font-mono ${
                trend.isPositive
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {trend.value}
            </span>
          )}
          <span className="text-xs text-slate-400 font-sans">{description}</span>
        </div>
      </div>
    </motion.div>
  );
};
