export const personalities = {
  coach: {name:'Coach', greeting:'Make a prediction, then check it.', joke:'Wild guesses are welcome.'},
  direct: {name:'Direct', greeting:'I’ll lead with the answer.', joke:'No drumroll required.'},
  rival: {name:'Evil rival', greeting:'Try to beat my challenge.', joke:'My evil plan is to make you study.'},
  clumsy: {name:'Clumsy', greeting:'Spot my mistakes. I’ll always explain the fix.', joke:'I checked my work twice. On purpose this time.'},
};
export type Guide = { style: keyof typeof personalities; humor: boolean };
const key = 'wonderfield.guide.v1';
export function readGuide(): Guide {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && typeof saved.style === 'string' && Object.prototype.hasOwnProperty.call(personalities,saved.style) && typeof saved.humor === 'boolean') {
      return { style:saved.style as Guide['style'], humor:saved.humor };
    }
  } catch { /* Use defaults if preferences are unavailable. */ }
  return {style:'coach',humor:false};
}
export function saveGuide(guide:Guide) {
  try { localStorage.setItem(key,JSON.stringify(guide)); return true; }
  catch { return false; }
}
