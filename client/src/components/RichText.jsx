import { groupBlocks } from '../lib/richText.js';

const alignClasses = { center: 'text-center', right: 'text-right', justify: 'text-justify' };

function Runs({ runs }) {
  return runs.map(({ text, bold }, index) =>
    bold ? <strong key={index}>{text}</strong> : <span key={index}>{text}</span>,
  );
}

/** Shows formatted text. */
export function RichText({ blocks }) {
  return (
    <div className="rich-text">
      {groupBlocks(blocks).map(({ type, blocks: lines }, index) => {
        if (type === 'paragraph') {
          const { align, runs } = lines[0];
          return (
            <p key={index} className={alignClasses[align]}>
              {runs.length ? <Runs runs={runs} /> : <br />}
            </p>
          );
        }
        const List = type === 'bullet' ? 'ul' : 'ol';
        return (
          <List key={index}>
            {lines.map(({ align, runs }, line) => (
              <li key={line} className={alignClasses[align]}>
                <Runs runs={runs} />
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
