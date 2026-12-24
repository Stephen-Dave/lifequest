// A few for each mood, lowest first, so the words change from day to day.
const messages = [
  [
    'Rough days happen. Being gentle with yourself counts today.',
    'Thank you for checking in, even today. One small thing at a time.',
    'It is okay for today to be hard. Rest is allowed.',
    'You showed up here, and that matters. Someone you trust would be glad to hear from you.',
  ],
  [
    'A slow day is still a day. Go easy on yourself.',
    'Not every day has to shine. A walk or some water can be enough.',
    'Low tides turn. Do one kind thing for yourself.',
    'Thanks for being honest about today. Small steps are plenty.',
  ],
  [
    'Steady is good. Not every day needs fireworks.',
    'Okay is a perfectly fine place to be.',
    'An even day. What would make it a little nicer?',
    'Calm waters today. Enjoy the quiet.',
  ],
  [
    'Lovely! Hold on to what made today good.',
    'Good to hear! Keep that going.',
    'Nice one. You have earned this good day.',
    'That is a day worth smiling about!',
  ],
  [
    'Yes! Days like this are worth celebrating!',
    'Wonderful! Share a little of that sunshine.',
    'You are glowing today. Enjoy every bit of it!',
    'Brilliant! Write down what made it so good.',
  ],
];

/** A few kind words for the mood chosen on a day. */
export function MoodMessage({ mood, date }) {
  const choices = messages[mood - 1];
  return (
    <p role="status" className="min-h-5 text-sm text-muted">
      {choices && (
        <span key={mood} className="mood-message block">
          {choices[Number(date.slice(8)) % choices.length]}
        </span>
      )}
    </p>
  );
}
