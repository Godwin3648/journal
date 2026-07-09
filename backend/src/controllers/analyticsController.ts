import { Response } from 'express';
import Trade from '../models/Trade';
import { AuthenticatedRequest } from '../middleware/auth';

export const getDashboardMetrics = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { mode } = req.query; // 'backtesting' | 'live'
    if (!mode) {
      return res.status(400).json({ error: 'Mode is required' });
    }

    // Get all trades sorted by date ascending for equity curve and streak calculations
    const trades = await Trade.find({ userId: req.user.id, mode: mode as string }).sort({ dateTime: 1 });

    const totalTrades = trades.length;
    const wins = trades.filter(t => t.result === 'Win');
    const losses = trades.filter(t => t.result === 'Loss');
    const breakEvens = trades.filter(t => t.result === 'Break Even');

    const winningTrades = wins.length;
    const losingTrades = losses.length;
    const breakEvenTrades = breakEvens.length;

    // Calculations
    const winRate = totalTrades > 0 ? Number(((winningTrades / totalTrades) * 100).toFixed(1)) : 0;

    // Profit Factor
    const grossProfit = wins.reduce((sum, t) => sum + (t.realizedPL || 0), 0);
    const grossLoss = Math.abs(losses.reduce((sum, t) => sum + (t.realizedPL || 0), 0));
    const profitFactor = grossLoss > 0 ? Number((grossProfit / grossLoss).toFixed(2)) : grossProfit > 0 ? 999 : 0;

    // Average RR
    const averageRR = totalTrades > 0
      ? Number((trades.reduce((sum, t) => sum + (t.riskReward || 0), 0) / totalTrades).toFixed(2))
      : 0;

    // Total Profit/Loss and Total R
    const totalPL = trades.reduce((sum, t) => sum + (t.realizedPL || 0), 0);
    const totalR = trades.reduce((sum, t) => sum + (t.realizedR || 0), 0);

    // Expectancy = (Win % * Avg Win PL) - (Loss % * Avg Loss PL)
    const avgWin = winningTrades > 0 ? grossProfit / winningTrades : 0;
    const avgLoss = losingTrades > 0 ? grossLoss / losingTrades : 0;
    const winPercent = totalTrades > 0 ? winningTrades / totalTrades : 0;
    const lossPercent = totalTrades > 0 ? losingTrades / totalTrades : 0;
    const expectancy = Number((winPercent * avgWin - lossPercent * avgLoss).toFixed(2));

    // Calculate streaks
    let currentWinStreak = 0;
    let currentLossStreak = 0;
    let maxWinStreak = 0;
    let maxLossStreak = 0;

    let tempWin = 0;
    let tempLoss = 0;

    for (const trade of trades) {
      if (trade.result === 'Win') {
        tempWin++;
        tempLoss = 0;
        if (tempWin > maxWinStreak) maxWinStreak = tempWin;
      } else if (trade.result === 'Loss') {
        tempLoss++;
        tempWin = 0;
        if (tempLoss > maxLossStreak) maxLossStreak = tempLoss;
      } else {
        // Break Even resets streaks or leaves them? Usually, BE pauses/resets streaks
        tempWin = 0;
        tempLoss = 0;
      }
    }
    // Current streak is the last state in the loop
    currentWinStreak = tempWin;
    currentLossStreak = tempLoss;

    // Equity Curve: Running P&L
    let runningPL = 0;
    let runningR = 0;
    const equityCurve = trades.map((t, idx) => {
      runningPL += t.realizedPL || 0;
      runningR += t.realizedR || 0;
      return {
        tradeIndex: idx + 1,
        dateTime: t.dateTime,
        pair: t.pair,
        result: t.result,
        pL: runningPL,
        rMultiple: runningR
      };
    });

    // Monthly performance
    const monthlyStatsMap: { [key: string]: { profit: number; r: number; tradesCount: number } } = {};
    trades.forEach(t => {
      const date = new Date(t.dateTime);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; // YYYY-MM
      if (!monthlyStatsMap[key]) {
        monthlyStatsMap[key] = { profit: 0, r: 0, tradesCount: 0 };
      }
      monthlyStatsMap[key].profit += t.realizedPL || 0;
      monthlyStatsMap[key].r += t.realizedR || 0;
      monthlyStatsMap[key].tradesCount += 1;
    });

    const monthlyPerformance = Object.keys(monthlyStatsMap).map(key => ({
      month: key,
      profit: Number(monthlyStatsMap[key].profit.toFixed(2)),
      r: Number(monthlyStatsMap[key].r.toFixed(2)),
      count: monthlyStatsMap[key].tradesCount
    })).sort((a, b) => a.month.localeCompare(b.month));

    // Get recent 5 trades
    const recentTrades = await Trade.find({ userId: req.user.id, mode: mode as string })
      .sort({ dateTime: -1 })
      .limit(5);

    res.json({
      metrics: {
        totalTrades,
        winningTrades,
        losingTrades,
        breakEvenTrades,
        winRate,
        profitFactor,
        expectancy,
        totalR: Number(totalR.toFixed(2)),
        totalPL: Number(totalPL.toFixed(2)),
        averageRR,
        currentWinStreak,
        currentLossStreak,
        maxWinStreak,
        maxLossStreak
      },
      equityCurve,
      monthlyPerformance,
      recentTrades
    });
  } catch (error: any) {
    console.error('Get dashboard metrics error:', error);
    res.status(500).json({ error: 'Internal server error while fetching dashboard metrics' });
  }
};

