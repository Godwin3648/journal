import mongoose, { Schema, Document } from 'mongoose';

export interface IGoal extends Document {
  userId: mongoose.Types.ObjectId;
  targetTrades: number; // e.g. 50, 100, 500, 1000 or custom
  mode: 'backtesting' | 'live';
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GoalSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetTrades: { type: Number, required: true, default: 50 },
    mode: { type: String, enum: ['backtesting', 'live'], required: true },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

// Ensure a user only has one active goal per mode at a time
GoalSchema.index({ userId: 1, mode: 1, active: 1 });

export default mongoose.model<IGoal>('Goal', GoalSchema);
