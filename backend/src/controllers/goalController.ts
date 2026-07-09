import { Response } from 'express';
import Goal from '../models/Goal';
import Trade from '../models/Trade';
import { AuthenticatedRequest } from '../middleware/auth';

export const createGoal = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { targetTrades, mode } = req.body;

    if (!targetTrades || !mode) {
      return res.status(400).json({ error: 'Target trades and mode are required' });
    }

    // Set all other goals for this mode to inactive
    await Goal.updateMany(
      { userId: req.user.id, mode, active: true },
      { active: false }
    );

    const goal = new Goal({
      userId: req.user.id,
      targetTrades: Number(targetTrades),
      mode,
      active: true
    });

    await goal.save();

    res.status(201).json({ message: 'Goal created successfully', goal });
  } catch (error: any) {
    console.error('Create goal error:', error);
    res.status(500).json({ error: 'Internal server error while creating goal' });
  }
};

export const getActiveGoal = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { mode } = req.query;

    if (!mode) {
      return res.status(400).json({ error: 'Mode is required' });
    }

    let goal = await Goal.findOne({ userId: req.user.id, mode: mode as string, active: true });

    // If no active goal, let's create a default one with 50 trades
    if (!goal) {
      goal = new Goal({
        userId: req.user.id,
        targetTrades: 50,
        mode: mode as string,
        active: true
      });
      await goal.save();
    }

    // Count trades created since this goal was active
    // Alternatively, count all trades in this mode for simplicity,
    // or count trades created after the goal's createdAt date.
    // Counting trades created after the goal's createdAt date is more accurate for "progress towards a new goal"
    const completedTradesCount = await Trade.countDocuments({
      userId: req.user.id,
      mode: mode as string,
      dateTime: { $gte: goal.createdAt }
    });

    const remainingTrades = Math.max(0, goal.targetTrades - completedTradesCount);
    const completionPercentage = Math.min(
      100,
      Number(((completedTradesCount / goal.targetTrades) * 100).toFixed(1))
    );

    res.json({
      goal: {
        id: goal._id,
        targetTrades: goal.targetTrades,
        mode: goal.mode,
        active: goal.active,
        createdAt: goal.createdAt
      },
      progress: {
        completed: completedTradesCount,
        remaining: remainingTrades,
        percentage: completionPercentage
      }
    });
  } catch (error: any) {
    console.error('Get active goal error:', error);
    res.status(500).json({ error: 'Internal server error while fetching goal progress' });
  }
};
