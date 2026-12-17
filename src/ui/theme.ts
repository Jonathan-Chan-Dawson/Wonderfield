/** Shared palette and layout styles. Keep launch colors in app.json aligned. */
import { StyleSheet } from 'react-native';
export const c = {
  bg: '#0D1018',
  sky: '#83C9FF',
  accentPanel: '#201E36',
  accentBorder: '#554D85',
  panel: '#171C27',
  raised: '#202635',
  line: '#30374A',
  ink: '#F3F4F8',
  muted: '#ABB5CA',
  iris: '#AF9CFF',
  mint: '#6EE7C5',
  gold: '#F4BD69',
};
export const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  panel: {
    padding: 20,
    gap: 15,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.panel,
    borderRadius: 22,
  },
  input: {
    color: c.ink,
    fontSize: 18,
    padding: 12,
    backgroundColor: c.bg,
    borderRadius: 12,
    minHeight: 50,
  },
  center: { alignItems: 'center', justifyContent: 'center', gap: 12 },
});
