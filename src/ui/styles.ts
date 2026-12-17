import { StyleSheet } from 'react-native';
import { colors, space } from './theme';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: space.m,
    marginBottom: space.m,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  text: { color: colors.text, fontSize: 15, marginBottom: space.xs },
  muted: { color: colors.muted },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s, alignItems: 'center' },
  between: { justifyContent: 'space-between' },
  fill: { flex: 1 },
  gapBelow: { marginBottom: space.s },
  spacer: { height: space.l },
  drawingBox: {
    height: 180,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
});
