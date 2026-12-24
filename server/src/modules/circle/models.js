import mongoose from 'mongoose';

const { ObjectId } = mongoose;

const inviteSchema = new mongoose.Schema({
  userId: { type: ObjectId, required: true, index: true },
  // The link itself is shown once and never stored.
  tokenHash: { type: String, required: true, unique: true },
  // MongoDB removes the invite soon after this.
  expiresAt: { type: Date, required: true, expires: 0 },
});

/** Two people who can chat, and see what each has chosen to share with the other. */
const friendshipSchema = new mongoose.Schema(
  {
    people: { type: [ObjectId], required: true, index: true },
    // Both IDs in order, so the same two people cannot be connected twice.
    pair: { type: String, required: true, unique: true },
    // The last message each person has seen, by their ID.
    seen: { type: Map, of: ObjectId, default: {} },
  },
  { timestamps: true },
);

/** One thing its owner lets the other person see. It points at the record and copies nothing. */
const shareSchema = new mongoose.Schema({
  friendshipId: { type: ObjectId, required: true },
  userId: { type: ObjectId, required: true },
  kind: { type: String, required: true },
  itemId: { type: ObjectId, required: true },
});
shareSchema.index({ friendshipId: 1, userId: 1, kind: 1, itemId: 1 }, { unique: true });

const messageSchema = new mongoose.Schema(
  {
    friendshipId: { type: ObjectId, required: true },
    userId: { type: ObjectId, required: true },
    text: { type: String, default: '' },
    image: {
      type: new mongoose.Schema({ width: Number, height: Number }, { _id: false }),
      default: null,
    },
  },
  { timestamps: true },
);
messageSchema.index({ friendshipId: 1, _id: -1 });

/** The picture in a message, under the same ID. Kept apart so reading a chat stays quick. */
const pictureSchema = new mongoose.Schema({
  friendshipId: { type: ObjectId, required: true, index: true },
  data: { type: Buffer, required: true },
});

export const Invite = mongoose.model('Invite', inviteSchema);
export const Friendship = mongoose.model('Friendship', friendshipSchema);
export const Share = mongoose.model('Share', shareSchema);
export const Message = mongoose.model('Message', messageSchema);
export const Picture = mongoose.model('Picture', pictureSchema);
