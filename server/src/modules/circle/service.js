import { createHash, randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { HttpError } from '../../middleware/errors.js';
import { listPeople } from '../auth/service.js';
import { cleanJpeg } from './jpeg.js';
import { Friendship, Invite, Message, Picture, Share } from './models.js';
import { KINDS, listShareable } from './shareable.js';

const INVITE_LIFE = 7 * 24 * 60 * 60 * 1000;
const MOST_INVITES = 10;
const PAGE = 50;

const { trusted } = mongoose;
const isMe = (userId) => (id) => String(id) === String(userId);
const otherPerson = (friendship, userId) => friendship.people.find((id) => !isMe(userId)(id));

/** Every request about a friend goes through here, so only the two people involved get past it. */
async function findFriendship(userId, id) {
  const friendship = await Friendship.findOne({ _id: id, people: userId });
  if (!friendship) throw new HttpError(404, 'This person is no longer in your Circle.');
  return friendship;
}

/* Invites */

const hashToken = (token) => createHash('sha256').update(token).digest('hex');
const openInvites = (match) => ({ ...match, expiresAt: trusted({ $gt: new Date() }) });

/** Makes a link that works once, for a week. */
export async function createInvite(userId) {
  if ((await Invite.countDocuments(openInvites({ userId }))) >= MOST_INVITES) {
    throw new HttpError(400, 'You have ten unused links. Cancel them to make a new one.');
  }
  const token = randomBytes(24).toString('base64url');
  const expiresAt = new Date(Date.now() + INVITE_LIFE);
  await Invite.create({ userId, tokenHash: hashToken(token), expiresAt });
  return { token, expiresAt };
}

export const cancelInvites = (userId) => Invite.deleteMany({ userId });

const findInvite = (token) => Invite.findOne(openInvites({ tokenHash: hashToken(token) }));

/** For signing up: whether a link would still work. */
export const isInviteOpen = async (token) => Boolean(token && (await findInvite(token)));

const pairOf = (...ids) => ids.map(String).sort().join('-');

/** The invite, who sent it, and the friendship if there already is one. */
async function readInvite(userId, token) {
  const invite = await findInvite(token);
  if (!invite) {
    throw new HttpError(404, 'This link has been used, cancelled or is over a week old.');
  }
  if (isMe(userId)(invite.userId)) {
    throw new HttpError(400, 'This is your own link. Send it to someone you trust.');
  }
  return { invite, existing: await Friendship.findOne({ pair: pairOf(userId, invite.userId) }) };
}

export async function getInvite(userId, token) {
  const { invite, existing } = await readInvite(userId, token);
  const people = await listPeople([invite.userId]);
  return { ...people.get(String(invite.userId)), friendId: existing?.id ?? null };
}

/** Connects two people. Nothing is shared until one of them chooses to. */
export async function acceptInvite(userId, token) {
  const { invite, existing } = await readInvite(userId, token);
  if (existing) return { id: existing.id };
  // Only one request can remove the invite, so a link cannot be used twice.
  const { deletedCount } = await Invite.deleteOne({ _id: invite._id });
  if (deletedCount === 0) throw new HttpError(404, 'This link has already been used.');
  const pair = pairOf(userId, invite.userId);
  // Two links accepted at the same moment still make one friendship.
  const people = [invite.userId, new mongoose.Types.ObjectId(userId)];
  const friendship = await Friendship.findOneAndUpdate(
    { pair },
    { $setOnInsert: { people, pair } },
    { upsert: true, returnDocument: 'after' },
  );
  return { id: friendship.id };
}

/* Friends */

const countUnread = (friendship, userId) => {
  const seen = friendship.seen.get(String(userId));
  return Message.countDocuments({
    friendshipId: friendship._id,
    userId: otherPerson(friendship, userId),
    ...(seen && { _id: trusted({ $gt: seen }) }),
  });
};

/** Everyone in a person's Circle, by name, and how many invite links are waiting. */
export async function getCircle(userId) {
  const [friendships, inviteCount] = await Promise.all([
    Friendship.find({ people: userId }),
    Invite.countDocuments(openInvites({ userId })),
  ]);
  const people = await listPeople(friendships.map((each) => otherPerson(each, userId)));
  const friends = await Promise.all(
    friendships.map(async (friendship) => ({
      id: friendship.id,
      ...people.get(String(otherPerson(friendship, userId))),
      unread: await countUnread(friendship, userId),
    })),
  );
  return { friends: friends.sort((a, b) => a.name.localeCompare(b.name)), inviteCount };
}

/** Ends a friendship for both people, with everything shared or said in it. */
export async function removeFriend(userId, id) {
  const friendship = await findFriendship(userId, id);
  // First, since this is what closes access.
  await friendship.deleteOne();
  const friendshipId = friendship._id;
  await Promise.all([Share, Message, Picture].map((model) => model.deleteMany({ friendshipId })));
}

/* Sharing */

const shareKey = ({ kind, itemId }) => `${kind} ${itemId}`;

/** What `ownerId` shares in a friendship, read fresh from their records. */
async function readShared(friendship, ownerId, today) {
  const shares = await Share.find({ friendshipId: friendship._id, userId: ownerId });
  const allowed = new Set(shares.map(shareKey));
  const records = await listShareable(
    ownerId,
    today,
    KINDS.filter((kind) => shares.some((share) => share.kind === kind)),
  );
  return records.filter(({ kind, id }) => allowed.has(shareKey({ kind, itemId: id })));
}

/** What the friend lets this person see. */
export async function listSharedWithMe(userId, id, today) {
  const friendship = await findFriendship(userId, id);
  return readShared(friendship, otherPerson(friendship, userId), today);
}

/** Everything this person could share with the friend, and whether they do. */
export async function listMyChoices(userId, id, today) {
  const friendship = await findFriendship(userId, id);
  const [records, shares] = await Promise.all([
    listShareable(userId, today),
    Share.find({ friendshipId: friendship._id, userId }),
  ]);
  const allowed = new Set(shares.map(shareKey));
  return records.map((record) => ({
    ...record,
    isShared: allowed.has(shareKey({ kind: record.kind, itemId: record.id })),
  }));
}

/** Starts or stops sharing one thing. Repeating the call changes nothing. */
export async function setShared(userId, id, { kind, itemId }, isShared, today) {
  const { _id: friendshipId } = await findFriendship(userId, id);
  const share = { friendshipId, userId, kind, itemId };
  if (!isShared) {
    await Share.deleteOne(share);
    return;
  }
  const own = await listShareable(userId, today, [kind]);
  if (!own.some((record) => record.id === itemId)) {
    throw new HttpError(404, 'This no longer exists.');
  }
  await Share.updateOne(share, share, { upsert: true });
}

/* Chat */

const toPublicMessage = (message, userId) => ({
  id: message.id,
  isMine: isMe(userId)(message.userId),
  text: message.text,
  image: message.image && { width: message.image.width, height: message.image.height },
  sentAt: message.createdAt,
});

/** A page of messages, newest first, ending before the message given if there is one. */
export async function listMessages(userId, id, { before }) {
  const { _id: friendshipId } = await findFriendship(userId, id);
  const found = await Message.find({
    friendshipId,
    ...(before && { _id: trusted({ $lt: new mongoose.Types.ObjectId(before) }) }),
  })
    .sort({ _id: -1 })
    .limit(PAGE + 1);
  return {
    messages: found.slice(0, PAGE).map((message) => toPublicMessage(message, userId)),
    hasEarlier: found.length > PAGE,
  };
}

export async function sendMessage(userId, id, { text }) {
  const { _id: friendshipId } = await findFriendship(userId, id);
  return toPublicMessage(await Message.create({ friendshipId, userId, text }), userId);
}

/** Sends a picture, first removing any details hidden in the file. */
export async function sendPicture(userId, id, file) {
  const { _id: friendshipId } = await findFriendship(userId, id);
  const picture = cleanJpeg(file);
  if (!picture) throw new HttpError(400, 'This picture could not be read. Try another one.');
  const { data, width, height } = picture;
  const message = new Message({ friendshipId, userId, image: { width, height } });
  await Picture.create({ _id: message._id, friendshipId, data });
  return toPublicMessage(await message.save(), userId);
}

export async function getPicture(userId, id, messageId) {
  const { _id: friendshipId } = await findFriendship(userId, id);
  const picture = await Picture.findOne({ _id: messageId, friendshipId });
  if (!picture) throw new HttpError(404, 'This picture no longer exists.');
  return picture.data;
}

/** Remembers how far someone has read. It never moves backwards. */
export async function markSeen(userId, id, messageId) {
  const friendship = await findFriendship(userId, id);
  const message = await Message.exists({ _id: messageId, friendshipId: friendship._id });
  if (!message) throw new HttpError(404, 'This message no longer exists.');
  await Friendship.updateOne(
    { _id: friendship._id },
    { $max: { [`seen.${userId}`]: message._id } },
  );
}
