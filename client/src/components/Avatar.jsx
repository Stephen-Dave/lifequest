// Drawn for LifeQuest. The IDs are saved on the server, so keep them when a drawing changes.

const Eyes = ({ y = 21, gap = 5, fill = 'var(--art-dark)' }) => (
  <g fill={fill}>
    <circle cx={20 - gap} cy={y} r="1.6" />
    <circle cx={20 + gap} cy={y} r="1.6" />
  </g>
);
const Smile = ({ y = 26 }) => (
  <path
    d={`M17 ${y}q1.5 2 3 0q1.5 2 3 0`}
    fill="none"
    stroke="var(--art-dark)"
    strokeWidth="1.3"
    strokeLinecap="round"
  />
);
const Nose = ({ y = 24, fill = 'var(--art-dark)' }) => (
  <ellipse cx="20" cy={y} rx="1.9" ry="1.4" fill={fill} />
);
/** The same shape on both sides of the face. */
const Pair = ({ children }) => (
  <>
    {children}
    <g transform="matrix(-1 0 0 1 40 0)">{children}</g>
  </>
);

const designs = {
  cat: {
    label: 'Cat',
    back: 'var(--art-lilac)',
    art: (
      <g fill="var(--art-orange)">
        <Pair>
          <path d="M9 20V8.5l8 5z" />
        </Pair>
        <circle cx="20" cy="22" r="11.5" />
        <Pair>
          <path
            d="M4.5 22.5l6 1M5 27l5.5-1"
            stroke="var(--art-dark)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </Pair>
        <Eyes />
        <Nose fill="var(--art-pink)" />
        <Smile />
      </g>
    ),
  },
  fox: {
    label: 'Fox',
    back: 'var(--art-mint)',
    art: (
      <>
        <g fill="var(--art-rust)">
          <Pair>
            <path d="M8 19L9 6l9 7z" />
          </Pair>
          <path d="M8 17q12-9 24 0q0 10-12 16Q8 27 8 17z" />
        </g>
        <Pair>
          <path d="M8 19q8 0 12 14Q9 28 8 19z" fill="var(--art-cream)" />
        </Pair>
        <Eyes y={20} />
        <Nose y={31} />
      </>
    ),
  },
  bear: {
    label: 'Bear',
    back: 'var(--art-yellow)',
    art: (
      <>
        <g fill="var(--art-brown)">
          <Pair>
            <circle cx="11" cy="12" r="4.5" />
          </Pair>
          <circle cx="20" cy="21.5" r="12" />
        </g>
        <ellipse cx="20" cy="26" rx="5.5" ry="4.5" fill="var(--art-cream)" />
        <Eyes y={19.5} />
        <Nose />
        <Smile y={26.5} />
      </>
    ),
  },
  panda: {
    label: 'Panda',
    back: 'var(--art-green)',
    art: (
      <>
        <Pair>
          <circle cx="11" cy="12" r="4.5" fill="var(--art-dark)" />
        </Pair>
        <circle cx="20" cy="21.5" r="12" fill="var(--art-white)" />
        <Pair>
          <ellipse
            cx="14.5"
            cy="21"
            rx="3.4"
            ry="4"
            fill="var(--art-dark)"
            transform="rotate(25 14.5 21)"
          />
        </Pair>
        <Eyes y={20.5} fill="var(--art-white)" />
        <Nose y={25.5} />
        <Smile y={28} />
      </>
    ),
  },
  rabbit: {
    label: 'Rabbit',
    back: 'var(--art-pink)',
    art: (
      <>
        <Pair>
          <ellipse cx="15" cy="10" rx="3.4" ry="8" fill="var(--art-white)" />
          <ellipse cx="15" cy="10.5" rx="1.5" ry="5.5" fill="var(--art-pink)" />
        </Pair>
        <circle cx="20" cy="24" r="10.5" fill="var(--art-white)" />
        <Eyes y={23} />
        <Nose y={26.5} fill="var(--art-pink)" />
        <Smile y={28.5} />
      </>
    ),
  },
  frog: {
    label: 'Frog',
    back: 'var(--art-yellow)',
    art: (
      <>
        <g fill="var(--art-green)">
          <Pair>
            <circle cx="12.5" cy="13" r="5" />
          </Pair>
          <ellipse cx="20" cy="23" rx="13" ry="10.5" />
        </g>
        <Pair>
          <circle cx="12.5" cy="13" r="3" fill="var(--art-white)" />
        </Pair>
        <Eyes y={13} gap={7.5} />
        <path
          d="M12.5 24q7.5 6 15 0"
          fill="none"
          stroke="var(--art-dark)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </>
    ),
  },
  owl: {
    label: 'Owl',
    back: 'var(--art-lilac)',
    art: (
      <>
        <path d="M8 9q12 5 24 0v14q0 11-12 11T8 23z" fill="var(--art-brown)" />
        <Pair>
          <circle cx="14.5" cy="19" r="5.5" fill="var(--art-cream)" />
        </Pair>
        <Eyes y={19} gap={5} />
        <path d="M18 22h4l-2 4z" fill="var(--art-orange)" />
      </>
    ),
  },
  penguin: {
    label: 'Penguin',
    back: 'var(--art-mint)',
    art: (
      <>
        <circle cx="20" cy="21" r="12.5" fill="var(--art-dark)" />
        <path
          d="M20 16.5q-3-4-7-1.5q-4 4-1 10q3 5.5 8 5.5t8-5.5q3-6-1-10q-4-2.5-7 1.5z"
          fill="var(--art-white)"
        />
        <Eyes y={20} />
        <path d="M17 23.5h6l-3 3.5z" fill="var(--art-orange)" />
      </>
    ),
  },
  koala: {
    label: 'Koala',
    back: 'var(--art-green)',
    art: (
      <>
        <Pair>
          <circle cx="9.5" cy="16" r="6" fill="var(--art-grey)" />
          <circle cx="9.5" cy="16" r="3.2" fill="var(--art-pink)" />
        </Pair>
        <circle cx="20" cy="22" r="11" fill="var(--art-grey)" />
        <Eyes y={20} gap={5.5} />
        <ellipse cx="20" cy="23.5" rx="2.6" ry="3.8" fill="var(--art-dark)" />
      </>
    ),
  },
  lion: {
    label: 'Lion',
    back: 'var(--art-mint)',
    art: (
      <>
        <g fill="var(--art-rust)">
          {Array.from({ length: 10 }, (_, i) => (
            <circle key={i} cx="20" cy="9.5" r="4.8" transform={`rotate(${i * 36} 20 21)`} />
          ))}
        </g>
        <circle cx="20" cy="21" r="10" fill="var(--art-yellow)" />
        <Eyes y={19.5} gap={4} />
        <Nose y={23} />
        <Smile y={25} />
      </>
    ),
  },
  flower: {
    label: 'Flower',
    back: 'var(--art-green)',
    art: (
      <>
        <g fill="var(--art-pink)">
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} cx="20" cy="11.5" r="5.5" transform={`rotate(${i * 60} 20 20)`} />
          ))}
        </g>
        <circle cx="20" cy="20" r="6.5" fill="var(--art-yellow)" />
        <Eyes y={19} gap={2.5} />
        <Smile y={21.5} />
      </>
    ),
  },
  mountain: {
    label: 'Mountain',
    back: 'var(--art-orange)',
    art: (
      <>
        <circle cx="26" cy="14" r="5" fill="var(--art-yellow)" />
        <path d="M0 34L14 15l9 12 5-5 12 12v8H0z" fill="var(--art-dark)" />
        <path d="M14 15l4.4 6-2.9 1.5-2-1.5-3.5 1z" fill="var(--art-white)" />
      </>
    ),
  },
};

export const avatars = Object.entries(designs).map(([id, { label }]) => ({ id, label }));

/** The picture someone chose, or the first letter of their name. `size` is a size class. */
export function Avatar({ name, avatar, size = 'size-11' }) {
  const design = designs[avatar];
  if (!design) {
    return (
      <span
        aria-hidden
        className={`grid shrink-0 place-items-center rounded-full bg-area-core/15 font-display text-lg font-semibold uppercase ${size}`}
      >
        {[...name][0]}
      </span>
    );
  }
  return (
    <svg
      aria-hidden
      viewBox="0 0 40 40"
      className={`shrink-0 rounded-full ${size}`}
      style={{ background: design.back }}
    >
      {design.art}
    </svg>
  );
}
