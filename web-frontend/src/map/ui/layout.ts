// Keep the original development links and fixture IDs. All links now use the selected dock.
const choice = import.meta.env.DEV && typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('layout') : null;
export const layout = choice === 'a' || choice === 'b' || choice === 'c' || choice === 'd' ? choice : undefined;