export const getAdvancedAnalytics = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { mode } = req.query;
    if (!mode) {
      return res.status(400).json({ error: 'Mode is required' });
    }

    const trades = await Trade.find({ userId: req.user.id, mode: mode as string }).sort({ dateTime: 1 });

    if (trades.length === 0) {
      return res.json({
        hasData: false,
        sessionPerformance: [],
        pairPerformance: [],
        strategyPerformance: [],
        emotionsPerformance: [],
        bestSetup: null,
        worstSetup: null,
        dailyPerformance: []
      });
    }

    // Helper for computing aggregated statistics
    const calculateAggregatedStats = (tradeList: typeof trades) => {
      const total = tradeList.length;
      const wins = tradeList.filter(t => t.result === 'Win').length;
      const losses = tradeList.filter(t => t.result === 'Loss').length;
      const be = tradeList.filter(t => t.result === 'Break Even').length;
      const winRate = total > 0 ? Number(((wins / total) * 100).toFixed(1)) : 0;
      const netPL = tradeList.reduce((sum, t) => sum + (t.realizedPL || 0), 0);
      const netR = tradeList.reduce((sum, t) => sum + (t.realizedR || 0), 0);
      return { total, wins, losses, be, winRate, netPL: Number(netPL.toFixed(2)), netR: Number(netR.toFixed(2)) };
    };

    // 1. Session Performance
    const sessions = ['Asian', 'London', 'New York'] as const;
    const sessionPerformance = sessions.map(session => {
      const filtered = trades.filter(t => t.session === session);
      return {
        session,
        ...calculateAggregatedStats(filtered)
      };
    });

    // 2. Pair Performance
    const pairsMap: { [pair: string]: typeof trades } = {};
    trades.forEach(t => {
      const p = t.pair.toUpperCase();
      if (!pairsMap[p]) pairsMap[p] = [];
      pairsMap[p].push(t);
    });
    const pairPerformance = Object.keys(pairsMap).map(pair => ({
      pair,
      ...calculateAggregatedStats(pairsMap[pair])
    })).sort((a, b) => b.netPL - a.netPL);

    // 3. Strategy / Setup Performance
    // The checklist items that represent strategies
    const strategies = [
      { key: 'breakout', name: 'Breakout' },
      { key: 'retest', name: 'Retest' },
      { key: 'engulfingConfirmation', name: 'Engulfing Confirmation' },
      { key: 'ema50Confirmation', name: '50 EMA Confirmation' },
      { key: 'twoHourSR', name: '2H S&R' },
      { key: 'oneHourSR', name: '1H S&R' }
    ];

    const strategyPerformance = strategies.map(strat => {
      const filtered = trades.filter(t => {
        const checklist = t.strategyChecklist as any;
        return checklist && checklist[strat.key] === true;
      });
      return {
        strategy: strat.name,
        key: strat.key,
        ...calculateAggregatedStats(filtered)
      };
    });

    // Find Best and Worst setups (by Net R-multiple)
    let bestSetup = null;
    let worstSetup = null;
    if (strategyPerformance.length > 0) {
      // Filter out strategies with 0 trades
      const activeStrats = strategyPerformance.filter(s => s.total > 0);
      if (activeStrats.length > 0) {
        bestSetup = activeStrats.reduce((prev, current) => (prev.netR > current.netR) ? prev : current);
        worstSetup = activeStrats.reduce((prev, current) => (prev.netR < current.netR) ? prev : current);
      }
    }

    // 4. Daily performance (Profit by day of the week)
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const weekdayPLs: { [key: number]: number } = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    trades.forEach(t => {
      const d = new Date(t.dateTime);
      const day = d.getDay();
      weekdayPLs[day] += t.realizedPL || 0;
    });
    const dailyPerformance = Object.keys(weekdayPLs).map(dayIndexStr => {
      const dayIdx = parseInt(dayIndexStr);
      return {
        dayIndex: dayIdx,
        dayName: weekdays[dayIdx],
        profit: Number(weekdayPLs[dayIdx].toFixed(2))
      };
    });

    // 5. Emotions vs. Success
    const emotionsMap: { [emotion: string]: typeof trades } = {};
    trades.forEach(t => {
      const emo = (t.emotionBefore || 'Neutral').trim();
      if (emo) {
        // Capitalize first letter
        const formatted = emo.charAt(0).toUpperCase() + emo.slice(1).toLowerCase();
        if (!emotionsMap[formatted]) emotionsMap[formatted] = [];
        emotionsMap[formatted].push(t);
      }
    });
    const emotionsPerformance = Object.keys(emotionsMap).map(emotion => ({
      emotion,
      ...calculateAggregatedStats(emotionsMap[emotion])
    }));

    res.json({
      hasData: true,
      sessionPerformance,
      pairPerformance,
      strategyPerformance,
      emotionsPerformance,
      bestSetup,
      worstSetup,
      dailyPerformance
    });
  } catch (error: any) {
    console.error('Get advanced analytics error:', error);
    res.status(500).json({ error: 'Internal server error while fetching advanced analytics' });
  }
};
