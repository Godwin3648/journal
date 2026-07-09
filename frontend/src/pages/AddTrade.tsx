import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { tradeService } from '../services/api';
import { 
  Save, 
  ArrowLeft, 
  Calculator, 
  AlertTriangle,
  Upload,
  Sparkles
} from 'lucide-react';

const COMMON_MISTAKES = [
  'FOMO (Fear Of Missing Out)',
  'Chasing Price',
  'Over-leveraging / Excessive Lot Size',
  'Moved Stop Loss Early',
  'Moved Take Profit Early',
  'Held Loss Too Long',
  'Trading Against Trend',
  'Poor/Hasty Entry Confirmation',
  'No Clear Setup / Random Trade',
  'Revenge Trading',
  'None / Perfect Execution'
];

const COMMON_EMOTIONS = [
  'Calm / Confident',
  'Anxious / Nervous',
  'Greedy / Excited',
  'Angry / Impatient',
  'Hesitant / Fearful',
  'Bored / Distracted',
  'Neutral'
];

interface PairOption {
  symbol: string;
  name: string;
  group: 'Metals' | 'Major Forex' | 'Cross Pairs' | 'Indices';
  icon: string;
}

const PAIR_OPTIONS: PairOption[] = [
  // Metals
  { symbol: 'XAUUSD', name: 'Gold', group: 'Metals', icon: '🥇' },
  { symbol: 'XAGUSD', name: 'Silver', group: 'Metals', icon: '🥈' },
  
  // Major Forex
  { symbol: 'EURUSD', name: 'EURUSD', group: 'Major Forex', icon: '💱' },
  { symbol: 'GBPUSD', name: 'GBPUSD', group: 'Major Forex', icon: '💱' },
  { symbol: 'USDJPY', name: 'USDJPY', group: 'Major Forex', icon: '💱' },
  { symbol: 'USDCHF', name: 'USDCHF', group: 'Major Forex', icon: '💱' },
  { symbol: 'USDCAD', name: 'USDCAD', group: 'Major Forex', icon: '💱' },
  { symbol: 'AUDUSD', name: 'AUDUSD', group: 'Major Forex', icon: '💱' },
  { symbol: 'NZDUSD', name: 'NZDUSD', group: 'Major Forex', icon: '💱' },
  
  // Cross Pairs
  { symbol: 'EURJPY', name: 'EURJPY', group: 'Cross Pairs', icon: '💱' },
  { symbol: 'GBPJPY', name: 'GBPJPY', group: 'Cross Pairs', icon: '💱' },
  { symbol: 'EURGBP', name: 'EURGBP', group: 'Cross Pairs', icon: '💱' },
  { symbol: 'AUDJPY', name: 'AUDJPY', group: 'Cross Pairs', icon: '💱' },
  { symbol: 'NZDJPY', name: 'NZDJPY', group: 'Cross Pairs', icon: '💱' },
  
  // Indices
  { symbol: 'US30', name: 'US30', group: 'Indices', icon: '📈' },
  { symbol: 'NAS100', name: 'NAS100', group: 'Indices', icon: '📈' },
  { symbol: 'SPX500', name: 'SPX500', group: 'Indices', icon: '📈' }
];

