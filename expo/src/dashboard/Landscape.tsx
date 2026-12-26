import Svg, { Path, Circle, G } from 'react-native-svg';
import { c } from '@/ui';
export function Landscape() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 360 208"
      preserveAspectRatio="xMaxYMax slice"
    >
      <Circle cx="305" cy="58" r="29" fill={c.amber} />
      <Path
        d="M42 208L166 140L216 157L284 87L312 116L360 76V208Z"
        fill="#45795C"
      />
      <Path d="M284 87L254 118L280 108L290 115L302 106Z" fill="#f8f5ea" />
      <Path d="M85 208Q254 84 360 157V208Z" fill="#8EBB65" />
      <Path d="M0 194Q102 174 185 191T360 128V208H0Z" fill={c.lime} />
      <Path
        d="M251 208Q340 177 303 166Q245 148 310 142Q264 150 311 161Q360 177 298 208Z"
        fill={c.bg}
      />
      <G stroke={c.ink} strokeWidth="2.5" strokeLinejoin="round">
        <Path d="M245 150V77" />
        <Path d="M245 77L282 87L245 100Z" fill={c.coral} />
      </G>
      {[
        [216, 165, 1],
        [230, 164, 0.65],
        [333, 151, 1.2],
        [349, 146, 0.8],
        [192, 199, 0.8],
      ].map(([x, y, k]) => (
        <Path
          key={x}
          transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}
          d="M0 0V-12H-12L-5 -23H-10L0 -42L10 -23H5L13 -12H2V0Z"
          fill="#0E2A21"
        />
      ))}
      <Path
        d="M205 45q6 -2 9 4q3 -7 10 -7M225 29q5 0 7 4q2 -6 8 -6"
        stroke={c.bg}
        strokeWidth="2"
        fill="none"
      />
    </Svg>
  );
}
