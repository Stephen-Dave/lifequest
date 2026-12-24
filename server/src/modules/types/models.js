import mongoose from 'mongoose';

export const TYPE_AREAS = ['learning', 'entertainment'];

// A type someone added themselves. Items of that type keep its ID where the built-in types keep
// a word such as 'book'.
const customTypeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.ObjectId, required: true },
    area: { type: String, enum: TYPE_AREAS, required: true },
    name: { type: String, required: true },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true },
);
customTypeSchema.index({ userId: 1, area: 1, name: 1 }, { unique: true });

export const CustomType = mongoose.model('CustomType', customTypeSchema);
