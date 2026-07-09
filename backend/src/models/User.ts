import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash: string;
  riskTolerance: number; // default percentage, e.g., 1.0 for 1%
  defaultMode: 'backtesting' | 'live';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    riskTolerance: { type: Number, default: 1.0 },
    defaultMode: { type: String, enum: ['backtesting', 'live'], default: 'backtesting' },
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);
