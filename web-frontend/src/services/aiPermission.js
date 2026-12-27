// The transport also runs directly in Node without Vite or React.
export const preferenceKey = 'wonderfield.preferences.v1';
let temporary;

export function liveAIEnabled() {
  if (temporary !== undefined) return temporary;
  try {
    return JSON.parse(localStorage.getItem(preferenceKey) || '{}')?.liveAI !== false;
  } catch {
    return true;
  }
}

export function temporaryPermission(enabled) {
  temporary = enabled;
}