const AddTrade: React.FC = () => {
  const { id } = useParams<{ id?: string }>(); // If ID is present, we are in Edit Mode!
  const isEditMode = !!id;
  
  const { user, tradingMode } = useAuth();
  const navigate = useNavigate();

  // General Trade Info
  const [mode, setMode] = useState<'backtesting' | 'live'>(tradingMode);
  const [pair, setPair] = useState(() => {
    return sessionStorage.getItem('lastSelectedPair') || 'XAUUSD';
  });
  const [direction, setDirection] = useState<'Buy' | 'Sell'>('Buy');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(new Date().toTimeString().slice(0, 5));
  const [session, setSession] = useState<'Asian' | 'London' | 'New York'>('London');

  // Strategy Checklist
  const [dailyTrend, setDailyTrend] = useState<'Bullish' | 'Bearish'>('Bullish');
  const [fourHourTrend, setFourHourTrend] = useState<'Bullish' | 'Bearish'>('Bullish');
  const [twoHourSR, setTwoHourSR] = useState(false);
  const [oneHourSR, setOneHourSR] = useState(false);
  const [entryTimeframe, setEntryTimeframe] = useState<'5m' | '15m'>('15m');
  const [engulfingConfirmation, setEngulfingConfirmation] = useState(false);
  const [ema50Confirmation, setEma50Confirmation] = useState(false);
  const [breakout, setBreakout] = useState(false);
  const [retest, setRetest] = useState(false);

  // Trade Details (Numerical inputs)
  const [entryPrice, setEntryPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  const [riskPercent, setRiskPercent] = useState(user?.riskTolerance?.toString() || '1.0');
  const [positionSize, setPositionSize] = useState('1.0');
  const [result, setResult] = useState<'Win' | 'Loss' | 'Break Even'>('Win');
  
  // Custom calculator helpers
  const [accountBalance, setAccountBalance] = useState('10000');
  const [showCalculator, setShowCalculator] = useState(false);

  // Manual or Calculated override metrics
  const [customPL, setCustomPL] = useState('');
  const [customR, setCustomR] = useState('');

  // Review & Emotion Logging
  const [emotionBefore, setEmotionBefore] = useState('Neutral');
  const [emotionAfter, setEmotionAfter] = useState('Neutral');
  const [selectedMistakes, setSelectedMistakes] = useState<string[]>([]);
  const [lessons, setLessons] = useState('');
  const [notes, setNotes] = useState('');

  // Attachments (Images)
  const [beforeImage, setBeforeImage] = useState<File | null>(null);
  const [duringImage, setDuringImage] = useState<File | null>(null);
  const [afterImage, setAfterImage] = useState<File | null>(null);

  // Existing screenshots (Edit Mode)
  const [existingScreenshots, setExistingScreenshots] = useState<any[]>([]);

  // Preview URLs
  const [beforePreview, setBeforePreview] = useState('');
  const [duringPreview, setDuringPreview] = useState('');
  const [afterPreview, setAfterPreview] = useState('');

  // Page States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fetchingTrade, setFetchingTrade] = useState(false);

  // Dropdown States for Pair Selector
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dropdownSearch, setDropdownSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelectPair = (sym: string) => {
    setPair(sym);
    sessionStorage.setItem('lastSelectedPair', sym);
    setIsDropdownOpen(false);
  };

  // Fetch trade details if in Edit Mode
  useEffect(() => {
    if (isEditMode && id) {
      const fetchTrade = async () => {
        setFetchingTrade(true);
        try {
          const response = await tradeService.getTradeById(id);
          const t = response.data.trade;
          
          setMode(t.mode);
          setPair(t.pair);
          setDirection(t.direction);
          
          // Parse date and time
          const dObj = new Date(t.dateTime);
          setDate(dObj.toISOString().split('T')[0]);
          setTime(dObj.toTimeString().slice(0, 5));
          
          setSession(t.session);
          
          // Checklist
          const sc = t.strategyChecklist;
          setDailyTrend(sc.dailyTrend);
          setFourHourTrend(sc.fourHourTrend);
          setTwoHourSR(sc.twoHourSR);
          setOneHourSR(sc.oneHourSR);
          setEntryTimeframe(sc.entryTimeframe);
          setEngulfingConfirmation(sc.engulfingConfirmation);
          setEma50Confirmation(sc.ema50Confirmation);
          setBreakout(sc.breakout);
          setRetest(sc.retest);
          
          // Prices
          setEntryPrice(t.entryPrice.toString());
          setStopLoss(t.stopLoss.toString());
          setTakeProfit(t.takeProfit.toString());
          setRiskPercent(t.riskPercent.toString());
          setPositionSize(t.positionSize.toString());
          setResult(t.result);
          setCustomPL(t.realizedPL.toString());
          setCustomR(t.realizedR.toString());
          
          // Review
          setEmotionBefore(t.emotionBefore);
          setEmotionAfter(t.emotionAfter);
          setSelectedMistakes(t.mistakes || []);
          setLessons(t.lessons);
          setNotes(t.notes);
          
          // Screenshots
          setExistingScreenshots(t.screenshots || []);
          
        } catch (err: any) {
          console.error('Failed to fetch trade details:', err);
          setError('Failed to load trade data. Redirecting...');
          setTimeout(() => navigate('/history'), 2000);
        } finally {
          setFetchingTrade(false);
        }
      };
      
      fetchTrade();
    }
  }, [isEditMode, id]);

  // Clean up previews
  useEffect(() => {
    return () => {
      if (beforePreview) URL.revokeObjectURL(beforePreview);
      if (duringPreview) URL.revokeObjectURL(duringPreview);
      if (afterPreview) URL.revokeObjectURL(afterPreview);
    };
  }, [beforePreview, duringPreview, afterPreview]);

  // Handle image selections
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'before' | 'during' | 'after') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const previewUrl = URL.createObjectURL(file);
      
      if (type === 'before') {
        setBeforeImage(file);
        setBeforePreview(previewUrl);
      } else if (type === 'during') {
        setDuringImage(file);
        setDuringPreview(previewUrl);
      } else if (type === 'after') {
        setAfterImage(file);
        setAfterPreview(previewUrl);
      }
    }
  };

  const handleMistakeToggle = (mistake: string) => {
    if (selectedMistakes.includes(mistake)) {
      setSelectedMistakes(selectedMistakes.filter(m => m !== mistake));
    } else {
      setSelectedMistakes([...selectedMistakes, mistake]);
    }
  };

  // Helper calculations
  const calculateMetrics = () => {
    const ep = parseFloat(entryPrice);
    const sl = parseFloat(stopLoss);
    const tp = parseFloat(takeProfit);
    const rp = parseFloat(riskPercent);
    const bal = parseFloat(accountBalance);

    if (isNaN(ep) || isNaN(sl) || isNaN(tp)) {
      return { rr: 0, posSize: 0, pl: 0, r: 0 };
    }

    const riskDist = Math.abs(ep - sl);
    const rewardDist = Math.abs(tp - ep);
    const rr = riskDist > 0 ? Number((rewardDist / riskDist).toFixed(2)) : 1.0;

    // Calculate position size based on standard formula:
    // Risk Amount = Balance * Risk % / 100
    // Lot size depends on Stop Loss Distance.
    // Let's implement XAUUSD vs Forex pip calculation
    // Gold contract size is 100. Forex contract size is 100,000.
    // If SL is $10 in gold, 1 lot means $1000 risk. So lots = Risk_Amt / (SL_Dist * 100).
    const riskAmt = (bal * rp) / 100;
    let posSize = 0.01;
    
    if (riskDist > 0) {
      if (pair.toUpperCase().includes('XAU') || pair.toUpperCase().includes('GOLD')) {
        // Gold: 1 lot = 100 oz. So $1 change in gold = $100 per lot.
        posSize = Number((riskAmt / (riskDist * 100)).toFixed(2));
      } else {
        // Standard Forex: SL in pips.
        // E.g., EURUSD Entry 1.0800, SL 1.0750. Dist = 0.0050.
        // Pips = 50. 1 lot = $10 per pip. So lots = Risk_Amt / (Dist * 100000)?
        // Simple pip multiplier: for EURUSD, 1 lot = $10 per pip (when USD is quote).
        // Let's use standard contract size of 100,000.
        posSize = Number((riskAmt / (riskDist * 100000)).toFixed(2));
      }
    }
    
    // Ensure posSize is logical and clean
    if (posSize <= 0 || isNaN(posSize)) posSize = 0.01;

    // Realized PL & R
    let pl = 0;
    let r = 0;

    if (result === 'Win') {
      pl = Number((riskAmt * rr).toFixed(2));
      r = rr;
    } else if (result === 'Loss') {
      pl = Number((-riskAmt).toFixed(2));
      r = -1.0;
    } else {
      pl = 0;
      r = 0;
    }

    return { rr, posSize, pl, r };
  };

  const calculated = calculateMetrics();

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const ep = parseFloat(entryPrice);
    const sl = parseFloat(stopLoss);
    const tp = parseFloat(takeProfit);
    const rp = parseFloat(riskPercent);

    if (isNaN(ep) || isNaN(sl) || isNaN(tp) || isNaN(rp)) {
      setError('Please fill in all numerical fields with valid numbers');
      return;
    }

    if (!pair || !PAIR_OPTIONS.some(p => p.symbol === pair)) {
      setError('Please select a valid trading pair from the dropdown');
      return;
    }

    setLoading(true);

    try {
      // Assemble data object
      const dataPayload = {
        mode,
        pair: pair.toUpperCase(),
        direction,
        dateTime: `${date}T${time}:00`,
        session,
        strategyChecklist: {
          dailyTrend,
          fourHourTrend,
          twoHourSR,
          oneHourSR,
          entryTimeframe,
          engulfingConfirmation,
          ema50Confirmation,
          breakout,
          retest
        },
        entryPrice: ep,
        stopLoss: sl,
        takeProfit: tp,
        riskPercent: rp,
        riskReward: calculated.rr,
        positionSize: parseFloat(positionSize) || calculated.posSize,
        result,
        realizedPL: customPL !== '' ? parseFloat(customPL) : calculated.pl,
        realizedR: customR !== '' ? parseFloat(customR) : calculated.r,
        emotionBefore,
        emotionAfter,
        mistakes: selectedMistakes,
        lessons,
        notes,
        // Send existing screenshots list if in edit mode so backend knows which to keep
        existingScreenshots: isEditMode ? JSON.stringify(existingScreenshots) : undefined
      };

      const formData = new FormData();
      formData.append('data', JSON.stringify(dataPayload));

      // Append files
      if (beforeImage) formData.append('beforeImage', beforeImage);
      if (duringImage) formData.append('duringImage', duringImage);
      if (afterImage) formData.append('afterImage', afterImage);

      if (isEditMode && id) {
        await tradeService.updateTrade(id, formData);
      } else {
        await tradeService.createTrade(formData);
      }

      navigate('/history');
    } catch (err: any) {
      console.error('Submit trade error:', err);
      setError(
        err.response?.data?.error || 
        'Failed to save trade journal entry.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleApplyCalc = () => {
    setPositionSize(calculated.posSize.toString());
    setCustomPL(calculated.pl.toString());
    setCustomR(calculated.r.toString());
    setShowCalculator(false);
  };

  if (fetchingTrade) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gold font-medium animate-pulse">Loading trade details for editing...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-850 pb-5">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="h-8 w-8 text-gold-bright" />
              {isEditMode ? 'Edit Trade Entry' : 'Log New Trade'}
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              Record trade parameters, verify strategy parameters, and review your psychological state.
            </p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="btn-outline self-start"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-lg bg-danger/10 border border-danger/30 text-danger-light text-sm flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Main Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Col: Setup & Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Section 1: General Info */}
              <div className="card-premium">
                <h3 className="text-base font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2">
                  1. General Info
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="label-premium" htmlFor="mode">Mode</label>
                    <select
                      id="mode"
                      className="input-premium bg-surface"
                      value={mode}
                      onChange={(e) => setMode(e.target.value as 'backtesting' | 'live')}
                    >
                      <option value="backtesting">Backtesting</option>
                      <option value="live">Live Trading</option>
                    </select>
                  </div>

                  <div className="relative" ref={dropdownRef}>
                    <span className="label-premium">Pair</span>
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="input-premium flex items-center justify-between text-left w-full cursor-pointer bg-[#121212] border border-gray-850 focus:border-gold focus:outline-none"
                    >
                      <span className="flex items-center gap-2">
                        {(() => {
                          const matched = PAIR_OPTIONS.find(p => p.symbol === pair);
                          if (matched) {
                            return (
                              <>
                                <span className="text-base">{matched.icon}</span>
                                <span className="font-semibold text-white uppercase">{matched.symbol}</span>
                                <span className="text-xs text-text-secondary font-normal">({matched.name})</span>
                              </>
                            );
                          }
                          return (
                            <>
                              <span className="text-base">❓</span>
                              <span className="font-semibold text-white uppercase">{pair || 'Select Pair'}</span>
                            </>
                          );
                        })()}
                      </span>
                      <span className="text-text-secondary select-none text-xs">▼</span>
                    </button>

                    {isDropdownOpen && (
                      <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-surface border border-gray-800 shadow-2xl z-30 max-h-72 flex flex-col overflow-hidden animate-fade-in">
                        {/* Search Input */}
                        <div className="p-2 border-b border-gray-850 bg-[#0B0C10] flex items-center gap-2">
                          <input
                            type="text"
                            className="w-full bg-[#121212] border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-gold"
                            placeholder="Search (e.g. gold, eur, gbp...)"
                            value={dropdownSearch}
                            onChange={(e) => setDropdownSearch(e.target.value)}
                            onClick={(e) => e.stopPropagation()} // Prevent close on search click
                          />
                          {dropdownSearch && (
                            <button 
                              type="button" 
                              onClick={(e) => { e.stopPropagation(); setDropdownSearch(''); }}
                              className="text-xs text-text-muted hover:text-white"
                            >
                              Clear
                            </button>
                          )}
                        </div>

                        {/* Options List */}
                        <div className="overflow-y-auto flex-grow p-1 text-xs">
                          {(() => {
                            const filtered = PAIR_OPTIONS.filter(opt => 
                              opt.symbol.toLowerCase().includes(dropdownSearch.toLowerCase()) ||
                              opt.name.toLowerCase().includes(dropdownSearch.toLowerCase()) ||
                              opt.group.toLowerCase().includes(dropdownSearch.toLowerCase())
                            );

                            const groups: { [key: string]: typeof PAIR_OPTIONS } = {
                              'Metals': [],
                              'Major Forex': [],
                              'Cross Pairs': [],
                              'Indices': []
                            };

                            filtered.forEach(opt => {
                              if (groups[opt.group]) {
                                groups[opt.group].push(opt);
                              }
                            });

                            const rendered = Object.keys(groups).map(groupName => {
                              const items = groups[groupName];
                              if (items.length === 0) return null;
                              return (
                                <div key={groupName} className="mb-2">
                                  <div className="px-2.5 py-1 text-[10px] font-black text-gold uppercase tracking-wider bg-card/25 rounded">
                                    {groupName}
                                  </div>
                                  <div className="mt-1 space-y-0.5">
                                    {items.map(opt => (
                                      <button
                                        key={opt.symbol}
                                        type="button"
                                        onClick={() => handleSelectPair(opt.symbol)}
                                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition-colors ${
                                          pair === opt.symbol 
                                            ? 'bg-gold text-background font-bold' 
                                            : 'hover:bg-gray-800 text-text-secondary hover:text-white'
                                        }`}
                                      >
                                        <span className="flex items-center gap-2">
                                          <span className="text-sm">{opt.icon}</span>
                                          <span className="uppercase font-semibold">{opt.symbol}</span>
                                          {opt.name !== opt.symbol && (
                                            <span className={`text-[10px] font-normal ${pair === opt.symbol ? 'text-background/80' : 'text-text-muted'}`}>
                                              ({opt.name})
                                            </span>
                                          )}
                                        </span>
                                        {pair === opt.symbol && <span className="text-xs font-black">✓</span>}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              );
                            });

                            if (filtered.length === 0) {
                              return (
                                <div className="p-4 text-center text-text-muted">
                                  No matching pairs found
                                </div>
                              );
                            }

                            return rendered;
                          })()}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="direction">Direction</label>
                    <select
                      id="direction"
                      className="input-premium bg-surface"
                      value={direction}
                      onChange={(e) => setDirection(e.target.value as 'Buy' | 'Sell')}
                    >
                      <option value="Buy">Buy / Long</option>
                      <option value="Sell">Sell / Short</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                  <div>
                    <label className="label-premium" htmlFor="date">Date</label>
                    <input
                      id="date"
                      type="date"
                      className="input-premium"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="time">Time</label>
                    <input
                      id="time"
                      type="time"
                      className="input-premium"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="session">Session</label>
                    <select
                      id="session"
                      className="input-premium bg-surface"
                      value={session}
                      onChange={(e) => setSession(e.target.value as any)}
                    >
                      <option value="Asian">Asian</option>
                      <option value="London">London</option>
                      <option value="New York">New York</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Trade Details & Calculator */}
              <div className="card-premium relative">
                <div className="flex justify-between items-center mb-4 border-b border-gray-850 pb-2">
                  <h3 className="text-base font-bold text-gold uppercase tracking-wider">
                    2. Trade Parameters
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowCalculator(!showCalculator)}
                    className="text-xs text-gold hover:text-gold-bright hover:underline flex items-center gap-1.5 focus:outline-none"
                  >
                    <Calculator className="h-4 w-4" />
                    Calculator
                  </button>
                </div>

                {/* Calculator Panel */}
                {showCalculator && (
                  <div className="mb-6 p-4 rounded-xl bg-background border border-gold/20 animate-fade-in space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-gold uppercase tracking-wider">Position Size & P&L Calculator</span>
                      <button 
                        type="button" 
                        onClick={() => setShowCalculator(false)}
                        className="text-xs text-text-muted hover:text-white"
                      >
                        Close
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="label-premium">Account Balance ($)</label>
                        <input
                          type="number"
                          className="input-premium"
                          value={accountBalance}
                          onChange={(e) => setAccountBalance(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="label-premium">Calculated Lots Output</label>
                        <div className="input-premium bg-gray-900 border-gray-800 text-gold-bright font-bold">
                          {calculated.posSize} Lots
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-card rounded-lg text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Stop Loss Distance:</span>
                        <span className="text-white font-medium">{Math.abs(parseFloat(entryPrice) - parseFloat(stopLoss)).toFixed(5) || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Risk Reward Ratio (R):</span>
                        <span className="text-gold-bright font-bold">{calculated.rr} R</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Est. Win P&L:</span>
                        <span className="text-success font-medium">+${calculated.pl}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleApplyCalc}
                      className="btn-gold !py-1.5 w-full text-xs"
                    >
                      Apply Outputs to Form fields
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="label-premium" htmlFor="entryPrice">Entry Price</label>
                    <input
                      id="entryPrice"
                      type="number"
                      step="0.00001"
                      className="input-premium font-mono"
                      value={entryPrice}
                      onChange={(e) => setEntryPrice(e.target.value)}
                      placeholder="1.08200"
                      required
                    />
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="stopLoss">Stop Loss (SL)</label>
                    <input
                      id="stopLoss"
                      type="number"
                      step="0.00001"
                      className="input-premium font-mono"
                      value={stopLoss}
                      onChange={(e) => setStopLoss(e.target.value)}
                      placeholder="1.07900"
                      required
                    />
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="takeProfit">Take Profit (TP)</label>
                    <input
                      id="takeProfit"
                      type="number"
                      step="0.00001"
                      className="input-premium font-mono"
                      value={takeProfit}
                      onChange={(e) => setTakeProfit(e.target.value)}
                      placeholder="1.08900"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                  <div>
                    <label className="label-premium" htmlFor="riskPercent">Risk per Trade (%)</label>
                    <input
                      id="riskPercent"
                      type="number"
                      step="0.1"
                      className="input-premium"
                      value={riskPercent}
                      onChange={(e) => setRiskPercent(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="positionSize">Position Size (Lots)</label>
                    <input
                      id="positionSize"
                      type="number"
                      step="0.01"
                      className="input-premium font-mono"
                      value={positionSize}
                      onChange={(e) => setPositionSize(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="result">Result</label>
                    <select
                      id="result"
                      className={`input-premium bg-surface font-bold ${
                        result === 'Win' ? 'text-success' : result === 'Loss' ? 'text-danger' : 'text-text-secondary'
                      }`}
                      value={result}
                      onChange={(e) => setResult(e.target.value as any)}
                    >
                      <option value="Win" className="text-success font-semibold">Win</option>
                      <option value="Loss" className="text-danger font-semibold">Loss</option>
                      <option value="Break Even" className="text-white font-semibold">Break Even</option>
                    </select>
                  </div>
                </div>

                {/* Realized PL & R Overrides */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 border-t border-gray-850 pt-4">
                  <div>
                    <label className="label-premium flex items-center gap-1.5" htmlFor="customPL">
                      Realized Profit/Loss ($)
                      <span className="text-[10px] text-text-muted">(Optional override)</span>
                    </label>
                    <input
                      id="customPL"
                      type="number"
                      step="0.01"
                      className="input-premium font-mono"
                      placeholder={`Calculated: ${calculated.pl}`}
                      value={customPL}
                      onChange={(e) => setCustomPL(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="label-premium flex items-center gap-1.5" htmlFor="customR">
                      Realized R-Multiple
                      <span className="text-[10px] text-text-muted">(Optional override)</span>
                    </label>
                    <input
                      id="customR"
                      type="number"
                      step="0.01"
                      className="input-premium font-mono"
                      placeholder={`Calculated: ${calculated.r}`}
                      value={customR}
                      onChange={(e) => setCustomR(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Trade Review */}
              <div className="card-premium">
                <h3 className="text-base font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2">
                  3. Psychology & Notes
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-premium" htmlFor="emotionBefore">Emotion Before Trade</label>
                    <select
                      id="emotionBefore"
                      className="input-premium bg-surface"
                      value={emotionBefore}
                      onChange={(e) => setEmotionBefore(e.target.value)}
                    >
                      {COMMON_EMOTIONS.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="emotionAfter">Emotion After Trade</label>
                    <select
                      id="emotionAfter"
                      className="input-premium bg-surface"
                      value={emotionAfter}
                      onChange={(e) => setEmotionAfter(e.target.value)}
                    >
                      {COMMON_EMOTIONS.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="label-premium">Mistakes Identified</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto border border-gray-850 p-3 rounded-lg bg-[#121212] pr-1">
                    {COMMON_MISTAKES.map(m => {
                      const checked = selectedMistakes.includes(m);
                      return (
                        <label 
                          key={m}
                          className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors text-xs ${
                            checked ? 'bg-gold/10 border border-gold/30 text-white font-medium' : 'hover:bg-gray-800 text-text-secondary'
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="accent-gold h-4 w-4"
                            checked={checked}
                            onChange={() => handleMistakeToggle(m)}
                          />
                          {m}
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4">
                  <div>
                    <label className="label-premium" htmlFor="lessons">Lessons Learned</label>
                    <textarea
                      id="lessons"
                      rows={3}
                      className="input-premium"
                      placeholder="What did this trade teach you about execution, risk, or psychology?"
                      value={lessons}
                      onChange={(e) => setLessons(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="notes">Notes / Observations</label>
                    <textarea
                      id="notes"
                      rows={3}
                      className="input-premium"
                      placeholder="Trade entry triggers, market conditions, narrative notes..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Col: Strategy Checklist & Uploads */}
            <div className="space-y-6">
              {/* Checklist */}
              <div className="card-premium">
                <h3 className="text-base font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2">
                  Checklist Rules
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="label-premium" htmlFor="dailyTrend">Daily Trend</label>
                    <select
                      id="dailyTrend"
                      className="input-premium bg-surface"
                      value={dailyTrend}
                      onChange={(e) => setDailyTrend(e.target.value as any)}
                    >
                      <option value="Bullish">Bullish 🐂</option>
                      <option value="Bearish">Bearish 🐻</option>
                    </select>
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="fourHourTrend">4H Trend</label>
                    <select
                      id="fourHourTrend"
                      className="input-premium bg-surface"
                      value={fourHourTrend}
                      onChange={(e) => setFourHourTrend(e.target.value as any)}
                    >
                      <option value="Bullish">Bullish 🐂</option>
                      <option value="Bearish">Bearish 🐻</option>
                    </select>
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="entryTimeframe">Entry Timeframe</label>
                    <select
                      id="entryTimeframe"
                      className="input-premium bg-surface"
                      value={entryTimeframe}
                      onChange={(e) => setEntryTimeframe(e.target.value as any)}
                    >
                      <option value="15m">15m Timeframe</option>
                      <option value="5m">5m Timeframe</option>
                    </select>
                  </div>

                  <div className="border-t border-gray-850 pt-4 space-y-2">
                    <span className="text-xs font-semibold text-text-secondary uppercase tracking-wide block mb-1">Confirmations</span>
                    
                    {[
                      { state: twoHourSR, setter: setTwoHourSR, label: '2H Support & Resistance' },
                      { state: oneHourSR, setter: setOneHourSR, label: '1H Support & Resistance' },
                      { state: engulfingConfirmation, setter: setEngulfingConfirmation, label: 'Engulfing Candlestick' },
                      { state: ema50Confirmation, setter: setEma50Confirmation, label: '50 EMA Confirmation' },
                      { state: breakout, setter: setBreakout, label: 'Breakout Setup' },
                      { state: retest, setter: setRetest, label: 'Retest Confirmation' }
                    ].map((item, idx) => (
                      <label 
                        key={idx}
                        className="flex items-center gap-3 cursor-pointer select-none text-sm text-text-secondary hover:text-white"
                      >
                        <input
                          type="checkbox"
                          className="rounded border-gray-800 bg-[#121212] text-gold focus:ring-gold accent-gold h-4 w-4"
                          checked={item.state}
                          onChange={(e) => item.setter(e.target.checked)}
                        />
                        {item.label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Screenshot Uploads */}
              <div className="card-premium">
                <h3 className="text-base font-bold text-gold uppercase tracking-wider mb-4 border-b border-gray-850 pb-2">
                  Screenshots
                </h3>
                
                {isEditMode && existingScreenshots.length > 0 && (
                  <div className="mb-4 space-y-2">
                    <span className="text-xs text-text-muted uppercase font-bold tracking-wider block">Active Screenshots</span>
                    <div className="grid grid-cols-3 gap-2">
                      {existingScreenshots.map((shot, idx) => (
                        <div key={idx} className="relative group border border-gray-800 rounded bg-[#121212]">
                          <img src={shot.url} className="h-14 w-full object-cover rounded" alt={shot.type} />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded">
                            <button
                              type="button"
                              onClick={() => setExistingScreenshots(existingScreenshots.filter((_, i) => i !== idx))}
                              className="text-[10px] text-danger font-bold uppercase hover:underline"
                            >
                              Delete
                            </button>
                          </div>
                          <span className="absolute bottom-0.5 right-1 text-[8px] bg-background/80 text-gold px-1 rounded uppercase">
                            {shot.type}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {/* Before */}
                  <div>
                    <label className="label-premium block">Before Entry</label>
                    <div className="flex items-center gap-3 mt-1">
                      <label className="flex-grow flex items-center justify-center gap-2 border border-dashed border-gray-800 hover:border-gold/50 cursor-pointer p-3 rounded-lg text-xs text-text-secondary bg-[#121212] transition-colors">
                        <Upload className="h-4 w-4 text-gold" />
                        <span>{beforeImage ? beforeImage.name.substring(0, 15) + '...' : 'Upload Image'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFileChange(e, 'before')}
                        />
                      </label>
                      {(beforePreview || existingScreenshots.some(s => s.type === 'before')) && (
                        <img
                          src={beforePreview || existingScreenshots.find(s => s.type === 'before')?.url}
                          className="h-10 w-10 object-cover rounded-lg border border-gray-800"
                          alt="Before Preview"
                        />
                      )}
                    </div>
                  </div>

                  {/* During */}
                  <div>
                    <label className="label-premium block">During Trade</label>
                    <div className="flex items-center gap-3 mt-1">
                      <label className="flex-grow flex items-center justify-center gap-2 border border-dashed border-gray-800 hover:border-gold/50 cursor-pointer p-3 rounded-lg text-xs text-text-secondary bg-[#121212] transition-colors">
                        <Upload className="h-4 w-4 text-gold" />
                        <span>{duringImage ? duringImage.name.substring(0, 15) + '...' : 'Upload Image'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFileChange(e, 'during')}
                        />
                      </label>
                      {(duringPreview || existingScreenshots.some(s => s.type === 'during')) && (
                        <img
                          src={duringPreview || existingScreenshots.find(s => s.type === 'during')?.url}
                          className="h-10 w-10 object-cover rounded-lg border border-gray-800"
                          alt="During Preview"
                        />
                      )}
                    </div>
                  </div>

                  {/* After */}
                  <div>
                    <label className="label-premium block">After Close</label>
                    <div className="flex items-center gap-3 mt-1">
                      <label className="flex-grow flex items-center justify-center gap-2 border border-dashed border-gray-800 hover:border-gold/50 cursor-pointer p-3 rounded-lg text-xs text-text-secondary bg-[#121212] transition-colors">
                        <Upload className="h-4 w-4 text-gold" />
                        <span>{afterImage ? afterImage.name.substring(0, 15) + '...' : 'Upload Image'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFileChange(e, 'after')}
                        />
                      </label>
                      {(afterPreview || existingScreenshots.some(s => s.type === 'after')) && (
                        <img
                          src={afterPreview || existingScreenshots.find(s => s.type === 'after')?.url}
                          className="h-10 w-10 object-cover rounded-lg border border-gray-800"
                          alt="After Preview"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-4 border-t border-gray-850 pt-6">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-outline"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-gold px-8 py-3"
              disabled={loading}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-background border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  <span>{isEditMode ? 'Save Changes' : 'Log Trade Entry'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default AddTrade;
