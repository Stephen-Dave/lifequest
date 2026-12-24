import mongoose from 'mongoose';
import { notesField } from '../../lib/notes.js';

export const ITEM_TYPES = ['book', 'article', 'podcast', 'video', 'course', 'skill', 'music'];
export const MEASURES = ['pages', 'chapters', 'modules', 'classes', 'time', 'percent'];
export const ITEM_STATUSES = ['planned', 'active', 'done'];

const itemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.ObjectId, required: true, index: true },
    // One of ITEM_TYPES, or the ID of a type the person added.
    type: { type: String, required: true },
    title: { type: String, required: true },
    creator: { type: String, default: '' },
    status: { type: String, enum: ITEM_STATUSES, default: 'planned' },
    // A percentage entered by hand, or null. Not used once there is a total to work it out from.
    progress: { type: Number, default: null },
    // What the total counts, or null for the usual one for the type. Time is in minutes.
    measure: { type: String, enum: [...MEASURES, null], default: null },
    total: { type: Number, default: null },
    completed: { type: Number, default: 0 },
    notes: notesField,
  },
  { timestamps: true },
);

const sessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.ObjectId, required: true },
    itemId: { type: mongoose.ObjectId, required: true },
    date: { type: String, required: true },
    minutes: { type: Number, required: true },
    note: { type: String, default: '' },
  },
  { timestamps: true },
);
sessionSchema.index({ userId: 1, date: 1 });

export const LearningItem = mongoose.model('LearningItem', itemSchema);
export const LearningSession = mongoose.model('LearningSession', sessionSchema);
