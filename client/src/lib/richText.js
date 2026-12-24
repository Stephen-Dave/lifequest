// Formatted text is a list of blocks, each a line with a `type`, an `align` and `runs` of text
// that are bold or not. The API checks this shape. HTML is never stored or read back.

const listTags = { bullet: 'ul', number: 'ol' };
const lineTags = new Set(['DIV', 'P', 'LI', 'UL', 'OL', 'BLOCKQUOTE', 'H1', 'H2', 'H3']);
const alignments = { center: 'center', right: 'right', end: 'right', justify: 'justify' };

/** Groups neighbouring list items, giving [{ type, blocks }] with one entry per paragraph. */
export function groupBlocks(blocks) {
  const groups = [];
  for (const block of blocks) {
    const last = groups.at(-1);
    if (block.type !== 'paragraph' && last?.type === block.type) last.blocks.push(block);
    else groups.push({ type: block.type, blocks: [block] });
  }
  return groups;
}

/** Fills an editable element with blocks. Text is only ever added as text. */
export function writeBlocks(element, blocks) {
  const makeLine = (tag, { align, runs }) => {
    const line = document.createElement(tag);
    if (align !== 'left') line.style.textAlign = align;
    for (const { text, bold } of runs) {
      const node = document.createTextNode(text);
      if (bold) line.appendChild(document.createElement('b')).appendChild(node);
      else line.appendChild(node);
    }
    // Without this, an empty line has no height.
    if (runs.length === 0) line.appendChild(document.createElement('br'));
    return line;
  };
  element.replaceChildren(
    ...groupBlocks(blocks).map(({ type, blocks: lines }) => {
      if (type === 'paragraph') return makeLine('div', lines[0]);
      const list = document.createElement(listTags[type]);
      list.append(...lines.map((line) => makeLine('li', line)));
      return list;
    }),
  );
}

const isBlank = ({ runs }) => runs.every(({ text }) => text.trim() === '');

/** Reads an edited element back into blocks, keeping only what the format allows. */
export function readBlocks(element) {
  const blocks = [];
  // The line being filled, or null when the next text starts a new one.
  let line = null;

  const startLine = ({ type, align }) => {
    line = { type, align, runs: [] };
    blocks.push(line);
  };

  function addText(text, style) {
    text.split('\n').forEach((part, index) => {
      if (index > 0) line = null;
      if (!part) return;
      if (!line) startLine(style);
      const last = line.runs.at(-1);
      if (last?.bold === style.bold) last.text += part;
      else line.runs.push({ text: part, bold: style.bold });
    });
  }

  function visit(node, style) {
    if (node.nodeType === Node.TEXT_NODE) {
      addText(node.data.replaceAll('\u00a0', ' '), style);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.tagName === 'BR') {
      // A break ends the line it follows, and is an empty line on its own.
      if (!line) startLine(style);
      line = null;
      return;
    }
    const next = { ...style };
    const { fontWeight, textAlign } = node.style;
    if (node.tagName === 'B' || node.tagName === 'STRONG') next.bold = true;
    if (fontWeight) next.bold = fontWeight === 'bold' || Number(fontWeight) >= 600;
    if (textAlign || node.align) next.align = alignments[textAlign || node.align] ?? 'left';
    if (node.tagName === 'LI') {
      next.type = node.parentElement.tagName === 'OL' ? 'number' : 'bullet';
    }
    const isLine = lineTags.has(node.tagName);
    if (isLine) line = null;
    node.childNodes.forEach((child) => visit(child, next));
    if (isLine) line = null;
  }

  element.childNodes.forEach((child) =>
    visit(child, { type: 'paragraph', align: 'left', bold: false }),
  );
  while (blocks.length > 0 && isBlank(blocks.at(-1))) blocks.pop();
  while (blocks.length > 0 && isBlank(blocks[0])) blocks.shift();
  return blocks;
}
