import { Response } from 'express';
import Trade, { IScreenshot } from '../models/Trade';
import { AuthenticatedRequest } from '../middleware/auth';
import { uploadToCloudinaryOrLocal } from '../middleware/upload';

export const createTrade = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Parse nested body if it's sent as JSON string in form-data
    let body = req.body;
    if (typeof req.body.data === 'string') {
      try {
        body = JSON.parse(req.body.data);
      } catch (err) {
        return res.status(400).json({ error: 'Invalid JSON format in data field' });
      }
    }

    const {
      mode,
      pair,
      direction,
      dateTime,
      session,
      strategyChecklist,
      entryPrice,
      stopLoss,
      takeProfit,
      riskPercent,
      riskReward,
      positionSize,
      result,
      realizedPL,
      realizedR,
      emotionBefore,
      emotionAfter,
      mistakes,
      lessons,
      notes
    } = body;

    // Validate required fields
    if (!mode || !pair || !direction || !dateTime || !session || !entryPrice || !stopLoss || !takeProfit || !riskPercent || !result) {
      return res.status(400).json({ error: 'Missing required trade details' });
    }

    // Handle files
    const screenshots: IScreenshot[] = [];
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

    if (files) {
      const types: ('before' | 'during' | 'after')[] = ['before', 'during', 'after'];
      for (const type of types) {
        const fileArray = files[`${type}Image`] || files[type];
        if (fileArray && fileArray.length > 0) {
          const fileUrl = await uploadToCloudinaryOrLocal(fileArray[0], req);
          screenshots.push({ type, url: fileUrl });
        }
      }
    }

    // Calculate details if not fully provided
    const ep = Number(entryPrice);
    const sl = Number(stopLoss);
    const tp = Number(takeProfit);
    const rp = Number(riskPercent);

    // Calculated risk:reward
    let calculatedRR = Number(riskReward);
    if (!calculatedRR || isNaN(calculatedRR)) {
      const riskDist = Math.abs(ep - sl);
      const rewardDist = Math.abs(tp - ep);
      calculatedRR = riskDist > 0 ? Number((rewardDist / riskDist).toFixed(2)) : 1.0;
    }

    // Calculated realized PL & R if not provided
    // For a real account, we log PL in cash. If not provided, we can estimate it based on riskPercent
    // E.g., if risk is 1%, and account is nominal $10,000, risk is $100.
    // If win, we make 100 * RR. If loss, we lose 100.
    let finalPL = Number(realizedPL);
    if (isNaN(finalPL)) {
      if (result === 'Win') finalPL = rp * 100 * calculatedRR; // Mock $ values
      else if (result === 'Loss') finalPL = -rp * 100;
      else finalPL = 0;
    }

    let finalR = Number(realizedR);
    if (isNaN(finalR)) {
      if (result === 'Win') finalR = calculatedRR;
      else if (result === 'Loss') finalR = -1.0;
      else finalR = 0;
    }

    // Check strategy checklist formatting
    const sc = strategyChecklist || {};

    const trade = new Trade({
      userId: req.user.id,
      mode,
      pair,
      direction,
      dateTime: new Date(dateTime),
      session,
      strategyChecklist: {
        dailyTrend: sc.dailyTrend || 'Bullish',
        fourHourTrend: sc.fourHourTrend || 'Bullish',
        twoHourSR: !!sc.twoHourSR,
        oneHourSR: !!sc.oneHourSR,
        entryTimeframe: sc.entryTimeframe || '15m',
        engulfingConfirmation: !!sc.engulfingConfirmation,
        ema50Confirmation: !!sc.ema50Confirmation,
        breakout: !!sc.breakout,
        retest: !!sc.retest
      },
      entryPrice: ep,
      stopLoss: sl,
      takeProfit: tp,
      riskPercent: rp,
      riskReward: calculatedRR,
      positionSize: Number(positionSize) || 1.0,
      result,
      realizedPL: finalPL,
      realizedR: finalR,
      emotionBefore: emotionBefore || '',
      emotionAfter: emotionAfter || '',
      mistakes: Array.isArray(mistakes) ? mistakes : mistakes ? [mistakes] : [],
      lessons: lessons || '',
      notes: notes || '',
      screenshots
    });

    await trade.save();
    res.status(201).json({ message: 'Trade created successfully', trade });
  } catch (error: any) {
    console.error('Create trade error:', error);
    res.status(500).json({ error: 'Internal server error while creating trade' });
  }
};

