import { View, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
export function Backdrop() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 820"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id="paper" x1="0%" y1="0%" x2="20%" y2="100%">
            <Stop offset="0%" stopColor="#E4EFD8" />
            <Stop offset="40%" stopColor="#F8F5EA" />
            <Stop offset="100%" stopColor="#F4EED8" />
          </LinearGradient>
        </Defs>
        <Rect width="400" height="820" fill="url(#paper)" />
        {Array.from({ length: 12 }, (_, i) => (
          <Path
            key={i}
            transform={`translate(${i * 10} ${-i * 8})`}
            d="M120 -45C229 19 169 136 308 118S374 228 457 244M-170 675C-32 579 30 652 9 714S20 826 179 863"
            fill="none"
            stroke="#759878"
            opacity=".15"
            strokeWidth="1.2"
          />
        ))}
      </Svg>
    </View>
  );
}
