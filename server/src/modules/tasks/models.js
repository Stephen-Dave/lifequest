import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.ObjectId, required: true },
    title: { type: String, required: true },
    notes: { type: String, default: '' },
    priority: { type: String, enum: ['low', 'normal', 'high'], default: 'normal' },
    dueDate: { type: String, default: null },
    repeat: { type: String, enum: ['none', 'daily', 'weekly', 'monthly'], default: 'none' },
    // The due date the repeats count from, so "the 31st" survives a short month.
    repeatFrom: { type: String, default: null },
    goalId: { type: mongoose.ObjectId, default: null },
    status: { type: String, enum: ['open', 'done'], default: 'open' },
    completedOn: { type: String, default: null },
    // The copy created when a repeating task is completed, so that can be undone.
    nextTaskId: { type: mongoose.ObjectId, default: null },
  },
  { timestamps: true },
);
taskSchema.index({ userId: 1, status: 1, dueDate: 1 });

export const Task = mongoose.model('Task', taskSchema);
