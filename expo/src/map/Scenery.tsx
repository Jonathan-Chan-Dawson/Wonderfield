import { memo } from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

// The distant scenery stays still while the camera moves the interactive trail.
export const Scenery = memo(function Scenery({ night }: { night: boolean }) {
  const pine = night ? '#172F46' : '#235F50';
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 400 680"
      preserveAspectRatio="none"
    >
      <Defs>
        <LinearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor={night ? '#192A4A' : '#98DCD8'} />
          <Stop offset="80%" stopColor={night ? '#806899' : '#FFF3CB'} />
        </LinearGradient>
        <LinearGradient id="valley" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor={night ? '#515C82' : '#DCEBB8'} />
          <Stop offset="100%" stopColor={night ? '#304263' : '#9ACB89'} />
        </LinearGradient>
      </Defs>
      <Rect width="400" height="680" fill="url(#sky)" />
      {night ? (
        <G>
          {Array.from({ length: 45 }, (_, i) => (
            <Circle
              key={i}
              cx={(i * 119) % 399}
              cy={(i * i * 31) % 246}
              r={i % 3 === 0 ? 1.7 : 0.85}
              fill="#FFF5DE"
            />
          ))}
          <Circle cx="324" cy="64" r="30" fill="#FFAE85" />
          <Path
            d="M299 51q36 20 54 9M300 78q35 9 47 3"
            stroke="#D17F72"
            strokeWidth="6"
            fill="none"
          />
          <Path
            d="M296 55C239 30 283 83 329 82S393 76 353 66"
            stroke="#FCE4AC"
            strokeWidth="5"
            fill="none"
          />
        </G>
      ) : (
        <G>
          <Circle cx="319" cy="68" r="55" fill="#FFF6BC" opacity=".32" />
          <Circle cx="319" cy="68" r="40" fill="#FFF6BC" opacity=".48" />
          <Circle cx="319" cy="68" r="30" fill="#FFCA62" />
          <Path
            d="M-12 72Q-3 57 14 60C20 31 59 38 61 56Q78 50 86 67L118 72ZM264 101Q269 88 298 91Q309 76 330 88Q353 50 386 79L411 76V101Z"
            fill="#FFFBEA"
            opacity=".9"
          />
          <Path
            d="M96 36q7 -2 12 5q3 -8 12 -9M124 25q5 -2 9 4q3 -6 9 -6"
            stroke="#276355"
            strokeWidth="2"
            fill="none"
          />
        </G>
      )}
      <Path
        d="M0 166L65 97L126 175L188 140L269 203L352 116L400 157V330H0Z"
        fill={night ? '#53537C' : '#84B7AB'}
      />
      <Path
        d="M65 97L49 165L126 175ZM352 116L343 177L399 164Z"
        fill={night ? '#393F67' : '#58978C'}
      />
      <Path
        d="M35 129L65 97L94 134L68 121L58 132L53 123ZM324 146L352 116L380 140L359 134L349 143L344 135Z"
        fill="#FFFBEA"
      />
      <Path
        d="M0 128L79 195L156 226L251 204L327 186L400 139V298H0Z"
        fill={night ? '#323F61' : '#508D73'}
      />
      <Path
        d="M0 171Q88 188 160 212T400 174V300H0Z"
        fill={night ? '#687397' : '#A2CA8B'}
      />
      <Path
        d="M0 225Q138 259 274 213Q345 191 400 223V680H0Z"
        fill="url(#valley)"
      />
      <Path
        d="M0 437Q94 386 158 408T400 382V406Q296 453 181 427T0 461ZM0 537Q70 485 158 499T400 461V484Q294 548 180 520T0 570Z"
        fill={night ? '#94ADD2' : '#F7FACF'}
        opacity=".24"
      />
      <Path
        d="M0 336C245 375 -50 468 86 514S48 598 202 692H94C-15 616 177 579 57 529S185 393 0 348Z"
        fill={night ? '#6092AF' : '#71C9C3'}
        stroke={night ? '#8DABD0' : '#E1F3CA'}
        strokeWidth="5"
      />
      <Path
        d="M51 395l15 3m-27 84l12 3m6 22l24 7m25 37l20 6m-24 61l31 8m-21 9l9 3"
        stroke="#FFF9DE"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity=".75"
      />
      {[
        [2, 208, 1],
        [16, 208, 0.66],
        [80, 218, 0.7],
        [93, 221, 0.5],
        [311, 206, 0.55],
        [374, 203, 0.87],
        [393, 199, 1.2],
        [18, 449, 0.88],
        [6, 461, 1.35],
        [292, 474, 0.64],
        [309, 470, 1.1],
        [323, 472, 0.7],
        [58, 583, 0.65],
        [37, 594, 1.16],
        [16, 598, 1.5],
        [389, 537, 1.4],
        [371, 539, 0.85],
        [350, 545, 0.69],
      ].map(([x, y, k]) => (
        <G key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <Path d="M-14 1Q0 -5 14 1Q0 6 -14 1" fill={pine} opacity=".25" />
          <Path d="M0 0V-16" stroke={pine} strokeWidth="4" />
          <Path
            d="M0 -52L-11 -29H-7L-15 -14Q0 -8 15 -14L7 -29H11Z"
            fill={pine}
          />
          <Path d="M0 -52V-11L15 -14L7 -29H11Z" fill="#102D39" opacity=".3" />
        </G>
      ))}
      <Path
        d="M0 606Q54 617 90 680H0ZM400 571Q338 574 286 680H400Z"
        fill={night ? '#283653' : '#679D68'}
      />
      <Path
        d="M0 635Q47 611 87 685H0ZM400 634Q355 612 316 685H400Z"
        fill={pine}
      />
      {[
        [23, 562],
        [65, 602],
        [296, 486],
        [335, 457],
        [84, 440],
        [65, 210],
        [330, 216],
        [359, 423],
        [18, 401],
      ].map(([x, y]) => (
        <Path
          key={x + '-' + y}
          transform={`translate(${x} ${y})`}
          d="M0 0l-4 -5m5 4l2 -7m0 8l4 -3"
          fill="none"
          stroke={night ? '#99A3C8' : '#5F9E68'}
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}
    </Svg>
  );
});
