import Svg, { Path } from 'react-native-svg';
import { c } from './theme';
const paths = {
  index: 'M3 10L12 3L21 10V21H15V14H9V21H3Z',
  library: 'M2 5L9 3L15 6L22 4V19L15 21L9 18L2 20Z M9 3V18 M15 6V21',
  create: 'M4 12H20M12 4V20',
  study: 'M3 4Q8 3 12 6Q16 3 21 4V19Q16 18 12 21Q8 18 3 19Z M12 6V21',
  settings:
    'M12 3A9 9 0 1 0 12.01 3M12 8A4 4 0 1 0 12.01 8M12 1V3M12 21V23M1 12H3M21 12H23',
  quiz: 'M8 8a4 4 0 1 1 6 3.5Q12 13 12 15M12 19v.5',
  flashcards: 'M3 8H18V20H3Z M6 4H22V16',
  overview: 'M3 4Q8 3 12 6Q16 3 21 4V19Q16 18 12 21Q8 18 3 19Z M12 6V21',
  minimax: 'M9 2H15V8H9Z M12 8V12M5 16V12H19V16 M2 16H8V22H2Z M16 16H22V22H16Z',
  list: 'M3 5H5M9 5H21M3 12H5M9 12H21M3 19H5M9 19H21',
  star: 'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
  back: 'M20 12H4M11 5L4 12L11 19',
  fit: 'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
  check: 'M4 12L10 18L20 6',
  code: 'M7 6L1 12L7 18M17 6L23 12L17 18M14 3L10 21',
  space: 'M12 4a8 8 0 1 0 .01 0M4 11C-9 28 33 4 20 8',
};
export function Icon({
  name,
  color = c.ink,
  size = 21,
}: {
  name: keyof typeof paths;
  color?: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={paths[name]}
        stroke={color}
        fill="none"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}
