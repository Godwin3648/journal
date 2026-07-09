import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { tradeService } from '../services/api';
import { 
  Search, 
  Filter, 
  Download, 
  Printer, 
  Trash2, 
  Edit3, 
  ChevronLeft, 
  ChevronRight, 
  Eye,
  SlidersHorizontal,
  X,
  PlusSquare
} from 'lucide-react';

const FAMOUS_PAIRS = ['XAUUSD', 'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'GBPJPY', 'EURJPY', 'BTCUSD'];

const STRATEGIES = [
  { key: 'breakout', name: 'Breakout' },
  { key: 'retest', name: 'Retest' },
  { key: 'engulfingConfirmation', name: 'Engulfing Candlestick' },
  { key: 'ema50Confirmation', name: '50 EMA' },
  { key: 'twoHourSR', name: '2H S&R' },
  { key: 'oneHourSR', name: '1H S&R' }
];

const TradeHistory: React.FC = () => {
  const { tradingMode } = useAuth();
  const navigate = useNavigate();

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [pair, setPair] = useState('');
  const [result, setResult] = useState('');
  const [session, setSession] = useState('');
  const [strategy, setStrategy] = useState('');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');

  // Sort State
  const sortBy = 'dateTime';
  const sortOrder = 'desc';

  // Pagination State
  const [page, setPage] = useState(1);
  const [limit] = useState(15);
  const [pagination, setPagination] = useState<any>(null);

  // Data & View State
  const [trades, setTrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const fetchTrades = async () => {
    setLoading(true);
    setError('');
    try {
      const params: any = {
        mode: tradingMode,
        page,
        limit,
        sortBy,
        sortOrder,
        search: search || undefined,
        pair: pair || undefined,
        result: result || undefined,
        session: session || undefined,
        strategy: strategy || undefined,
        year: year || undefined,
        month: month || undefined,
      };

      const response = await tradeService.getTrades(params);
      setTrades(response.data.trades);
      setPagination(response.data.pagination);
    } catch (err: any) {
      console.error('Failed to fetch trades:', err);
      setError('Could not fetch trade history. Database connection failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrades();
  }, [tradingMode, page, sortBy, sortOrder, pair, result, session, strategy, year, month]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchTrades();
  };

  const handleClearFilters = () => {
    setSearch('');
    setPair('');
    setResult('');
    setSession('');
    setStrategy('');
    setYear('');
    setMonth('');
    setPage(1);
  };

  const handleDeleteTrade = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Stop row click navigation
    if (window.confirm('Are you sure you want to permanently delete this trade entry?')) {
      try {
        await tradeService.deleteTrade(id);
        fetchTrades();
      } catch (err) {
        console.error('Failed to delete trade:', err);
        alert('Failed to delete trade entry');
      }
    }
  };

  // Export to CSV Helper
  const handleExportCSV = () => {
    if (trades.length === 0) {
      alert('No trade data available to export');
      return;
    }

    const headers = [
      'Date', 'Time', 'Pair', 'Direction', 'Session', 'Entry Price', 'Stop Loss', 'Take Profit',
      'Risk %', 'Planned RR', 'Result', 'Realized P&L ($)', 'Realized R', 'Emotions Before',
      'Emotions After', 'Mistakes', 'Lessons', 'Notes'
    ];

    const rows = trades.map(t => {
      const dateObj = new Date(t.dateTime);
      return [
        dateObj.toLocaleDateString(),
        dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        t.pair,
        t.direction,
        t.session,
        t.entryPrice,
        t.stopLoss,
        t.takeProfit,
        t.riskPercent,
        t.riskReward,
        t.result,
        t.realizedPL,
        t.realizedR || 0,
        t.emotionBefore,
        t.emotionAfter,
        `"${(t.mistakes || []).join(' | ')}"`,
        `"${(t.lessons || '').replace(/"/g, '""')}"`,
        `"${(t.notes || '').replace(/"/g, '""')}"`
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `aura_trading_journal_${tradingMode}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to Excel (CSV compatible download named .xls)
  const handleExportExcel = () => {
    // Standard tab-delimited XLS file allows Excel to open it correctly with proper cell grids
    if (trades.length === 0) {
      alert('No trade data available to export');
      return;
    }

    const headers = [
      'Date', 'Time', 'Pair', 'Direction', 'Session', 'Entry Price', 'Stop Loss', 'Take Profit',
      'Risk %', 'Planned RR', 'Result', 'Realized P&L ($)', 'Realized R', 'Emotions Before',
      'Emotions After', 'Mistakes', 'Lessons', 'Notes'
    ];

    const rows = trades.map(t => {
      const dateObj = new Date(t.dateTime);
      return [
        dateObj.toLocaleDateString(),
        dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        t.pair,
        t.direction,
        t.session,
        t.entryPrice,
        t.stopLoss,
        t.takeProfit,
        t.riskPercent,
        t.riskReward,
        t.result,
        t.realizedPL,
        t.realizedR || 0,
        t.emotionBefore,
        t.emotionAfter,
        (t.mistakes || []).join(' | '),
        t.lessons || '',
        t.notes || ''
      ];
    });

    // Tab separated values
    const tsvContent = [headers.join('\t'), ...rows.map(e => e.join('\t'))].join('\n');
    const blob = new Blob([tsvContent], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `aura_trading_journal_${tradingMode}_${new Date().toISOString().split('T')[0]}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // PDF Export via Browser Print view
  const handlePrintPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocker is active. Please allow popups to export to PDF');
      return;
    }

    const tradesHtml = trades.map((t) => `
      <tr style="border-bottom: 1px solid #ddd;">
        <td style="padding: 8px;">${new Date(t.dateTime).toLocaleDateString()}</td>
        <td style="padding: 8px; font-weight: bold; text-transform: uppercase;">${t.pair}</td>
        <td style="padding: 8px; color: ${t.direction === 'Buy' ? '#2b6cb0' : '#c05621'}">${t.direction}</td>
        <td style="padding: 8px;">${t.session}</td>
        <td style="padding: 8px; text-align: right; font-family: monospace;">${t.entryPrice}</td>
        <td style="padding: 8px; text-align: right; font-family: monospace;">${t.stopLoss}</td>
        <td style="padding: 8px; text-align: right; font-family: monospace;">${t.takeProfit}</td>
        <td style="padding: 8px; text-align: right; font-family: monospace; font-weight: bold; color: ${t.result === 'Win' ? '#2e7d32' : t.result === 'Loss' ? '#c62828' : '#718096'}">
          ${t.realizedPL >= 0 ? '+' : ''}$${t.realizedPL.toFixed(2)}
        </td>
        <td style="padding: 8px; text-align: right; font-family: monospace;">${t.realizedR >= 0 ? '+' : ''}${t.realizedR || 0}R</td>
        <td style="padding: 8px; font-weight: bold; text-align: center; color: ${t.result === 'Win' ? '#2e7d32' : t.result === 'Loss' ? '#c62828' : '#718096'}">
          ${t.result}
        </td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>AURA TRADING JOURNAL - ${tradingMode.toUpperCase()} HISTORY</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; color: #333; }
            h1 { text-align: center; text-transform: uppercase; color: #c5a059; margin-bottom: 5px; }
            h3 { text-align: center; color: #666; margin-top: 0; font-weight: normal; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px; }
            th { background-color: #f5f5f5; border-bottom: 2px solid #ccc; padding: 10px; text-align: left; text-transform: uppercase; }
            td { border-bottom: 1px solid #eee; }
          </style>
        </head>
        <body>
          <h1>Aura Trading Journal</h1>
          <h3>${tradingMode.toUpperCase()} TRADES EXPORT - ${new Date().toLocaleDateString()}</h3>
          <table>
            <thead>
              <tr>
                <th style="padding: 8px;">Date</th>
                <th style="padding: 8px;">Pair</th>
                <th style="padding: 8px;">Type</th>
                <th style="padding: 8px;">Session</th>
                <th style="padding: 8px; text-align: right;">Entry Price</th>
                <th style="padding: 8px; text-align: right;">Stop Loss</th>
                <th style="padding: 8px; text-align: right;">Take Profit</th>
                <th style="padding: 8px; text-align: right;">Net P&L</th>
                <th style="padding: 8px; text-align: right;">Realized R</th>
                <th style="padding: 8px; text-align: center;">Outcome</th>
              </tr>
            </thead>
            <tbody>
              ${tradesHtml}
            </tbody>
          </table>
          <script>
            window.onload = function() {
              window.print();
              window.close();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page title & Actions bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-850 pb-5">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <Printer className="h-8 w-8 text-gold-bright" />
              Journal Archives
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              Explore your detailed history of <span className="text-gold capitalize">{tradingMode}</span> trade logs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`btn-outline !py-2 !px-3 text-xs ${showFilters ? 'bg-gold/10 text-gold-bright' : ''}`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filters</span>
            </button>
            <button onClick={handleExportCSV} className="btn-outline !py-2 !px-3 text-xs">
              <Download className="h-4 w-4" />
              <span>CSV</span>
            </button>
            <button onClick={handleExportExcel} className="btn-outline !py-2 !px-3 text-xs">
              <Download className="h-4 w-4" />
              <span>Excel</span>
            </button>
            <button onClick={handlePrintPDF} className="btn-outline !py-2 !px-3 text-xs">
              <Printer className="h-4 w-4" />
              <span>PDF / Print</span>
            </button>
            <Link to="/add-trade" className="btn-gold !py-2 !px-4 text-xs font-semibold">
              <PlusSquare className="h-4 w-4" />
              <span>Log Trade</span>
            </Link>
          </div>
        </div>

        {/* Filter Drawer / Bar */}
        {(showFilters || search || pair || result || session || strategy || year || month) && (
          <div className="card-premium animate-fade-in border-gold/15 bg-surface/50 !p-5 space-y-4">
            <div className="flex justify-between items-center border-b border-gray-850 pb-2.5">
              <div className="flex items-center gap-2 text-gold">
                <Filter className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Active Search filters</span>
              </div>
              <button
                onClick={handleClearFilters}
                className="text-xs text-text-muted hover:text-white flex items-center gap-1.5 focus:outline-none"
              >
                <X className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {/* Text Search */}
              <div className="sm:col-span-2">
                <label className="text-[10px] text-text-muted uppercase font-bold block mb-1">Search Keywords</label>
                <div className="relative">
                  <input
                    type="text"
                    className="input-premium !py-1.5 pl-8 text-xs"
                    placeholder="Search notes, lessons..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-text-muted">
                    <Search className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>

              {/* Pair */}
              <div>
                <label className="text-[10px] text-text-muted uppercase font-bold block mb-1">Pair</label>
                <select
                  className="input-premium bg-surface !py-1.5 text-xs appearance-none"
                  value={pair}
                  onChange={(e) => setPair(e.target.value)}
                >
                  <option value="">All Pairs</option>
                  {FAMOUS_PAIRS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              {/* Outcome */}
              <div>
                <label className="text-[10px] text-text-muted uppercase font-bold block mb-1">Outcome</label>
                <select
                  className="input-premium bg-surface !py-1.5 text-xs appearance-none"
                  value={result}
                  onChange={(e) => setResult(e.target.value)}
                >
                  <option value="">All Outcomes</option>
                  <option value="Win">Win</option>
                  <option value="Loss">Loss</option>
                  <option value="Break Even">Break Even</option>
                </select>
              </div>

              {/* Session */}
              <div>
                <label className="text-[10px] text-text-muted uppercase font-bold block mb-1">Session</label>
                <select
                  className="input-premium bg-surface !py-1.5 text-xs appearance-none"
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                >
                  <option value="">All Sessions</option>
                  <option value="Asian">Asian</option>
                  <option value="London">London</option>
                  <option value="New York">New York</option>
                </select>
              </div>

              {/* Strategy */}
              <div>
                <label className="text-[10px] text-text-muted uppercase font-bold block mb-1">Strategy</label>
                <select
                  className="input-premium bg-surface !py-1.5 text-xs appearance-none"
                  value={strategy}
                  onChange={(e) => setStrategy(e.target.value)}
                >
                  <option value="">All Setups</option>
                  {STRATEGIES.map(s => <option key={s.key} value={s.key}>{s.name}</option>)}
                </select>
              </div>

              {/* Date/Year-Month */}
              <div>
                <label className="text-[10px] text-text-muted uppercase font-bold block mb-1">Year</label>
                <select
                  className="input-premium bg-surface !py-1.5 text-xs appearance-none"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                >
                  <option value="">All Years</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                </select>
              </div>

              {year && (
                <div>
                  <label className="text-[10px] text-text-muted uppercase font-bold block mb-1">Month</label>
                  <select
                    className="input-premium bg-surface !py-1.5 text-xs appearance-none"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                  >
                    <option value="">All Months</option>
                    {Array.from({ length: 12 }, (_, i) => {
                      const mVal = String(i + 1);
                      const mLabel = new Date(0, i).toLocaleString('default', { month: 'long' });
                      return <option key={mVal} value={mVal}>{mLabel}</option>;
                    })}
                  </select>
                </div>
              )}
            </form>
          </div>
        )}

        {/* Archives Table card */}
        <div className="card-premium overflow-hidden !p-0">
          {error && (
            <div className="p-4 bg-danger/10 border-b border-danger/30 text-danger text-xs">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-8 h-8 border-3 border-gold border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs text-text-secondary mt-3">Loading trade log history...</span>
            </div>
          ) : trades.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-background/40 border-b border-gray-850 text-text-muted uppercase tracking-wider text-[10px] font-bold">
                    <th className="p-4">Date</th>
                    <th className="p-4">Pair</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Session</th>
                    <th className="p-4 text-right">Entry</th>
                    <th className="p-4 text-right">SL / TP</th>
                    <th className="p-4 text-right">P&L ($)</th>
                    <th className="p-4 text-right">R</th>
                    <th className="p-4 text-center">Outcome</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-850 text-white font-medium">
                  {trades.map((t) => (
                    <tr 
                      key={t._id} 
                      className="hover:bg-gray-800/10 transition-colors cursor-pointer"
                      onClick={() => navigate(`/trade/${t._id}`)}
                    >
                      <td className="p-4 text-text-secondary">
                        <div>{new Date(t.dateTime).toLocaleDateString()}</div>
                        <div className="text-[10px] text-text-muted mt-0.5">
                          {new Date(t.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="p-4 font-bold uppercase">{t.pair}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                          t.direction === 'Buy' ? 'bg-blue-900/40 text-blue-300 border border-blue-800/55' : 'bg-amber-900/40 text-amber-300 border border-amber-850/55'
                        }`}>
                          {t.direction}
                        </span>
                      </td>
                      <td className="p-4 text-text-secondary">{t.session}</td>
                      <td className="p-4 text-right font-mono text-text-secondary">{t.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="p-4 text-right font-mono text-[10px] text-text-muted">
                        <div>SL: {t.stopLoss.toLocaleString()}</div>
                        <div className="mt-0.5">TP: {t.takeProfit.toLocaleString()}</div>
                      </td>
                      <td className={`p-4 text-right font-mono font-bold text-sm ${t.realizedPL >= 0 ? 'text-success' : 'text-danger'}`}>
                        {t.realizedPL >= 0 ? '+' : ''}${t.realizedPL.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className={`p-4 text-right font-mono ${t.realizedR >= 0 ? 'text-success' : 'text-danger'}`}>
                        {t.realizedR >= 0 ? '+' : ''}{t.realizedR}R
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          t.result === 'Win' ? 'bg-success/20 text-success glow-win' : t.result === 'Loss' ? 'bg-danger/20 text-danger glow-loss' : 'bg-gray-800 text-text-secondary'
                        }`}>
                          {t.result}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={(e) => { e.stopPropagation(); navigate(`/trade/${t._id}`); }}
                            className="p-1 rounded bg-gray-850 hover:bg-gold/25 hover:text-gold-bright transition-colors text-text-secondary"
                            title="View details"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); navigate(`/edit-trade/${t._id}`); }}
                            className="p-1 rounded bg-gray-850 hover:bg-gold/25 hover:text-gold-bright transition-colors text-text-secondary"
                            title="Edit"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteTrade(t._id, e)}
                            className="p-1 rounded bg-gray-850 hover:bg-danger/20 hover:text-danger-light transition-colors text-text-secondary"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
              <span className="text-sm text-text-muted">No trades recorded matching the active search parameters.</span>
              <button
                onClick={handleClearFilters}
                className="btn-outline !py-1.5 !px-3 text-xs mt-3"
              >
                Clear Search
              </button>
            </div>
          )}

          {/* Pagination Controls */}
          {pagination && pagination.pages > 1 && (
            <div className="border-t border-gray-850 bg-background/25 p-4 flex items-center justify-between text-xs text-text-secondary">
              <div>
                Showing <span className="font-bold text-white">{((page - 1) * limit) + 1}</span> to{' '}
                <span className="font-bold text-white">
                  {Math.min(page * limit, pagination.total)}
                </span>{' '}
                of <span className="font-bold text-white">{pagination.total}</span> logs
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-1.5 rounded bg-gray-850 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(pNum => (
                  <button
                    key={pNum}
                    onClick={() => setPage(pNum)}
                    className={`px-2.5 py-1 rounded transition-colors ${
                      page === pNum 
                        ? 'bg-gold text-background font-bold' 
                        : 'bg-gray-850 hover:bg-gray-800 text-white'
                    }`}
                  >
                    {pNum}
                  </button>
                ))}

                <button
                  onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                  disabled={page === pagination.pages}
                  className="p-1.5 rounded bg-gray-850 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default TradeHistory;
