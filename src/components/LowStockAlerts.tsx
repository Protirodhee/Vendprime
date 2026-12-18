import React from 'react';
import { AlertTriangle, CheckCircle, PackagePlus, Bell, MapPin, Cpu } from 'lucide-react';
import { DemandTier, StockStatus } from '../types/dashboard';

export interface ShelfAlert {
  id: string;
  machineId: string;
  location: string;
  product: string;
  currentStock: number;
  reorderLevel: number;
  unitsSold: number;
  demandLevel: DemandTier;
  status: StockStatus;
  urgency: 'Critical' | 'High' | 'Warning';
  restockNeeded: number;
}

interface LowStockAlertsProps {
  alerts: ShelfAlert[];
  onRestockShelf: (machineId: string, product: string, amount: number) => void;
  onRestockAll: () => void;
}

export const LowStockAlerts: React.FC<LowStockAlertsProps> = ({
  alerts,
  onRestockShelf,
  onRestockAll,
}) => {
  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 shadow-2xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-900 tracking-wide">
              Low Stock &amp; Reorder Triggers
            </h2>
            {alerts.length > 0 && (
              <span className="text-xs font-mono font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">
                {alerts.length} action{alerts.length !== 1 ? 's' : ''} pending
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Machine coils at or below configured safety reorder thresholds requiring route operator replenishment.
          </p>
        </div>

        {alerts.length > 0 && (
          <button
            onClick={onRestockAll}
            className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-300 rounded-lg hover:bg-emerald-100 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-2xs"
          >
            <PackagePlus className="w-3.5 h-3.5 text-emerald-600" />
            <span>Restock All Deficits</span>
          </button>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="py-8 flex flex-col items-center justify-center text-slate-500 text-xs">
          <CheckCircle className="w-8 h-8 text-emerald-600 mb-2" />
          <p className="font-bold text-slate-800">All machine spirals sufficiently stocked</p>
          <p className="text-slate-500 mt-0.5">No products currently below configured reorder levels across the 5 machines.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {alerts.map((alert) => {
            const isCritical = alert.urgency === 'Critical';
            const isHigh = alert.urgency === 'High';

            return (
              <div
                key={alert.id}
                className={`border rounded-lg p-3.5 flex flex-col justify-between transition-all shadow-2xs ${
                  isCritical
                    ? 'border-rose-300 bg-rose-50/40'
                    : isHigh
                    ? 'border-amber-300 bg-amber-50/40'
                    : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                <div>
                  {/* Top metadata: machine and location */}
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2 font-mono">
                    <span className="flex items-center gap-1 font-bold text-indigo-700">
                      <Cpu className="w-3 h-3 text-indigo-600" />
                      {alert.machineId}
                    </span>
                    <span className="flex items-center gap-1 truncate max-w-[140px] text-slate-600" title={alert.location}>
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {alert.location}
                    </span>
                  </div>

                  {/* Product title and urgency */}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 leading-tight">
                      {alert.product}
                    </h3>
                    <span
                      className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded font-bold ${
                        isCritical
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : isHigh
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {alert.urgency === 'Critical' ? 'Exhausted' : 'Reorder Needed'}
                    </span>
                  </div>

                  {/* Stock info */}
                  <div className="mt-3 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Current Stock:</span>
                      <span className={`font-mono font-bold tabular-nums ${isCritical ? 'text-rose-700' : 'text-amber-800'}`}>
                        {alert.currentStock} units remaining
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Reorder Threshold:</span>
                      <span className="font-mono text-slate-700 tabular-nums">
                        {alert.reorderLevel} units
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Demand Velocity:</span>
                      <span className="font-mono text-indigo-700 font-semibold tabular-nums">
                        {alert.demandLevel} Demand ({alert.unitsSold} sold)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Restock action */}
                <div className="mt-4 pt-2.5 border-t border-slate-200/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-mono">
                    Deficit: +{alert.restockNeeded} units
                  </span>
                  <button
                    onClick={() => onRestockShelf(alert.machineId, alert.product, alert.restockNeeded)}
                    className="px-2.5 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-300 rounded hover:bg-emerald-100 transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
                  >
                    <PackagePlus className="w-3 h-3 text-emerald-600" />
                    <span>Replenish (+{alert.restockNeeded})</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
