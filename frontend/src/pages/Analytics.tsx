import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { analyticsService } from '../services/api';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  TrendingUp,
  Award,
  Calendar,
  Zap,
  Flame,
  PieChart,
  BarChart3
} from 'lucide-react';

const Analytics: React.FC = () => {
  const { tradingMode } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await analyticsService.getAdvancedAnalytics(tradingMode);
        setData(response.data);
      } catch (err: any) {
        console.error('Failed to fetch analytics:', err);
        setError('Could not retrieve advanced analytics metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [tradingMode]);

  if (loading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gold font-medium animate-pulse">Running diagnostic audit...</p>
        </div>
      </Layout>
    );
  }

  if (error || !data || !data.hasData) {
    return (
      <Layout>
        <div className="max-w-md mx-auto text-center py-20 space-y-4">
          <BarChart3 className="h-16 w-16 text-text-muted mx-auto" />
          <h2 className="text-xl font-bold text-white">No Analytics Data Available</h2>
          <p className="text-sm text-text-secondary">
            {error || `Log trades in ${tradingMode} mode to view strategy breakdown, session performance, and setups.`}
          </p>
        </div>
      </Layout>
    );
  }

  // Chart 1: Day of Week Performance (Bar)
  const dailyChartData = {
    labels: data.dailyPerformance.map((d: any) => d.dayName),
    datasets: [
      {
        label: 'Net P&L ($)',
        data: data.dailyPerformance.map((d: any) => d.profit),
        backgroundColor: data.dailyPerformance.map((d: any) => d.profit >= 0 ? 'rgba(0, 230, 118, 0.7)' : 'rgba(255, 23, 68, 0.7)'),
        borderColor: data.dailyPerformance.map((d: any) => d.profit >= 0 ? '#00E676' : '#FF1744'),
        borderWidth: 1,
        borderRadius: 4
      }
    ]
  };

  // Chart 2: Session Performance (Bar)
  const sessionChartData = {
    labels: data.sessionPerformance.map((s: any) => s.session),
    datasets: [
      {
        label: 'Win Rate (%)',
        data: data.sessionPerformance.map((s: any) => s.winRate),
        backgroundColor: 'rgba(197, 160, 89, 0.35)',
        borderColor: '#C5A059',
        borderWidth: 1.5,
        borderRadius: 4,
        yAxisID: 'y'
      },
      {
        label: 'Net Profit ($)',
        data: data.sessionPerformance.map((s: any) => s.netPL),
        backgroundColor: data.sessionPerformance.map((s: any) => s.netPL >= 0 ? 'rgba(0, 230, 118, 0.5)' : 'rgba(255, 23, 68, 0.5)'),
        borderColor: data.sessionPerformance.map((s: any) => s.netPL >= 0 ? '#00E676' : '#FF1744'),
        borderWidth: 1.5,
        borderRadius: 4,
        yAxisID: 'y1'
      }
    ]
  };

  const sessionChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#A0AEC0', font: { size: 10 } }
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#718096' } },
      y: {
        type: 'linear' as const,
        position: 'left' as const,
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#718096', callback: (val: any) => `${val}%` }
      },
      y1: {
        type: 'linear' as const,
        position: 'right' as const,
        grid: { display: false },
        ticks: { color: '#718096', callback: (val: any) => `$${val}` }
      }
    }
  };

  // Chart 3: Emotion vs Outcome (Doughnut)
  const emotionChartData = {
    labels: data.emotionsPerformance.map((e: any) => `${e.emotion} (${e.total} trades)`),
    datasets: [
      {
        data: data.emotionsPerformance.map((e: any) => e.winRate),
        backgroundColor: [
          'rgba(197, 160, 89, 0.85)',
          'rgba(0, 230, 118, 0.75)',
          'rgba(33, 150, 243, 0.75)',
          'rgba(156, 39, 176, 0.75)',
          'rgba(255, 152, 0, 0.75)',
          'rgba(244, 67, 54, 0.75)'
        ],
        borderWidth: 1,
        borderColor: '#121212'
      }
    ]
  };

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="border-b border-gray-850 pb-5">
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="h-8 w-8 text-gold-bright" />
            Execution Analytics
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Perform diagnostics on your trading behavior to optimize strategy checklist confirmations and find your edge.
          </p>
        </div>

        {/* Setups diagnostic row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Best setup card */}
          {data.bestSetup ? (
            <div className="card-premium border-l-4 border-l-success !p-5 relative overflow-hidden bg-gradient-to-r from-success/5 to-surface">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-success font-black uppercase tracking-wider block">Best Yielding Strategy Setup</span>
                  <h3 className="text-xl font-bold text-white mt-1 uppercase">{data.bestSetup.strategy}</h3>
                </div>
                <span className="p-2 rounded-xl bg-success/10 text-success">
                  <Award className="h-5 w-5" />
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-gray-850 text-xs">
                <div>
                  <span className="text-text-muted block">Win Rate</span>
                  <span className="text-sm font-bold text-white font-mono">{data.bestSetup.winRate}%</span>
                </div>
                <div>
                  <span className="text-text-muted block">Net Profit</span>
                  <span className="text-sm font-bold text-success font-mono">+${data.bestSetup.netPL}</span>
                </div>
                <div>
                  <span className="text-text-muted block">R-Yield</span>
                  <span className="text-sm font-bold text-success font-mono">+{data.bestSetup.netR} R</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="card-premium text-center text-xs text-text-muted py-8">
              No strategy confirmation data recorded
            </div>
          )}

          {/* Worst setup card */}
          {data.worstSetup ? (
            <div className="card-premium border-l-4 border-l-danger !p-5 relative overflow-hidden bg-gradient-to-r from-danger/5 to-surface">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-danger font-black uppercase tracking-wider block">Least Profitable Setup</span>
                  <h3 className="text-xl font-bold text-white mt-1 uppercase">{data.worstSetup.strategy}</h3>
                </div>
                <span className="p-2 rounded-xl bg-danger/10 text-danger">
                  <Flame className="h-5 w-5" />
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-gray-850 text-xs">
                <div>
                  <span className="text-text-muted block">Win Rate</span>
                  <span className="text-sm font-bold text-white font-mono">{data.worstSetup.winRate}%</span>
                </div>
                <div>
                  <span className="text-text-muted block">Net Profit</span>
                  <span className="text-sm font-bold text-danger font-mono">${data.worstSetup.netPL}</span>
                </div>
                <div>
                  <span className="text-text-muted block">R-Yield</span>
                  <span className="text-sm font-bold text-danger font-mono">{data.worstSetup.netR} R</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="card-premium text-center text-xs text-text-muted py-8">
              No strategy confirmation data recorded
            </div>
          )}
        </div>

        {/* Charts Section 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Session Performance Chart */}
          <div className="card-premium lg:col-span-2 h-96 flex flex-col">
            <h3 className="text-sm font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2 flex items-center gap-2">
              <Zap className="h-4 w-4 text-gold-bright" />
              Session Performance Audit
            </h3>
            <div className="flex-grow relative">
              <Bar data={sessionChartData} options={sessionChartOptions} />
            </div>
          </div>

          {/* Psychology / Emotion Chart */}
          <div className="card-premium h-96 flex flex-col justify-between">
            <h3 className="text-sm font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2 flex items-center gap-2">
              <PieChart className="h-4 w-4 text-gold-bright" />
              Emotion vs. Win Rate (%)
            </h3>
            <div className="flex-grow relative flex items-center justify-center max-h-60 mt-2">
              <Doughnut 
                data={emotionChartData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom' as const,
                      labels: { color: '#A0AEC0', font: { size: 9 }, boxWidth: 10 }
                    }
                  }
                }} 
              />
            </div>
            <div className="text-[10px] text-text-muted text-center pt-2">
              Tally of win percentages grouped by emotion log entries.
            </div>
          </div>
        </div>

        {/* Strategy Performance Details Table */}
        <div className="card-premium">
          <h3 className="text-sm font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-gold-bright" />
            Checklist Rule Performance Ledger
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-850 text-text-muted uppercase tracking-wider text-[10px] font-bold">
                  <th className="py-2.5">Strategy / Confirmation Rule</th>
                  <th className="py-2.5 text-center">Trades Logged</th>
                  <th className="py-2.5 text-center">Wins</th>
                  <th className="py-2.5 text-center">Losses</th>
                  <th className="py-2.5 text-center">Break Evens</th>
                  <th className="py-2.5 text-right">Win Rate</th>
                  <th className="py-2.5 text-right">Net R-Yield</th>
                  <th className="py-2.5 text-right">Net Profit/Loss</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-850 text-white font-medium">
                {data.strategyPerformance.map((s: any) => (
                  <tr key={s.key} className="hover:bg-gray-850/20">
                    <td className="py-3 font-semibold text-text-primary">{s.strategy}</td>
                    <td className="py-3 text-center text-text-secondary">{s.total}</td>
                    <td className="py-3 text-center text-success">{s.wins}</td>
                    <td className="py-3 text-center text-danger">{s.losses}</td>
                    <td className="py-3 text-center text-text-muted">{s.be}</td>
                    <td className="py-3 text-right font-bold text-gold-bright">{s.winRate}%</td>
                    <td className={`py-3 text-right font-mono ${s.netR >= 0 ? 'text-success' : 'text-danger'}`}>
                      {s.netR >= 0 ? '+' : ''}{s.netR} R
                    </td>
                    <td className={`py-3 text-right font-mono ${s.netPL >= 0 ? 'text-success' : 'text-danger'}`}>
                      {s.netPL >= 0 ? '+' : ''}${s.netPL.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Charts Section 2: Pair Performance & Daily profit */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pair performance leaderboard */}
          <div className="card-premium lg:col-span-1 flex flex-col h-96">
            <h3 className="text-sm font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2">
              Pair Yield Leaderboard
            </h3>
            <div className="flex-grow overflow-y-auto space-y-3 pr-1">
              {data.pairPerformance.map((p: any) => (
                <div key={p.pair} className="p-3 rounded-lg bg-background border border-gray-850 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-bold text-white uppercase">{p.pair}</span>
                    <span className="text-[10px] text-text-muted block mt-0.5">{p.total} Trades logged</span>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-bold font-mono block ${p.netPL >= 0 ? 'text-success' : 'text-danger'}`}>
                      {p.netPL >= 0 ? '+' : ''}${p.netPL.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-text-muted">Win rate: <span className="text-white font-semibold">{p.winRate}%</span></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Profit (P&L by weekday) */}
          <div className="card-premium lg:col-span-2 h-96 flex flex-col">
            <h3 className="text-sm font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gold-bright" />
              Day of Week Yield Matrix
            </h3>
            <div className="flex-grow relative">
              <Bar 
                data={dailyChartData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: { grid: { display: false }, ticks: { color: '#718096' } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#718096' } }
                  }
                }} 
              />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Analytics;
