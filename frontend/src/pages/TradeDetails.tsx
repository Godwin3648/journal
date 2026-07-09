import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { tradeService } from '../services/api';
import { 
  ArrowLeft, 
  Trash2, 
  Edit3, 
  AlertTriangle, 
  CheckSquare, 
  Square,
  Smile,
  BookOpen,
  Image as ImageIcon,
  ExternalLink,
  Info
} from 'lucide-react';

const TradeDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [trade, setTrade] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Lightbox modal state
  const [activeImage, setActiveImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchTradeDetails = async () => {
      if (!id) return;
      setLoading(true);
      setError('');
      try {
        const response = await tradeService.getTradeById(id);
        setTrade(response.data.trade);
      } catch (err: any) {
        console.error('Failed to fetch trade:', err);
        setError('Failed to retrieve trade journal details.');
      } finally {
        setLoading(false);
      }
    };
    fetchTradeDetails();
  }, [id]);

  const handleDelete = async () => {
    if (!trade) return;
    if (window.confirm('Are you sure you want to permanently delete this trade log?')) {
      try {
        await tradeService.deleteTrade(trade._id);
        navigate('/history');
      } catch (err) {
        console.error('Delete failed:', err);
        alert('Failed to delete trade journal entry.');
      }
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gold font-medium animate-pulse">Loading trade details...</p>
        </div>
      </Layout>
    );
  }

  if (error || !trade) {
    return (
      <Layout>
        <div className="max-w-md mx-auto text-center py-20 space-y-4">
          <AlertTriangle className="h-16 w-16 text-danger mx-auto animate-bounce" />
          <h2 className="text-xl font-bold text-white">Trade Not Found</h2>
          <p className="text-sm text-text-secondary">{error || 'The requested trade log does not exist.'}</p>
          <button onClick={() => navigate('/history')} className="btn-gold mx-auto">
            Return to History
          </button>
        </div>
      </Layout>
    );
  }

  const dateObj = new Date(trade.dateTime);

  const getChecklistLabel = (key: string) => {
    switch (key) {
      case 'twoHourSR': return '2H Support & Resistance';
      case 'oneHourSR': return '1H Support & Resistance';
      case 'engulfingConfirmation': return 'Engulfing Confirmation';
      case 'ema50Confirmation': return '50 EMA Confirmation';
      case 'breakout': return 'Breakout Setup';
      case 'retest': return 'Retest Setup';
      default: return key;
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Navigation Action Bar */}
        <div className="flex items-center justify-between border-b border-gray-850 pb-4">
          <button
            onClick={() => navigate('/history')}
            className="btn-outline !py-1.5 !px-3 text-xs"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to History
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/edit-trade/${trade._id}`)}
              className="btn-outline !py-1.5 !px-3 text-xs hover:bg-gold/15"
            >
              <Edit3 className="h-4 w-4 text-gold-bright" />
              <span>Edit Log</span>
            </button>
            <button
              onClick={handleDelete}
              className="btn-outline !py-1.5 !px-3 text-xs text-danger hover:bg-danger/10 border-danger/50"
            >
              <Trash2 className="h-4 w-4 text-danger" />
              <span>Delete Entry</span>
            </button>
          </div>
        </div>

        {/* Trade Result Banner */}
        <div className={`card-premium !p-6 border-l-8 flex flex-col md:flex-row justify-between md:items-center gap-4 ${
          trade.result === 'Win' ? 'border-l-success bg-gradient-to-r from-success/5 to-surface' :
          trade.result === 'Loss' ? 'border-l-danger bg-gradient-to-r from-danger/5 to-surface' :
          'border-l-gray-600 bg-surface'
        }`}>
          <div>
            <div className="flex items-center gap-2">
              <span className={`inline-block px-3 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${
                trade.result === 'Win' ? 'bg-success/20 text-success glow-win' : 
                trade.result === 'Loss' ? 'bg-danger/20 text-danger glow-loss' : 
                'bg-gray-800 text-text-secondary'
              }`}>
                {trade.result}
              </span>
              <span className="text-xs text-text-muted capitalize font-semibold">{trade.mode} Account</span>
            </div>
            <h2 className="text-3xl font-black text-white mt-2 uppercase tracking-wide flex items-baseline gap-2">
              {trade.pair}
              <span className={`text-base font-semibold ${trade.direction === 'Buy' ? 'text-blue-400' : 'text-amber-400'}`}>
                {trade.direction === 'Buy' ? 'Buy / Long' : 'Sell / Short'}
              </span>
            </h2>
          </div>

          <div className="text-left md:text-right border-t md:border-t-0 border-gray-800 pt-3 md:pt-0">
            <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Closed Net Yield</span>
            <h3 className={`text-3xl font-black font-mono mt-1 ${trade.realizedPL >= 0 ? 'text-success' : 'text-danger'}`}>
              {trade.realizedPL >= 0 ? '+' : ''}${trade.realizedPL.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h3>
            <span className={`text-xs font-bold ${trade.realizedR >= 0 ? 'text-success-light' : 'text-danger-light'}`}>
              {trade.realizedR >= 0 ? '+' : ''}{trade.realizedR} R-Multiple
            </span>
          </div>
        </div>

        {/* Detailed parameters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Col 1 & 2: Main metrics */}
          <div className="md:col-span-2 space-y-6">
            {/* Parameters Table */}
            <div className="card-premium">
              <h3 className="text-sm font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2 flex items-center gap-2">
                <Info className="h-4 w-4 text-gold-bright" />
                Technical Parameters
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-medium">
                <div className="p-3 bg-background rounded-xl border border-gray-900">
                  <span className="text-text-muted block">Entry Price</span>
                  <span className="text-sm font-bold text-white font-mono mt-1 block">{trade.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="p-3 bg-background rounded-xl border border-gray-900">
                  <span className="text-text-muted block">Stop Loss (SL)</span>
                  <span className="text-sm font-bold text-danger-light font-mono mt-1 block">{trade.stopLoss.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="p-3 bg-background rounded-xl border border-gray-900">
                  <span className="text-text-muted block">Take Profit (TP)</span>
                  <span className="text-sm font-bold text-success-light font-mono mt-1 block">{trade.takeProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="p-3 bg-background rounded-xl border border-gray-900">
                  <span className="text-text-muted block">Position Size</span>
                  <span className="text-sm font-bold text-white font-mono mt-1 block">{trade.positionSize} Lots</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-medium mt-4 pt-4 border-t border-gray-850">
                <div>
                  <span className="text-text-muted block">Risk Tolerance</span>
                  <span className="text-sm font-bold text-white font-mono mt-1 block">{trade.riskPercent}% per trade</span>
                </div>
                <div>
                  <span className="text-text-muted block">Planned Reward Ratio</span>
                  <span className="text-sm font-bold text-gold-bright font-mono mt-1 block">{trade.riskReward} R</span>
                </div>
                <div>
                  <span className="text-text-muted block">Execution Session</span>
                  <span className="text-sm font-bold text-white mt-1 block">{trade.session} Session</span>
                </div>
              </div>
            </div>

            {/* Screenshots Attachments layout */}
            <div className="card-premium">
              <h3 className="text-sm font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2 flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-gold-bright" />
                Execution Screenshots
              </h3>

              {trade.screenshots && trade.screenshots.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {['before', 'during', 'after'].map((type) => {
                    const shot = trade.screenshots.find((s: any) => s.type === type);
                    return (
                      <div key={type} className="border border-gray-850 rounded-xl bg-background overflow-hidden relative group">
                        {shot ? (
                          <>
                            <img
                              src={shot.url}
                              alt={`Screenshot ${type}`}
                              className="h-36 w-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                              onClick={() => setActiveImage(shot.url)}
                            />
                            <div className="absolute top-2 left-2 bg-background/80 text-gold text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-gold/20">
                              {type}
                            </div>
                            <button
                              onClick={() => setActiveImage(shot.url)}
                              className="absolute bottom-2 right-2 bg-black/60 hover:bg-gold/80 p-1.5 rounded-full text-white transition-colors"
                              title="Expand view"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <div className="h-36 w-full flex flex-col items-center justify-center text-text-muted border border-dashed border-gray-850 rounded-xl p-4">
                            <ImageIcon className="h-6 w-6 text-gray-800 mb-1" />
                            <span className="text-[10px] uppercase font-bold tracking-wider">{type} Screenshot</span>
                            <span className="text-[9px] mt-0.5">Not attached</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 border border-dashed border-gray-850 rounded-xl text-center text-xs text-text-muted">
                  No screenshots attached to this trade log entry
                </div>
              )}
            </div>

            {/* Review Notes, lessons */}
            <div className="card-premium">
              <h3 className="text-sm font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-gold-bright" />
                Retrospective Review
              </h3>

              <div className="space-y-4 text-sm leading-relaxed">
                {trade.mistakes && trade.mistakes.length > 0 && (
                  <div>
                    <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block mb-1.5">Mistakes Identified</span>
                    <div className="flex flex-wrap gap-1.5">
                      {trade.mistakes.map((m: string) => (
                        <span 
                          key={m} 
                          className="px-2.5 py-0.5 rounded-full bg-danger/10 border border-danger/35 text-danger-light text-xs font-semibold"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block mb-1">Lessons Learned</span>
                  <p className="text-white bg-[#121212] border border-gray-900 p-3 rounded-lg text-xs leading-relaxed italic">
                    {trade.lessons ? `"${trade.lessons}"` : 'No lessons logged for this entry.'}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block mb-1">Narrative Notes</span>
                  <p className="text-text-secondary bg-[#121212]/50 p-3 rounded-lg text-xs leading-relaxed whitespace-pre-line">
                    {trade.notes || 'No notes logged.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Col 3: Checklist & Psychology stats */}
          <div className="space-y-6">
            {/* Checklist items */}
            <div className="card-premium">
              <h3 className="text-sm font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2">
                Checklist Audit
              </h3>

              <div className="space-y-3.5 text-sm">
                <div>
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block mb-1">Daily Trend alignment</span>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded font-bold text-xs uppercase ${
                    trade.strategyChecklist.dailyTrend === 'Bullish' ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'
                  }`}>
                    {trade.strategyChecklist.dailyTrend === 'Bullish' ? 'Bullish 🐂' : 'Bearish 🐻'}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block mb-1">4H Trend alignment</span>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded font-bold text-xs uppercase ${
                    trade.strategyChecklist.fourHourTrend === 'Bullish' ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'
                  }`}>
                    {trade.strategyChecklist.fourHourTrend === 'Bullish' ? 'Bullish 🐂' : 'Bearish 🐻'}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block mb-1">Entry Timeframe</span>
                  <span className="inline-block px-2 py-0.5 rounded bg-gray-800 text-white font-bold text-xs">
                    {trade.strategyChecklist.entryTimeframe} Timeframe
                  </span>
                </div>

                <div className="border-t border-gray-850 pt-4 space-y-2">
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block mb-1.5">Strategy confirmations checked</span>
                  
                  {Object.keys(trade.strategyChecklist)
                    .filter(key => key !== 'dailyTrend' && key !== 'fourHourTrend' && key !== 'entryTimeframe')
                    .map((key) => {
                      const checked = trade.strategyChecklist[key];
                      return (
                        <div 
                          key={key} 
                          className={`flex items-center gap-2 text-xs font-semibold ${
                            checked ? 'text-gold-bright' : 'text-text-muted line-through decoration-gray-800/80'
                          }`}
                        >
                          {checked ? (
                            <CheckSquare className="h-4 w-4 text-gold shrink-0" />
                          ) : (
                            <Square className="h-4 w-4 text-gray-800 shrink-0" />
                          )}
                          <span>{getChecklistLabel(key)}</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Psychology Card */}
            <div className="card-premium">
              <h3 className="text-sm font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2">
                Psychology Profile
              </h3>

              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between p-2.5 bg-background rounded-lg border border-gray-900">
                  <div>
                    <span className="text-text-muted block font-semibold mb-0.5">Emotion Before</span>
                    <span className="text-sm font-bold text-white">{trade.emotionBefore || 'Neutral'}</span>
                  </div>
                  <Smile className="h-5 w-5 text-gold" />
                </div>

                <div className="flex items-center justify-between p-2.5 bg-background rounded-lg border border-gray-900">
                  <div>
                    <span className="text-text-muted block font-semibold mb-0.5">Emotion After</span>
                    <span className="text-sm font-bold text-white">{trade.emotionAfter || 'Neutral'}</span>
                  </div>
                  <Smile className="h-5 w-5 text-gold-bright" />
                </div>

                <div className="p-3 rounded-lg border border-gray-900 text-center leading-relaxed">
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block mb-1">Execution Metadata</span>
                  <span className="text-[10px] text-text-secondary">
                    Logged on {dateObj.toLocaleDateString()} at{' '}
                    {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setActiveImage(null)}
        >
          <button 
            onClick={() => setActiveImage(null)}
            className="absolute top-4 right-4 text-text-secondary hover:text-white text-3xl font-extrabold focus:outline-none"
          >
            &times;
          </button>
          <img
            src={activeImage}
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg border border-gray-800 shadow-2xl"
            alt="Expanded view"
            onClick={(e) => e.stopPropagation()} // Stop closing when clicking image itself
          />
        </div>
      )}
    </Layout>
  );
};

export default TradeDetails;
