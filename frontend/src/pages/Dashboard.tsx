import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { analyticsService, goalService } from '../services/api';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { 
  Trophy, 
  TrendingUp, 
  TrendingDown, 
  Percent, 
  Activity, 
  Target, 
  ArrowUpRight, 
  Award,
  Zap,
  BarChart2
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard: React.FC = () => {
  const { tradingMode } = useAuth();
  const navigate = useNavigate();
  
  // Dashboard state
  const [metrics, setMetrics] = useState<any>(null);
  const [equityCurveData, setEquityCurveData] = useState<any[]>([]);
  const [monthlyPerformance, setMonthlyPerformance] = useState<any[]>([]);
  const [recentTrades, setRecentTrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Goal state
  const [goal, setGoal] = useState<any>(null);
  const [goalProgress, setGoalProgress] = useState<any>(null);
  const [customGoalInput, setCustomGoalInput] = useState('');
  const [showGoalInput, setShowGoalInput] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await analyticsService.getDashboardMetrics(tradingMode);
      const data = response.data;
      setMetrics(data.metrics);
      setEquityCurveData(data.equityCurve || []);
      setMonthlyPerformance(data.monthlyPerformance || []);
      setRecentTrades(data.recentTrades || []);
    } catch (err: any) {
      console.error('Failed to fetch dashboard metrics:', err);
      setError('Could not load journal metrics. Please check database connection.');
    } finally {
      setLoading(false);
    }
  };

  const fetchGoalData = async () => {
    try {
      const response = await goalService.getActiveGoal(tradingMode);
      setGoal(response.data.goal);
      setGoalProgress(response.data.progress);
    } catch (err: any) {
      console.error('Failed to fetch goal progress:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchGoalData();
  }, [tradingMode]);

  const handleCreateGoal = async (target: number) => {
    try {
      await goalService.createGoal({ targetTrades: target, mode: tradingMode });
      fetchGoalData();
      setShowGoalInput(false);
    } catch (err: any) {
      console.error('Failed to set goal:', err);
    }
  };

  const handleCustomGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customGoalInput);
    if (!isNaN(val) && val > 0) {
      handleCreateGoal(val);
      setCustomGoalInput('');
    }
  };

  // Chart setup: Equity Curve (Line)
  const equityChartData = {
    labels: equityCurveData.map(e => `Trade ${e.tradeIndex}`),
    datasets: [
      {
        label: 'Net P&L ($)',
        data: equityCurveData.map(e => e.pL),
        borderColor: '#C5A059',
        backgroundColor: 'rgba(197, 160, 89, 0.08)',
        borderWidth: 2,
        pointBackgroundColor: '#C5A059',
        pointBorderColor: '#0B0C10',
        pointHoverBackgroundColor: '#FFFFFF',
        pointHoverBorderColor: '#C5A059',
        fill: true,
        tension: 0.15
      }
    ]
  };

  const equityChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#121212',
        titleColor: '#A0AEC0',
        bodyColor: '#FFFFFF',
        borderColor: '#C5A059',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          afterBody: (context: any) => {
            const idx = context[0].dataIndex;
            const t = equityCurveData[idx];
            return `Pair: ${t.pair}\nOutcome: ${t.result}\nR-Multiple: ${t.rMultiple} R`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#718096', font: { size: 10 } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#718096', font: { size: 10 } }
      }
    }
  };

  // Chart setup: Monthly performance (Bar)
  const monthlyChartData = {
    labels: monthlyPerformance.map(m => m.month),
    datasets: [
      {
        label: 'Monthly P&L ($)',
        data: monthlyPerformance.map(m => m.profit),
        backgroundColor: monthlyPerformance.map(m => m.profit >= 0 ? 'rgba(0, 230, 118, 0.75)' : 'rgba(255, 23, 68, 0.75)'),
        borderColor: monthlyPerformance.map(m => m.profit >= 0 ? '#00E676' : '#FF1744'),
        borderWidth: 1.5,
        borderRadius: 4
      }
    ]
  };

  const monthlyChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#121212',
        titleColor: '#A0AEC0',
        bodyColor: '#FFFFFF',
        borderColor: '#C5A059',
        borderWidth: 1,
        padding: 10
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#718096', font: { size: 10 } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#718096', font: { size: 10 } }
      }
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gold font-medium animate-pulse">Loading dashboard telemetry...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header banner */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-card to-surface p-6 rounded-2xl border border-gray-850 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-full bg-gold/5 -skew-x-12 pointer-events-none" />
          <div className="space-y-1 relative z-10">
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <BarChart2 className="h-7 w-7 text-gold-bright" />
              {tradingMode === 'backtesting' ? 'Backtesting Sandbox' : 'Live Operations Control'}
            </h1>
            <p className="text-sm text-text-secondary">
              Review stats, track goals, and analyze execution for your <span className="text-gold font-semibold capitalize">{tradingMode}</span> database.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/add-trade" className="btn-gold">
              Log Trade Entry
            </Link>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-lg bg-danger/10 border border-danger/30 text-danger-light text-sm">
            {error}
          </div>
        )}

        {/* Stats Grid */}
        {metrics && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Net P&L */}
            <div className="card-premium flex flex-col justify-between !p-5 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Net Profit/Loss</span>
                <span className={`p-1.5 rounded-lg ${metrics.totalPL >= 0 ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                  {metrics.totalPL >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                </span>
              </div>
              <div className="mt-4">
                <h3 className={`text-xl md:text-2xl font-black font-mono ${metrics.totalPL >= 0 ? 'text-success' : 'text-danger'}`}>
                  {metrics.totalPL >= 0 ? '+' : ''}${metrics.totalPL.toLocaleString()}
                </h3>
                <span className={`text-xs font-semibold ${metrics.totalR >= 0 ? 'text-success-light' : 'text-danger-light'}`}>
                  {metrics.totalR >= 0 ? '+' : ''}{metrics.totalR} R-Multiple
                </span>
              </div>
            </div>

            {/* Win Rate */}
            <div className="card-premium flex flex-col justify-between !p-5">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Win Rate</span>
                <span className="p-1.5 rounded-lg bg-gold/10 text-gold-bright">
                  <Percent className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-xl md:text-2xl font-black text-white font-mono">
                  {metrics.winRate}%
                </h3>
                <span className="text-xs text-text-muted">
                  {metrics.winningTrades}W / {metrics.losingTrades}L / {metrics.breakEvenTrades}BE
                </span>
              </div>
            </div>

            {/* Profit Factor */}
            <div className="card-premium flex flex-col justify-between !p-5">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Profit Factor</span>
                <span className="p-1.5 rounded-lg bg-gold/10 text-gold-bright">
                  <Activity className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-xl md:text-2xl font-black text-white font-mono">
                  {metrics.profitFactor === 999 ? '∞' : metrics.profitFactor}
                </h3>
                <span className="text-xs text-text-muted">
                  Gross Profit / Gross Loss
                </span>
              </div>
            </div>

            {/* Expectancy & Avg RR */}
            <div className="card-premium flex flex-col justify-between !p-5">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Expectancy</span>
                <span className="p-1.5 rounded-lg bg-gold/10 text-gold-bright">
                  <Award className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-xl md:text-2xl font-black text-white font-mono">
                  {metrics.expectancy >= 0 ? '+' : ''}${metrics.expectancy}
                </h3>
                <span className="text-xs text-text-muted">
                  Avg RR: <span className="font-semibold text-white">{metrics.averageRR} R</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Equity Line Curve */}
          <div className="card-premium lg:col-span-2 flex flex-col h-96">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-gold uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-gold-bright" />
                Performance Curve (Cumulative)
              </h3>
              <span className="text-xs text-text-muted">Total trades logged: {metrics?.totalTrades}</span>
            </div>
            <div className="flex-grow relative">
              {equityCurveData.length > 0 ? (
                <Line data={equityChartData} options={equityChartOptions} />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center border border-dashed border-gray-800 rounded-lg text-xs text-text-muted">
                  Record trades to compile performance curve
                </div>
              )}
            </div>
          </div>

          {/* Goal Progress Tracker */}
          <div className="card-premium flex flex-col justify-between h-96">
            <div>
              <div className="flex justify-between items-center mb-4 border-b border-gray-850 pb-2">
                <h3 className="text-sm font-bold text-gold uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="h-4 w-4 text-gold-bright" />
                  Mode Target Progress
                </h3>
                <button
                  onClick={() => setShowGoalInput(!showGoalInput)}
                  className="text-xs text-gold hover:text-gold-bright underline"
                >
                  Adjust
                </button>
              </div>

              {showGoalInput ? (
                <form onSubmit={handleCustomGoalSubmit} className="space-y-3 p-3 bg-background border border-gray-800 rounded-xl mb-4 animate-fade-in">
                  <span className="text-xs font-semibold text-white block">Define New Target Goal:</span>
                  <div className="grid grid-cols-4 gap-2">
                    {[50, 100, 500, 1000].map(val => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleCreateGoal(val)}
                        className="bg-card hover:bg-gray-800 text-xs text-white p-1.5 rounded border border-gray-800 transition-colors"
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 pt-1.5">
                    <input
                      type="number"
                      placeholder="Custom target"
                      className="input-premium !py-1 text-xs flex-grow"
                      value={customGoalInput}
                      onChange={(e) => setCustomGoalInput(e.target.value)}
                    />
                    <button type="submit" className="btn-gold !py-1 !px-3 text-xs">
                      Set
                    </button>
                  </div>
                </form>
              ) : null}

              {goalProgress && goal && (
                <div className="space-y-5 mt-4">
                  <div className="flex justify-between items-baseline">
                    <div>
                      <span className="text-xs text-text-secondary">Current Target:</span>
                      <h4 className="text-2xl font-black text-white">{goal.targetTrades} Trades</h4>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-text-secondary">Completion:</span>
                      <h4 className="text-xl font-black text-gold-bright">{goalProgress.percentage}%</h4>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-3 bg-[#0B0C10] rounded-full border border-gray-800 overflow-hidden relative">
                    <div 
                      className="h-full bg-gradient-to-r from-gold-dark to-gold-bright rounded-full transition-all duration-500 ease-out shadow-gold"
                      style={{ width: `${goalProgress.percentage}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs pt-2">
                    <div className="p-3 bg-background rounded-lg border border-gray-900">
                      <span className="text-text-muted block">Completed</span>
                      <span className="text-sm font-bold text-white mt-1 block">{goalProgress.completed} Trades</span>
                    </div>
                    <div className="p-3 bg-background rounded-lg border border-gray-900">
                      <span className="text-text-muted block">Remaining</span>
                      <span className="text-sm font-bold text-white mt-1 block">{goalProgress.remaining} Trades</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-gold/5 border border-gold/15 flex items-start gap-2.5 text-xs text-text-secondary">
                    <Trophy className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                    <span>
                      {goalProgress.remaining === 0 
                        ? 'Congratulations! Target goal achieved. Setup a new custom goal.'
                        : `Log ${goalProgress.remaining} more trades in ${tradingMode} to reach your milestone.`
                      }
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Streaks info at footer of goals */}
            {metrics && (
              <div className="border-t border-gray-850 pt-4 flex justify-between text-xs text-text-secondary">
                <div>
                  <span>Max W Streak: </span>
                  <span className="font-bold text-success text-sm">{metrics.maxWinStreak} 🔥</span>
                </div>
                <div>
                  <span>Max L Streak: </span>
                  <span className="font-bold text-danger text-sm">{metrics.maxLossStreak} 💀</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Row: Monthly Performance & Recent Trades */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Monthly Performance (Bar) */}
          <div className="card-premium h-96 flex flex-col">
            <h3 className="text-sm font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2">
              Monthly P&L Yield
            </h3>
            <div className="flex-grow relative">
              {monthlyPerformance.length > 0 ? (
                <Bar data={monthlyChartData} options={monthlyChartOptions} />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center border border-dashed border-gray-800 rounded-lg text-xs text-text-muted">
                  Log trades to compile monthly analytics
                </div>
              )}
            </div>
          </div>

          {/* Recent Trades Table */}
          <div className="card-premium lg:col-span-2 h-96 flex flex-col">
            <div className="flex justify-between items-center mb-4 border-b border-gray-850 pb-2">
              <h3 className="text-sm font-bold text-gold uppercase tracking-wider">
                Recent Journal Entries
              </h3>
              <Link to="/history" className="text-xs text-gold hover:text-gold-bright hover:underline flex items-center gap-1">
                View History
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="flex-grow overflow-y-auto pr-1">
              {recentTrades.length > 0 ? (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-850 text-text-muted uppercase tracking-wider text-[10px] font-bold">
                      <th className="py-2.5">Date</th>
                      <th className="py-2.5">Pair</th>
                      <th className="py-2.5">Type</th>
                      <th className="py-2.5">Session</th>
                      <th className="py-2.5 text-right">P&L ($)</th>
                      <th className="py-2.5 text-right">R</th>
                      <th className="py-2.5 text-right">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-850 text-white font-medium">
                    {recentTrades.map((t) => (
                      <tr 
                        key={t._id} 
                        className="hover:bg-gray-850/30 transition-colors cursor-pointer"
                        onClick={() => navigate(`/trade/${t._id}`)}
                      >
                        <td className="py-3 text-text-secondary">{new Date(t.dateTime).toLocaleDateString()}</td>
                        <td className="py-3 font-semibold uppercase">{t.pair}</td>
                        <td className={`py-3 ${t.direction === 'Buy' ? 'text-blue-400' : 'text-amber-400'}`}>{t.direction}</td>
                        <td className="py-3 text-text-secondary">{t.session}</td>
                        <td className={`py-3 text-right font-mono ${t.realizedPL >= 0 ? 'text-success' : 'text-danger'}`}>
                          {t.realizedPL >= 0 ? '+' : ''}${t.realizedPL.toLocaleString()}
                        </td>
                        <td className={`py-3 text-right font-mono ${t.realizedR >= 0 ? 'text-success' : 'text-danger'}`}>
                          {t.realizedR >= 0 ? '+' : ''}{t.realizedR}R
                        </td>
                        <td className="py-3 text-right">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            t.result === 'Win' ? 'bg-success/20 text-success' : t.result === 'Loss' ? 'bg-danger/20 text-danger' : 'bg-gray-800 text-text-secondary'
                          }`}>
                            {t.result}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="h-full flex items-center justify-center border border-dashed border-gray-800 rounded-lg text-xs text-text-muted">
                  No trades recorded in this mode yet
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
