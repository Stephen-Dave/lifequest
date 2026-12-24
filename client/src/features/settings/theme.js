import { useState } from 'react';

const KEY = 'lifequest-theme';

/** Colours the bar at the top of a phone. Both match `--canvas`. */
function colourPhoneBar(theme) {
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    const isDark = theme === 'system' ? meta.media.includes('dark') : theme === 'dark';
    meta.content = isDark ? '#0f1615' : '#f3f6f5';
  }
}

/** The chosen theme: 'system', 'light' or 'dark'. Applied before drawing by public/theme.js. */
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'system');

  function chooseTheme(next) {
    if (next === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = next;
    try {
      if (next === 'system') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
    } catch {
      // Storage can be blocked. The choice then lasts until the page is reloaded.
    }
    colourPhoneBar(next);
    setTheme(next);
  }

  return [theme, chooseTheme];
}
