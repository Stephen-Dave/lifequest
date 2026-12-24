import { Angry, Frown, Laugh, Meh, Smile } from 'lucide-react';

/** What 1 to 5 mean for each rating, lowest first. */
export const scales = {
  mood: {
    label: 'How do you feel?',
    names: ['Rough', 'Low', 'Okay', 'Good', 'Great'],
    icons: [Angry, Frown, Meh, Smile, Laugh],
  },
  energy: { label: 'Energy', names: ['Drained', 'Low', 'Okay', 'Good', 'Full'] },
  sleepQuality: {
    label: 'How well did you sleep?',
    names: ['Badly', 'Poorly', 'Okay', 'Well', 'Deeply'],
  },
};
