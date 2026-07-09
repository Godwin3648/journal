import mongoose, { Schema, Document } from 'mongoose';

export interface IScreenshot {
  type: 'before' | 'during' | 'after';
  url: string;
}

export interface IStrategyChecklist {
  dailyTrend: 'Bullish' | 'Bearish';
  fourHourTrend: 'Bullish' | 'Bearish';
  twoHourSR: boolean;
  oneHourSR: boolean;
  entryTimeframe: '5m' | '15m';
  engulfingConfirmation: boolean;
  ema50Confirmation: boolean;
  breakout: boolean;
  retest: boolean;
}

export interface ITrade extends Document {
  userId: mongoose.Types.ObjectId;
  mode: 'backtesting' | 'live';
  pair: string;
  direction: 'Buy' | 'Sell';
  dateTime: Date;
  session: 'Asian' | 'London' | 'New York';
  
  // Strategy Checklist
  strategyChecklist: IStrategyChecklist;
  
  // Trade Details
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  riskPercent: number;
  riskReward: number; // Planned/Calculated RR ratio
  positionSize: number;
  result: 'Win' | 'Loss' | 'Break Even';
  realizedPL: number; // Absolute profit/loss value in currency (positive for Win, negative for Loss, ~0 for Break Even)
  realizedR?: number; // Realized R-multiple (e.g., +2.5 R, -1.0 R, 0 R)

  // Trade Review
  emotionBefore: string;
  emotionAfter: string;
  mistakes: string[];
  lessons: string;
  notes: string;

  // Attachments
  screenshots: IScreenshot[];

  createdAt: Date;
  updatedAt: Date;
}

const ScreenshotSchema = new Schema({
  type: { type: String, enum: ['before', 'during', 'after'], required: true },
  url: { type: String, required: true }
}, { _id: false });

const StrategyChecklistSchema = new Schema({
  dailyTrend: { type: String, enum: ['Bullish', 'Bearish'], required: true },
  fourHourTrend: { type: String, enum: ['Bullish', 'Bearish'], required: true },
  twoHourSR: { type: Boolean, default: false },
  oneHourSR: { type: Boolean, default: false },
  entryTimeframe: { type: String, enum: ['5m', '15m'], required: true },
  engulfingConfirmation: { type: Boolean, default: false },
  ema50Confirmation: { type: Boolean, default: false },
  breakout: { type: Boolean, default: false },
  retest: { type: Boolean, default: false }
}, { _id: false });

const TradeSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    mode: { type: String, enum: ['backtesting', 'live'], required: true },
    pair: { type: String, required: true, uppercase: true, trim: true },
    direction: { type: String, enum: ['Buy', 'Sell'], required: true },
    dateTime: { type: Date, required: true },
    session: { type: String, enum: ['Asian', 'London', 'New York'], required: true },
    
    strategyChecklist: { type: StrategyChecklistSchema, required: true },
    
    entryPrice: { type: Number, required: true },
    stopLoss: { type: Number, required: true },
    takeProfit: { type: Number, required: true },
    riskPercent: { type: Number, required: true },
    riskReward: { type: Number, required: true },
    positionSize: { type: Number, required: true },
    result: { type: String, enum: ['Win', 'Loss', 'Break Even'], required: true },
    realizedPL: { type: Number, required: true },
    realizedR: { type: Number },

    emotionBefore: { type: String, default: '' },
    emotionAfter: { type: String, default: '' },
    mistakes: { type: [String], default: [] },
    lessons: { type: String, default: '' },
    notes: { type: String, default: '' },

    screenshots: { type: [ScreenshotSchema], default: [] }
  },
  { timestamps: true }
);

// Indexes for fast querying
TradeSchema.index({ userId: 1, mode: 1, dateTime: -1 });

export default mongoose.model<ITrade>('Trade', TradeSchema);
