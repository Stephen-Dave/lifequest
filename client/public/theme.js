// Runs before the page is drawn, so a dark-theme user never sees a white flash.
try {
  const saved = localStorage.getItem('lifequest-theme');
  if (saved === 'light' || saved === 'dark') {
    document.documentElement.dataset.theme = saved;
    // The bar at the top of a phone follows the same choice.
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.content = saved === 'dark' ? '#0f1615' : '#f3f6f5';
    }
  }
} catch {
  // Storage can be blocked. The device theme still applies.
}
