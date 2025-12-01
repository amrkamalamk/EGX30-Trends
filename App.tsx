import React, { useEffect, useState, useMemo } from 'react';
import { Stock, TimeFrame } from './types';
import { fetchEGX30List } from './services/geminiService';
import TradingViewWidget from './components/TradingViewWidget';
import { BarChart2, Search, RefreshCw, AlertTriangle, Clock } from 'lucide-react';

const App: React.FC = () => {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [isLoadingStocks, setIsLoadingStocks] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('D');

  // 1. Load List (Once on mount)
  useEffect(() => {
    const loadList = async () => {
      try {
        const list = await fetchEGX30List();
        setStocks(list);
        setIsLoadingStocks(false);
      } catch (err) {
        console.error(err);
        setError("Failed to load EGX 30 list. Loading fallback data.");
        setIsLoadingStocks(false);
      }
    };
    loadList();
  }, []);

  const handleRefresh = async () => {
    setIsLoadingStocks(true);
    setError(null);
    try {
      const list = await fetchEGX30List(true); // Force refresh
      setStocks(list);
    } catch (err) {
      console.error(err);
      setError("Failed to refresh stock list.");
    } finally {
      setIsLoadingStocks(false);
    }
  };

  const filteredStocks = useMemo(() => {
    return stocks.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [stocks, searchTerm]);

  const TimeFrameButton = ({ tf, label }: { tf: TimeFrame, label: string }) => (
    <button
      onClick={() => setTimeFrame(tf)}
      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all border ${
        timeFrame === tf 
          ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-900/20' 
          : 'bg-slate-800 text-slate-400 border-transparent hover:bg-slate-700 hover:text-slate-200'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans">
      
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-lg backdrop-blur-sm bg-opacity-90">
        <div className="max-w-[1920px] mx-auto px-4 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-2 rounded-lg shadow-blue-500/20 shadow-lg hidden sm:block">
                    <BarChart2 className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-lg font-bold text-white tracking-tight leading-tight whitespace-nowrap">EGX30 <span className="text-blue-500">Trends</span></h1>
                    <p className="text-[10px] text-slate-400 font-medium hidden sm:block">Real-time Professional Charts</p>
                </div>
            </div>

            <div className="flex-1 max-w-md relative hidden md:block">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input 
                    type="text" 
                    placeholder="Filter Symbols (e.g. COMI)..." 
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-colors text-slate-200 placeholder-slate-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
               {/* Refresh Button */}
               <button
                  onClick={handleRefresh}
                  disabled={isLoadingStocks}
                  className="p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-400 hover:text-blue-400 hover:border-blue-500/50 transition-all mr-2 flex items-center justify-center"
                  title="Refresh Stock List"
               >
                  <RefreshCw className={`w-4 h-4 ${isLoadingStocks ? 'animate-spin' : ''}`} />
               </button>

               {/* Timeframe Selector */}
               <div className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-lg">
                  <span className="text-[10px] text-slate-500 font-bold uppercase mr-2 hidden lg:block tracking-wider">Intraday</span>
                  <TimeFrameButton tf="15" label="15m" />
                  <TimeFrameButton tf="60" label="1H" />
                  <TimeFrameButton tf="240" label="4H" />
               </div>

               <div className="w-px h-6 bg-slate-800 mx-1 hidden sm:block"></div>

               <div className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-lg">
                  <span className="text-[10px] text-slate-500 font-bold uppercase mr-2 hidden lg:block tracking-wider">Historical</span>
                  <TimeFrameButton tf="D" label="Day" />
                  <TimeFrameButton tf="W" label="Week" />
                  <TimeFrameButton tf="M" label="Month" />
               </div>
            </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 p-2 md:p-4 max-w-[1920px] mx-auto w-full">
        
        {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-lg flex items-center gap-3 mb-6">
              <AlertTriangle className="w-5 h-5" />
              {error}
            </div>
        )}

        {isLoadingStocks ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                <p className="text-slate-400 text-sm">Loading Market Data...</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-3 md:gap-4">
                {filteredStocks.map((stock) => (
                    <div key={stock.symbol} className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden shadow-xl flex flex-col h-[400px] md:h-[450px]">
                        
                        {/* Card Header */}
                        <div className="px-3 py-2 border-b border-slate-700 bg-slate-800 flex justify-between items-center h-12">
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300 border border-slate-600">
                                    {stock.symbol.substring(0, 2)}
                                </div>
                                <div>
                                    <div className="font-bold text-slate-100 text-sm leading-none">{stock.symbol}</div>
                                    <div className="text-[10px] text-slate-400 truncate w-24 leading-tight opacity-75">{stock.name}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-700/50 text-slate-400 border border-slate-600">
                                    {stock.sector || 'EGX'}
                                </span>
                                {['15', '60', '240'].includes(timeFrame) && (
                                  <div className="flex items-center gap-1">
                                    <span className="relative flex h-2 w-2">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                    </span>
                                  </div>
                                )}
                            </div>
                        </div>

                        {/* Chart Area - Real TradingView Widget */}
                        <div className="flex-1 relative bg-slate-900">
                           <TradingViewWidget symbol={stock.symbol} timeFrame={timeFrame} />
                        </div>
                    </div>
                ))}
            </div>
        )}
      </main>
    </div>
  );
};

export default App;