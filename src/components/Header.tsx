import React from 'react';
import { RefreshCw, Download } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onRefreshData: () => void;
  onExportCsv: () => void;
  lastUpdated: string;
  isRefreshing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onRefreshData,
  onExportCsv,
  lastUpdated,
  isRefreshing,
}) => {
  const navTabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'charts', label: 'Analysis Charts' },
    { id: 'table', label: 'Data Table' },
  ];

  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 gap-4">
          
          {/* Brand & Project Identity */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-sm font-black tracking-wider uppercase text-slate-900 font-mono">
              VENDPRIME
            </span>
            <span className="text-slate-300 font-light">|</span>
            <span className="text-xs text-slate-500 font-medium">
              Data Analytics Internship
            </span>
          </div>

          {/* Clean 3-Tab Segmented Switcher */}
          <nav className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/80">
            {navTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`px-3 py-1 text-xs rounded-md transition-all whitespace-nowrap cursor-pointer font-medium ${
                    isActive
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Primary Action Button (CSV Export + Refresh) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onExportCsv}
              className="px-3 py-1.5 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={onRefreshData}
              disabled={isRefreshing}
              className={`p-1.5 text-slate-500 hover:text-slate-800 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors flex items-center justify-center cursor-pointer shadow-2xs ${
                isRefreshing ? 'opacity-60 cursor-not-allowed' : ''
              }`}
              title="Refresh Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-slate-900' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
