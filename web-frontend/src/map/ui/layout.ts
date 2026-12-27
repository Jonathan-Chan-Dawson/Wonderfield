// Local comparisons never change the production layout.
const choice = import.meta.env.DEV && typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('layout') : null;
export const layout = choice === 'a' || choice === 'b' ? choice : undefined;
