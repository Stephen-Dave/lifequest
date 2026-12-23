// Runs before the page is drawn, so a dark-theme user never sees a white flash.
try {
  const saved = localStorage.getItem('lifequest-theme');
  if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
} catch {
  // Storage can be blocked. The device theme still applies.
}
