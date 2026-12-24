import mongoose from 'mongoose';
import { z } from 'zod';

// Formatted text is kept as plain data, never as HTML, so it can hold nothing that runs.
// It is a list of blocks (lines), each made of runs of text that are bold or not.

const LONGEST = 20_000;
const BLOCK_TYPES = ['paragraph', 'bullet', 'number'];
const ALIGNMENTS = ['left', 'center', 'right', 'justify'];

const block = z.strictObject({
  type: z.enum(BLOCK_TYPES),
  align: z.enum(ALIGNMENTS),
  runs: z.array(z.strictObject({ text: z.string(), bold: z.boolean() })).max(500),
});

const plainText = (blocks) => blocks.flatMap(({ runs }) => runs.map(({ text }) => text)).join('');

export const richText = z
  .array(block)
  .max(1000, 'This is too long. Try splitting it in two.')
  .refine((blocks) => plainText(blocks).trim() !== '', 'Write something first.')
  .refine(
    (blocks) => plainText(blocks).length <= LONGEST,
    'This is too long. Try splitting it in two.',
  );

/** The same shape for Mongoose. */
export const richTextField = [
  new mongoose.Schema(
    {
      type: { type: String, enum: BLOCK_TYPES },
      align: { type: String, enum: ALIGNMENTS },
      runs: [new mongoose.Schema({ text: String, bold: Boolean }, { _id: false })],
    },
    { _id: false },
  ),
];

export const toPublicRichText = (blocks) =>
  blocks.map(({ type, align, runs }) => ({
    type,
    align,
    runs: runs.map(({ text, bold }) => ({ text, bold })),
  }));

/** Turns plain text into blocks, one for each line. */
export const fromPlainText = (text) =>
  text.split('\n').map((line) => ({
    type: 'paragraph',
    align: 'left',
    runs: line ? [{ text: line, bold: false }] : [],
  }));
