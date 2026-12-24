/** 95 becomes "1 h 35 min". */
export function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/** 95 becomes "1:35", for narrow spaces. */
export const formatShort = (minutes) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

/** Minutes from one HH:MM to the next, across midnight if need be. */
export function minutesBetween(from, to) {
  const [start, end] = [from, to].map((time) =>
    time.split(':').reduce((h, m) => h * 60 + Number(m), 0),
  );
  return (end - start + 1440) % 1440;
}
