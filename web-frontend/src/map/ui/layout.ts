// Keep the original development links and fixture IDs. All maps now use the same controls.
const choice = import.meta.env.DEV && typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('layout') : null;
export const layout = choice === 'a' || choice === 'b' ? choice : undefined;
