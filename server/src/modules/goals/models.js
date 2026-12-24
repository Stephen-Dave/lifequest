import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.ObjectId, required: true, index: true },
    title: { type: String, required: true },
    area: { type: String, enum: ['personal', 'learning', 'finance', 'lifestyle'] },
    target: { type: Number, default: null },
    current: { type: Number, default: 0 },
    unit: { type: String, default: '' },
    dueDate: { type: String, default: null },
    milestones: [{ _id: false, title: String, done: Boolean }],
    status: { type: String, enum: ['active', 'done'], default: 'active' },
  },
  { timestamps: true },
);

export const Goal = mongoose.model('Goal', goalSchema);
