import mongoose from 'mongoose';

export const AVATARS = [
  'cat',
  'fox',
  'bear',
  'panda',
  'rabbit',
  'frog',
  'owl',
  'penguin',
  'koala',
  'lion',
  'flower',
  'mountain',
];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    // One of AVATARS, or null for the first letter of the name.
    avatar: { type: String, enum: [...AVATARS, null], default: null },
    // In cents. What the person had before their first finance record.
    startingBalance: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const User = mongoose.model('User', userSchema);
