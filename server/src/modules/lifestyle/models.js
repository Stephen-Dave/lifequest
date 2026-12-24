import mongoose from 'mongoose';
import { richTextField } from '../../lib/richText.js';

export const ACTIVITY_KINDS = ['exercise', 'recreation'];

const userId = { type: mongoose.ObjectId, required: true };
const date = { type: String, required: true };
const optionalNumber = { type: Number, default: null };

// One check-in per day. Anything left out is null. Mood, energy and sleep quality run 1 to 5.
const dailyLogSchema = new mongoose.Schema(
  {
    userId,
    date,
    mood: optionalNumber,
    energy: optionalNumber,
    // HH:MM on a 24-hour clock. Going to bed may be on the evening before `date`.
    bedTime: { type: String, default: null },
    wakeTime: { type: String, default: null },
    // Only on check-ins from before times were recorded.
    sleepMinutes: optionalNumber,
    sleepQuality: optionalNumber,
    screenMinutes: optionalNumber,
  },
  { timestamps: true },
);
dailyLogSchema.index({ userId: 1, date: 1 }, { unique: true });

const activitySchema = new mongoose.Schema(
  {
    userId,
    date,
    kind: { type: String, enum: ACTIVITY_KINDS, required: true },
    name: { type: String, required: true },
    minutes: { type: Number, required: true },
  },
  { timestamps: true },
);
activitySchema.index({ userId: 1, date: 1 });

const journalEntrySchema = new mongoose.Schema(
  { userId, date, title: { type: String, default: '' }, body: richTextField },
  { timestamps: true },
);
journalEntrySchema.index({ userId: 1, date: 1 });

export const DailyLog = mongoose.model('DailyLog', dailyLogSchema);
export const Activity = mongoose.model('Activity', activitySchema);
export const JournalEntry = mongoose.model('JournalEntry', journalEntrySchema);
