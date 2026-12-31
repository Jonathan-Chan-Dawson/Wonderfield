// Keep the original development links and fixture IDs. Additional styles are preview-only.
const choice = import.meta.env.DEV && typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('layout') : null;
export const layout = choice === 'a' || choice === 'b' || choice === 'c' || choice === 'd' ? choice : undefined;
