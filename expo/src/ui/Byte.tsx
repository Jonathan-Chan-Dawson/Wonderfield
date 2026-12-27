import { View } from 'react-native';
import { c, s } from './theme';
/** In-app companion. Static launch artwork lives in assets/. */
export function Byte() {
  return (
    <View accessible accessibilityLabel="BYTE, your guide" style={s.center}>
      <View
        style={{
          backgroundColor: c.iris,
          width: 74,
          height: 54,
          borderRadius: 21,
          padding: 7,
          marginTop: 16,
        }}
      >
        <View
          style={{
            position: 'absolute',
            width: 3,
            height: 12,
            backgroundColor: c.iris,
            left: 35,
            top: -12,
          }}
        />
        <View
          style={{
            position: 'absolute',
            backgroundColor: c.coral,
            borderRadius: 6,
            width: 10,
            height: 10,
            top: -17,
            left: 32,
          }}
        />
        <View
          style={[
            s.row,
            {
              backgroundColor: c.lime,
              borderRadius: 15,
              flex: 1,
              justifyContent: 'center',
            },
          ]}
        >
          {[0, 1].map((i) => (
            <View
              key={i}
              style={{
                width: 7,
                height: 15,
                borderRadius: 5,
                backgroundColor: c.ink,
              }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

