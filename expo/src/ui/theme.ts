/** Shared palette and layout styles. Keep launch colors in app.json aligned. */
import { StyleSheet } from 'react-native';
export const c = {
  lime: '#C7F36B',
  coral: '#FF795D',
  amber: '#F2C66D',
  bg: '#F8F5EA',
  sky: '#245C81',
  accentPanel: '#E9F6C8',
  accentBorder: '#B9CF95',
  panel: '#FFFDF6',
  raised: '#EBEAD9',
  line: '#DEDBC7',
  ink: '#173D32',
  muted: '#587064',
  iris: '#173D32',
  mint: '#336C40',
  gold: '#A34123',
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
