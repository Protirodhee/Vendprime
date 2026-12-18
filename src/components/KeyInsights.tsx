import React from 'react';
import { ArrowRight } from 'lucide-react';
import { BusinessInsight } from '../types/dashboard';

interface KeyInsightsProps {
  insights: BusinessInsight[];
  onActionClick?: (insight: BusinessInsight) => void;
}

export const KeyInsights: React.FC<KeyInsightsProps> = ({ insights, onActionClick }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-bold text-slate-900 tracking-tight">
            Key Operational Findings
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Dynamic business insights computed from active filter criteria.
          </p>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          Vendprime Fleet Intelligence
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {insights.map((item) => (
          <div
            key={item.id}
            className="border border-slate-200/90 rounded-md p-3.5 flex flex-col justify-between hover:border-slate-300 transition-colors bg-slate-50/30"
          >
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono mb-1">
                <span className="uppercase font-semibold tracking-wider text-slate-600">
                  {item.category}
                </span>
                {item.metricText && (
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {item.metricText}
                  </span>
                )}
              </div>
              <h3 className="text-xs font-bold text-slate-900 leading-snug">
                {item.title}
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {item.description}
              </p>
            </div>

            {item.actionText && (
              <div className="mt-3 pt-2 border-t border-slate-200/60 flex justify-end">
                <button
                  onClick={() => onActionClick && onActionClick(item)}
                  className="text-xs font-semibold text-slate-900 hover:text-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <span>{item.actionText}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