export const getTrades = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const {
      mode,
      pair,
      result,
      session,
      month, // 1-12
      year,
      strategy, // 'breakout', 'retest', etc.
      search,
      sortBy = 'dateTime',
      sortOrder = 'desc',
      page = '1',
      limit = '20'
    } = req.query;

    const query: any = { userId: req.user.id };

    // Apply filters
    if (mode) query.mode = mode;
    if (pair) query.pair = (pair as string).toUpperCase();
    if (result) query.result = result;
    if (session) query.session = session;

    // Date filters
    if (year) {
      const y = parseInt(year as string);
      let start: Date;
      let end: Date;

      if (month) {
        const m = parseInt(month as string) - 1; // 0-indexed
        start = new Date(y, m, 1);
        end = new Date(y, m + 1, 0, 23, 59, 59, 999);
      } else {
        start = new Date(y, 0, 1);
        end = new Date(y, 11, 31, 23, 59, 59, 999);
      }
      query.dateTime = { $gte: start, $lte: end };
    }

    // Strategy checklist filter
    if (strategy) {
      const stratKey = `strategyChecklist.${strategy}`;
      query[stratKey] = true;
    }

    // Text search (in notes, mistakes, lessons, pair)
    if (search) {
      const searchRegex = new RegExp(search as string, 'i');
      query.$or = [
        { notes: searchRegex },
        { lessons: searchRegex },
        { mistakes: searchRegex },
        { pair: searchRegex }
      ];
    }

    // Pagination
    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 20;
    const skipNum = (pageNum - 1) * limitNum;

    // Sorting
    const sortObj: any = {};
    sortObj[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

    const total = await Trade.countDocuments(query);
    const trades = await Trade.find(query)
      .sort(sortObj)
      .skip(skipNum)
      .limit(limitNum);

    res.json({
      trades,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error: any) {
    console.error('Get trades error:', error);
    res.status(500).json({ error: 'Internal server error while fetching trades' });
  }
};

export const getTradeById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const trade = await Trade.findOne({ _id: req.params.id, userId: req.user.id });

    if (!trade) {
      return res.status(404).json({ error: 'Trade not found' });
    }

    res.json({ trade });
  } catch (error: any) {
    console.error('Get trade by ID error:', error);
    res.status(500).json({ error: 'Internal server error while fetching trade details' });
  }
};

