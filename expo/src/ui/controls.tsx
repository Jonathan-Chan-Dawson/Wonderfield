import { Platform, Text, Pressable, type TextProps } from 'react-native';
import { c } from './theme';
export function T({
  size = 16,
  color = c.ink,
  bold = false,
  style,
  ...rest
}: TextProps & { size?: number; color?: string; bold?: boolean }) {
  return (
    <Text
      {...rest}
      style={[
        {
          fontSize: size,
          fontFamily:
            size >= 21 && bold
              ? Platform.select({
                  android: 'serif',
                  ios: 'Georgia',
                  web: 'Georgia, serif',
                })
              : undefined,
          lineHeight: size * 1.38,
          color,
          fontWeight: bold ? '700' : '400',
        },
        style,
      ]}
    />
  );
}
export function Button({
  label,
  on,
  primary = false,
  disabled = false,
}: {
  label: string;
  on: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={on}
      style={({ pressed }) => ({
        opacity: disabled ? 0.45 : pressed ? 0.7 : 1,
        minHeight: 44,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 9,
        borderRadius: 14,
        backgroundColor: primary ? c.iris : c.raised,
      })}
    >
      <T size={15} bold color={primary ? c.bg : c.ink}>
        {label}
      </T>
    </Pressable>
  );
}
