import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { tradeService } from '../services/api';
import { 
  ChevronLeft, 
  ChevronRight, 
  PlusSquare, 
  Calendar,
  Info
} from 'lucide-react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CalendarPage: React.FC = () => {
  const { tradingMode } = useAuth();
  const navigate = useNavigate();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [trades, setTrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDayTrades, setSelectedDayTrades] = useState<any[]>([]);
  const [selectedDateLabel, setSelectedDateLabel] = useState<string | null>(null);

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth(); // 0-indexed

  // Fetch all trades for the current month/year
  const fetchMonthTrades = async () => {
    setLoading(true);
    setError('');
    try {
      // Retrieve a larger set of trades for this year/month to populate the calendar
      const response = await tradeService.getTrades({
        mode: tradingMode,
        year: currentYear.toString(),
        month: (currentMonth + 1).toString(),
        limit: 100 // Fetch up to 100 trades for the month
      });
      setTrades(response.data.trades || []);
    } catch (err: any) {
      console.error('Failed to fetch calendar trades:', err);
      setError('Failed to load trade data for this month.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMonthTrades();
    setSelectedDayTrades([]);
    setSelectedDateLabel(null);
  }, [tradingMode, currentDate]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  // Calendar Calculation Helpers
  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y: number, m: number) => new Date(y, m, 1).getDay();

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);

  // Get trades for a specific day
  const getTradesForDay = (dayNum: number) => {
    return trades.filter(t => {
      const tDate = new Date(t.dateTime);
      return tDate.getFullYear() === currentYear &&
             tDate.getMonth() === currentMonth &&
             tDate.getDate() === dayNum;
    });
  };

  const handleDayClick = (dayNum: number, dayTrades: any[]) => {
    setSelectedDayTrades(dayTrades);
    setSelectedDateLabel(`${currentDate.toLocaleString('default', { month: 'long' })} ${dayNum}, ${currentYear}`);
  };

  // Render Calendar Grid Cells
  const renderCells = () => {
    const cells: React.ReactNode[] = [];

    // Empty spaces for previous month offset
    for (let i = 0; i < firstDayIndex; i++) {
      cells.push(
        <div 
          key={`empty-${i}`} 
          className="min-h-[90px] border border-gray-900 bg-[#0B0C10]/20 opacity-30"
        />
      );
    }

    // Days in current month
    for (let day = 1; day <= daysInMonth; day++) {
      const dayTrades = getTradesForDay(day);
      
      // Calculate daily metrics
      let dailyPL = 0;
      let winCount = 0;
      let lossCount = 0;
      let beCount = 0;

      dayTrades.forEach(t => {
        dailyPL += t.realizedPL || 0;
        if (t.result === 'Win') winCount++;
        else if (t.result === 'Loss') lossCount++;
        else if (t.result === 'Break Even') beCount++;
      });

      const hasTrades = dayTrades.length > 0;
      const isSelected = selectedDateLabel === `${currentDate.toLocaleString('default', { month: 'long' })} ${day}, ${currentYear}`;

      cells.push(
        <div
          key={`day-${day}`}
          onClick={() => hasTrades && handleDayClick(day, dayTrades)}
          className={`min-h-[95px] border border-gray-900 bg-surface/50 p-2 flex flex-col justify-between transition-all duration-200 ${
            hasTrades 
              ? 'cursor-pointer hover:border-gold/45 hover:bg-card/40' 
              : 'text-text-muted/40'
          } ${isSelected ? 'border-gold bg-gold/5 shadow-gold' : ''}`}
        >
          {/* Day Number */}
          <div className="flex justify-between items-center">
            <span className={`text-xs font-bold ${hasTrades ? 'text-white' : 'text-text-muted/60'}`}>
              {day}
            </span>
            {hasTrades && (
              <span className="text-[9px] font-bold text-text-secondary bg-[#121212] px-1.5 py-0.5 rounded border border-gray-850">
                {dayTrades.length}T
              </span>
            )}
          </div>

          {/* Daily metrics indicators */}
          {hasTrades ? (
            <div className="space-y-1.5 mt-2">
              {/* Daily PL dollar yield */}
              <div className={`text-[11px] font-black font-mono leading-none ${dailyPL >= 0 ? 'text-success' : 'text-danger'}`}>
                {dailyPL >= 0 ? '+' : ''}${dailyPL.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
              
              {/* Outcome Bullets */}
              <div className="flex gap-1.5 items-center">
                {winCount > 0 && (
                  <span className="flex items-center text-[9px] font-bold text-success">
                    <span className="h-1.5 w-1.5 rounded-full bg-success glow-win mr-0.5" />
                    {winCount}
                  </span>
                )}
                {lossCount > 0 && (
                  <span className="flex items-center text-[9px] font-bold text-danger">
                    <span className="h-1.5 w-1.5 rounded-full bg-danger glow-loss mr-0.5" />
                    {lossCount}
                  </span>
                )}
                {beCount > 0 && (
                  <span className="flex items-center text-[9px] font-bold text-text-secondary">
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-600 mr-0.5" />
                    {beCount}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-grow" />
          )}
        </div>
      );
    }

    return cells;
  };

  // Month yield summary calculation
  const calculateMonthSummary = () => {
    let profit = 0;
    let wins = 0;
    let losses = 0;
    let be = 0;
    trades.forEach(t => {
      profit += t.realizedPL || 0;
      if (t.result === 'Win') wins++;
      else if (t.result === 'Loss') losses++;
      else if (t.result === 'Break Even') be++;
    });
    return { profit, wins, losses, be, total: trades.length };
  };

  const summary = calculateMonthSummary();

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        {/* Header navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-850 pb-5">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <Calendar className="h-8 w-8 text-gold-bright" />
              Calendar Ledger
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              Visualize your daily outcomes, wins, losses, and cumulative P&L yields on a monthly calendar grid.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start">
            {/* Month selectors */}
            <div className="flex items-center bg-surface border border-gray-800 rounded-xl p-1 text-xs">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg hover:bg-gray-800 text-text-secondary hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-4 font-bold text-white uppercase tracking-wider text-xs md:text-sm">
                {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </span>
              <button
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg hover:bg-gray-800 text-text-secondary hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <Link to="/add-trade" className="btn-gold !py-2">
              <PlusSquare className="h-4 w-4" />
              <span>Log Trade</span>
            </Link>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-lg bg-danger/10 border border-danger/30 text-danger-light text-sm">
            {error}
          </div>
        )}

        {/* Monthly Summary Ledger */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card-premium !p-4 bg-surface/40">
            <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Month Total yield</span>
            <h3 className={`text-xl font-bold font-mono mt-1 ${summary.profit >= 0 ? 'text-success' : 'text-danger'}`}>
              {summary.profit >= 0 ? '+' : ''}${summary.profit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="card-premium !p-4 bg-surface/40">
            <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Month Closed Trades</span>
            <h3 className="text-xl font-bold text-white font-mono mt-1">{summary.total} Trades</h3>
          </div>
          <div className="card-premium !p-4 bg-surface/40">
            <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Month Win Rate</span>
            <h3 className="text-xl font-bold text-gold-bright font-mono mt-1">
              {summary.total > 0 ? ((summary.wins / summary.total) * 100).toFixed(1) : 0}%
            </h3>
          </div>
          <div className="card-premium !p-4 bg-surface/40">
            <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Wins / Losses / BE</span>
            <h3 className="text-xl font-bold text-white font-mono mt-1 text-xs">
              <span className="text-success">{summary.wins}W</span> /{' '}
              <span className="text-danger">{summary.losses}L</span> /{' '}
              <span className="text-text-secondary">{summary.be}BE</span>
            </h3>
          </div>
        </div>

        {/* Calendar Core Grid */}
        <div className="card-premium !p-0 overflow-hidden border-gray-950">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 border-b border-gray-900 bg-background/50 text-center font-bold text-xs uppercase text-text-secondary py-3">
            {WEEKDAYS.map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {/* Days grid */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 bg-[#121212]/30">
              <div className="w-8 h-8 border-3 border-gold border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs text-text-secondary mt-3">Re-indexing calendar grid...</span>
            </div>
          ) : (
            <div className="grid grid-cols-7 bg-[#121212]/10">
              {renderCells()}
            </div>
          )}
        </div>

        {/* Selected Day Trades Ledger */}
        {selectedDateLabel && (
          <div className="card-premium border-gold/15 bg-surface/60 animate-fade-in space-y-4">
            <div className="flex justify-between items-center border-b border-gray-850 pb-2.5">
              <div className="flex items-center gap-2 text-gold">
                <Info className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Closed Trades for {selectedDateLabel}</span>
              </div>
              <button
                onClick={() => { setSelectedDayTrades([]); setSelectedDateLabel(null); }}
                className="text-xs text-text-muted hover:text-white"
              >
                Clear Details
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-850 text-text-muted uppercase tracking-wider text-[10px] font-bold">
                    <th className="py-2">Time</th>
                    <th className="py-2">Pair</th>
                    <th className="py-2">Type</th>
                    <th className="py-2">Session</th>
                    <th className="py-2 text-right">Entry Price</th>
                    <th className="py-2 text-right">Net P&L ($)</th>
                    <th className="py-2 text-right">R</th>
                    <th className="py-2 text-center">Outcome</th>
                    <th className="py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-850 text-white font-medium">
                  {selectedDayTrades.map((t) => (
                    <tr 
                      key={t._id} 
                      className="hover:bg-gray-850/20 cursor-pointer"
                      onClick={() => navigate(`/trade/${t._id}`)}
                    >
                      <td className="py-3 text-text-secondary">
                        {new Date(t.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-3 font-bold uppercase">{t.pair}</td>
                      <td className={`py-3 ${t.direction === 'Buy' ? 'text-blue-400' : 'text-amber-400'}`}>{t.direction}</td>
                      <td className="py-3 text-text-secondary">{t.session}</td>
                      <td className="py-3 text-right font-mono">{t.entryPrice.toLocaleString()}</td>
                      <td className={`py-3 text-right font-mono font-bold ${t.realizedPL >= 0 ? 'text-success' : 'text-danger'}`}>
                        {t.realizedPL >= 0 ? '+' : ''}${t.realizedPL.toLocaleString()}
                      </td>
                      <td className={`py-3 text-right font-mono ${t.realizedR >= 0 ? 'text-success' : 'text-danger'}`}>
                        {t.realizedR >= 0 ? '+' : ''}{t.realizedR}R
                      </td>
                      <td className="py-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          t.result === 'Win' ? 'bg-success/20 text-success' : t.result === 'Loss' ? 'bg-danger/20 text-danger' : 'bg-gray-800 text-text-secondary'
                        }`}>
                          {t.result}
                        </span>
                      </td>
                      <td className="py-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => navigate(`/trade/${t._id}`)}
                          className="text-[10px] text-gold hover:text-gold-bright hover:underline"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default CalendarPage;
