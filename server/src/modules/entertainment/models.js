import mongoose from 'mongoose';
import { notesField } from '../../lib/notes.js';

export const ITEM_TYPES = ['movie', 'series', 'album', 'game', 'event'];
export const ITEM_STATUSES = ['planned', 'active', 'done'];

const itemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.ObjectId, required: true, index: true },
    // One of ITEM_TYPES, or the ID of a type the person added.
    type: { type: String, required: true },
    title: { type: String, required: true },
    creator: { type: String, default: '' },
    status: { type: String, enum: ITEM_STATUSES, default: 'planned' },
    // Episodes of a series, or parts of something else. The total may be unknown.
    total: { type: Number, default: null },
    completed: { type: Number, default: 0 },
    // 1 to 5, or null.
    rating: { type: Number, default: null },
    favourite: { type: Boolean, default: false },
    // Only for finished items, and may be unknown.
    finishedOn: { type: String, default: null },
    notes: notesField,
  },
  { timestamps: true },
);

export const EntertainmentItem = mongoose.model('EntertainmentItem', itemSchema);