export const updateTrade = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const tradeId = req.params.id;
    const existingTrade = await Trade.findOne({ _id: tradeId, userId: req.user.id });

    if (!existingTrade) {
      return res.status(404).json({ error: 'Trade not found' });
    }

    let body = req.body;
    if (typeof req.body.data === 'string') {
      try {
        body = JSON.parse(req.body.data);
      } catch (err) {
        return res.status(400).json({ error: 'Invalid JSON format in data field' });
      }
    }

    const {
      mode,
      pair,
      direction,
      dateTime,
      session,
      strategyChecklist,
      entryPrice,
      stopLoss,
      takeProfit,
      riskPercent,
      riskReward,
      positionSize,
      result,
      realizedPL,
      realizedR,
      emotionBefore,
      emotionAfter,
      mistakes,
      lessons,
      notes,
      existingScreenshots // Sent as JSON array of already uploaded images to keep
    } = body;

    // Handle new uploads
    const screenshots: IScreenshot[] = [];
    
    // Parse existing screenshots if any
    if (existingScreenshots) {
      try {
        const parsed = typeof existingScreenshots === 'string' ? JSON.parse(existingScreenshots) : existingScreenshots;
        if (Array.isArray(parsed)) {
          screenshots.push(...parsed);
        }
      } catch (err) {
        console.error('Failed to parse existing screenshots:', err);
      }
    } else {
      // Default to keeping existing trade screenshots if not explicitly instructed to overwrite/clear
      screenshots.push(...existingTrade.screenshots);
    }

    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

    if (files) {
      const types: ('before' | 'during' | 'after')[] = ['before', 'during', 'after'];
      for (const type of types) {
        const fileArray = files[`${type}Image`] || files[type];
        if (fileArray && fileArray.length > 0) {
          const fileUrl = await uploadToCloudinaryOrLocal(fileArray[0], req);
          // Remove old screenshot of the same type if it exists
          const idx = screenshots.findIndex(s => s.type === type);
          if (idx !== -1) {
            screenshots.splice(idx, 1);
          }
          screenshots.push({ type, url: fileUrl });
        }
      }
    }

    // Apply updates
    if (mode) existingTrade.mode = mode;
    if (pair) existingTrade.pair = pair;
    if (direction) existingTrade.direction = direction;
    if (dateTime) existingTrade.dateTime = new Date(dateTime);
    if (session) existingTrade.session = session;

    if (strategyChecklist) {
      const sc = strategyChecklist;
      existingTrade.strategyChecklist = {
        dailyTrend: sc.dailyTrend || existingTrade.strategyChecklist.dailyTrend,
        fourHourTrend: sc.fourHourTrend || existingTrade.strategyChecklist.fourHourTrend,
        twoHourSR: sc.twoHourSR !== undefined ? !!sc.twoHourSR : existingTrade.strategyChecklist.twoHourSR,
        oneHourSR: sc.oneHourSR !== undefined ? !!sc.oneHourSR : existingTrade.strategyChecklist.oneHourSR,
        entryTimeframe: sc.entryTimeframe || existingTrade.strategyChecklist.entryTimeframe,
        engulfingConfirmation: sc.engulfingConfirmation !== undefined ? !!sc.engulfingConfirmation : existingTrade.strategyChecklist.engulfingConfirmation,
        ema50Confirmation: sc.ema50Confirmation !== undefined ? !!sc.ema50Confirmation : existingTrade.strategyChecklist.ema50Confirmation,
        breakout: sc.breakout !== undefined ? !!sc.breakout : existingTrade.strategyChecklist.breakout,
        retest: sc.retest !== undefined ? !!sc.retest : existingTrade.strategyChecklist.retest
      };
    }

    if (entryPrice !== undefined) existingTrade.entryPrice = Number(entryPrice);
    if (stopLoss !== undefined) existingTrade.stopLoss = Number(stopLoss);
    if (takeProfit !== undefined) existingTrade.takeProfit = Number(takeProfit);
    if (riskPercent !== undefined) existingTrade.riskPercent = Number(riskPercent);
    if (positionSize !== undefined) existingTrade.positionSize = Number(positionSize);
    if (result) existingTrade.result = result;

    // Recompute RR if entry, stop loss, or take profit changed
    if (entryPrice !== undefined || stopLoss !== undefined || takeProfit !== undefined) {
      const ep = existingTrade.entryPrice;
      const sl = existingTrade.stopLoss;
      const tp = existingTrade.takeProfit;
      const riskDist = Math.abs(ep - sl);
      const rewardDist = Math.abs(tp - ep);
      existingTrade.riskReward = riskDist > 0 ? Number((rewardDist / riskDist).toFixed(2)) : 1.0;
    } else if (riskReward !== undefined) {
      existingTrade.riskReward = Number(riskReward);
    }

    if (realizedPL !== undefined) {
      existingTrade.realizedPL = Number(realizedPL);
    } else {
      // Re-estimate PL based on new results/RR if not custom input
      const rp = existingTrade.riskPercent;
      const rr = existingTrade.riskReward;
      if (existingTrade.result === 'Win') existingTrade.realizedPL = rp * 100 * rr;
      else if (existingTrade.result === 'Loss') existingTrade.realizedPL = -rp * 100;
      else existingTrade.realizedPL = 0;
    }

    if (realizedR !== undefined) {
      existingTrade.realizedR = Number(realizedR);
    } else {
      if (existingTrade.result === 'Win') existingTrade.realizedR = existingTrade.riskReward;
      else if (existingTrade.result === 'Loss') existingTrade.realizedR = -1.0;
      else existingTrade.realizedR = 0;
    }

    if (emotionBefore !== undefined) existingTrade.emotionBefore = emotionBefore;
    if (emotionAfter !== undefined) existingTrade.emotionAfter = emotionAfter;
    if (lessons !== undefined) existingTrade.lessons = lessons;
    if (notes !== undefined) existingTrade.notes = notes;
    if (mistakes !== undefined) {
      existingTrade.mistakes = Array.isArray(mistakes) ? mistakes : [mistakes];
    }

    existingTrade.screenshots = screenshots;

    await existingTrade.save();
    res.json({ message: 'Trade updated successfully', trade: existingTrade });
  } catch (error: any) {
    console.error('Update trade error:', error);
    res.status(500).json({ error: 'Internal server error while updating trade' });
  }
};

export const deleteTrade = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const trade = await Trade.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

    if (!trade) {
      return res.status(404).json({ error: 'Trade not found' });
    }

    res.json({ message: 'Trade deleted successfully' });
  } catch (error: any) {
    console.error('Delete trade error:', error);
    res.status(500).json({ error: 'Internal server error while deleting trade' });
  }
};
