// Drawn here so each part can move. Lowest mood first.
const eyes = <path d="M9 13.5v1.6M19 13.5v1.6" strokeWidth="2.4" />;
const faces = [
  <>
    <path className="mood-brows" d="M7 10.6l3.6-1.4M21 10.6l-3.6-1.4" />
    {eyes}
    <path d="M9.5 21c1.2-1.9 2.8-2.7 4.5-2.7s3.3.8 4.5 2.7" />
    <path
      className="mood-tear"
      d="M20.6 17.2c1 1.4 1.3 2 1.3 2.6a1.3 1.3 0 0 1-2.6 0c0-.6.3-1.2 1.3-2.6z"
    />
  </>,
  <>
    {eyes}
    <path d="M10 20.4c1.2-1.2 2.5-1.7 4-1.7s2.8.5 4 1.7" />
  </>,
  <>
    {eyes}
    <path d="M10 19.4h8" />
  </>,
  <>
    {eyes}
    <path d="M9 17.8c1.2 2 2.9 3 5 3s3.8-1 5-3" />
  </>,
  <>
    <path d="M7.4 13.8c.5-1.2 1.2-1.7 2-1.7s1.5.5 2 1.7M16.6 13.8c.5-1.2 1.2-1.7 2-1.7s1.5.5 2 1.7" />
    <path className="mood-laugh" d="M8.2 17h11.6c-.4 3.6-2.6 5.6-5.8 5.6S8.6 20.6 8.2 17z" />
  </>,
];

/** A face for a mood from 1 to 5. It comes to life once when `isLively` turns on. */
export function MoodFace({ mood, isLively }) {
  return (
    <span aria-hidden className={`mood mood-${mood} ${isLively ? 'mood-lively' : ''}`}>
      <svg viewBox="0 0 28 28" className="size-9">
        <circle className="mood-skin" cx="14" cy="14" r="13" />
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          {faces[mood - 1]}
        </g>
      </svg>
      {mood === 5 && isLively && (
        <span className="mood-sparks">
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} style={{ '--turn': `${i * 45}deg` }} />
          ))}
        </span>
      )}
    </span>
  );
}
