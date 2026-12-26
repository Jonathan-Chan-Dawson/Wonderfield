/** Graph adapter. Keep all positions in world units and project once for each layer. */
import { useLayoutEffect, useRef, useState } from 'react';
import {
  View,
  Pressable,
  PanResponder,
  ScrollView,
  StyleSheet,
} from 'react-native';
import type { World } from '@/worlds/model';
import { registry } from '@/modules/registry';
import { Scenery } from './Scenery';
import Svg, { G, Path } from 'react-native-svg';

import { router } from 'expo-router';
import { Icon } from '@/ui/Icon';
import { Byte, Button, T, c, s } from '@/ui';
// PanResponder holds cumulative deltas internally. Keep one responder per mounted
// surface while forwarding events to the latest world and camera callbacks.
function DragSurface({
  events,
  ...props
}: React.ComponentProps<typeof View> & {
  events: Parameters<typeof PanResponder.create>[0];
}) {
  const [surface] = useState(() => {
    let active = events;
    const pan = PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.hypot(g.dx, g.dy) > 4,
      onPanResponderGrant: (e, g) => active.onPanResponderGrant?.(e, g),
      onPanResponderMove: (e, g) => active.onPanResponderMove?.(e, g),
      onPanResponderRelease: (e, g) => active.onPanResponderRelease?.(e, g),
      onPanResponderTerminate: (e, g) => active.onPanResponderTerminate?.(e, g),
    });
    return {
      pan,
      update(next: typeof events) {
        active = next;
      },
    };
  });
  useLayoutEffect(() => surface.update(events), [events, surface]);
  return <View {...props} {...surface.pan.panHandlers} />;
}
type Point = { x: number; y: number };
type Camera = Point & { zoom: number };
function bounds(points: Point[]) {
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const l = Math.min(...xs) - 102,
    r = Math.max(...xs) + 102,
    t = Math.min(...ys) - 52,
    b = Math.max(...ys) + 52;
  return { x: (l + r) / 2, y: (t + b) / 2, width: r - l, height: b - t };
}
export default function Canvas({
  w,
  save,
  open,
}: {
  w: World;
  save: (w: World) => void;
  open: (id: string) => void;
}) {
  const [size, resize] = useState({ width: 350, height: 400 });
  const [list, toggle] = useState(false);
  const [selected, select] = useState(
    (w.data.modules.find((m) => !w.progress[m.key].done) ?? w.data.modules[0])
      .key,
  );
  const [camera, move] = useState<Camera | undefined>(w.camera);
  const [positions, place] = useState(w.positions);
  const points = { ...w.positions, ...positions } as Record<string, Point>;
  const area = bounds(Object.values(points));
  const fit = {
    x: area.x,
    y: area.y,
    zoom: Math.max(
      0.1,
      Math.min(
        1.25,
        (size.width - 24) / area.width,
        (size.height - 124) / area.height,
      ),
    ),
  };
  const view = camera ?? fit,
    z = view.zoom;
  const project = ({ x, y }: Point) => ({
    x: size.width / 2 + (x - view.x) * z,
    y: (size.height - 40) / 2 + (y - view.y) * z,
  });
  // Freeze the initial transform during a drag. Gesture deltas are cumulative screen pixels.
  const drag = useRef<{ view: Camera; point: Point; key?: string } | null>(
    null,
  );
  function handlers(key?: string): Parameters<typeof PanResponder.create>[0] {
    function update(dx: number, dy: number, commit: boolean) {
      const start = drag.current;
      if (!start) return;
      const { point, view: v, key: k } = start;
      if (k) {
        const next = {
          ...points,
          [k]: { x: point.x + dx / v.zoom, y: point.y + dy / v.zoom },
        };
        place(next);
        move(v);
        if (commit) save({ ...w, positions: next, camera: v });
      } else {
        const next = { ...v, x: v.x - dx / v.zoom, y: v.y - dy / v.zoom };
        move(next);
        if (commit) save({ ...w, camera: next });
      }
    }
    return {
      onPanResponderGrant: () => {
        drag.current = { view, point: key ? points[key] : view, key };
        if (key) select(key);
      },
      onPanResponderMove: (_, g) => update(g.dx, g.dy, false),
      onPanResponderRelease: (_, g) => update(g.dx, g.dy, true),
      onPanResponderTerminate: (_, g) => update(g.dx, g.dy, true),
    };
  }
  function change(v: Camera) {
    move(v);
    save({ ...w, camera: v });
  }
  const finished = w.data.modules.filter((m) => w.progress[m.key].done).length;

  const current = w.data.modules.find((m) => m.key === selected)!;
  const colors = {
    overview: c.lime,
    flashcards: c.amber,
    minimax: '#97D8D1',
    quiz: c.coral,
  };
  const count = w.data.modules.length;
  const next = w.data.modules.find((m) => !w.progress[m.key].done);
  const night = /space|astronom|cosmos|planet|universe/i.test(w.prompt);
  function focusNext() {
    if (!next) return;
    select(next.key);
    change({ ...points[next.key], zoom: Math.max(1, Math.min(1.25, z)) });
  }
  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 16, gap: 12 }}>
        <View style={[s.row, { flexWrap: 'nowrap' }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace('/library')
            }
            style={control}
          >
            <Icon name="back" />
          </Pressable>
          <View style={{ flex: 1 }}>
            <T bold size={22} numberOfLines={2}>
              {w.data.title}
            </T>
            <T size={13} color={c.muted}>
              {finished} of {count} complete ·{' '}
              {Math.round((finished / count) * 100)}%
            </T>
          </View>
          <Pressable
            style={control}
            accessibilityRole="button"
            accessibilityLabel={list ? 'Show map' : 'Show list'}
            onPress={() => toggle(!list)}
          >
            <Icon name={list ? 'library' : 'list'} />
          </Pressable>
        </View>
        <View style={{ height: 6, backgroundColor: c.line, borderRadius: 6 }}>
          <View
            style={{
              height: 6,
              borderRadius: 6,
              backgroundColor: c.mint,
              width: `${(100 * finished) / count}%`,
            }}
          />
        </View>
      </View>
      {list ? (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
          <T color={c.muted}>{w.data.objective}</T>
          {w.data.modules.map((m, i) => (
            <Pressable
              key={m.key}
              accessibilityRole="button"
              onPress={() => {
                select(m.key);
                open(m.key);
              }}
              style={[s.panel, s.row, { padding: 14 }]}
            >
              <View
                style={{
                  padding: 12,
                  borderRadius: 14,
                  backgroundColor: colors[m.type],
                }}
              >
                <Icon name={m.type} />
              </View>
              <View style={{ flex: 1 }}>
                <T color={c.muted} size={12}>
                  {i + 1} · {registry[m.type].name}
                </T>
                <T bold>{m.title}</T>
              </View>
              <T>{w.progress[m.key].done ? '✓' : '→'}</T>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <>
          <View
            onLayout={(e) => resize(e.nativeEvent.layout)}
            style={{
              flex: 1,
              overflow: 'hidden',
              backgroundColor: '#EFEDDC',
              borderBlockColor: c.line,
              borderTopWidth: 1,
              borderBottomWidth: 1,
            }}
          >
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <Scenery night={night} />
            </View>
            <DragSurface events={handlers()} style={StyleSheet.absoluteFill} />
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              <Svg width={size.width} height={size.height}>
                {w.data.connections.map(({ source, target }, i) => {
                  const a = project(points[source]),
                    b = project(points[target]),
                    y = (a.y + b.y) / 2;
                  // Long branches wrap outside the central row instead of crossing its node.
                  const side = a.x > b.x ? 1 : -1;
                  const x =
                    Math.abs(a.y - b.y) > 240 * z ? a.x + side * 64 * z : null;
                  const d =
                    x === null
                      ? `M${a.x} ${a.y} C${a.x} ${y} ${b.x} ${y} ${b.x} ${b.y}`
                      : `M${a.x} ${a.y} Q${x} ${a.y} ${x} ${y} Q${x} ${b.y} ${b.x} ${b.y}`;
                  const done = w.progress[source].done;
                  const active = done || source === selected;
                  return (
                    <G key={i} fill="none" strokeLinecap="round">
                      <Path
                        d={d}
                        stroke={night ? '#172D48' : '#527957'}
                        strokeWidth={active ? 13 : 10}
                        opacity={0.42}
                      />
                      <Path
                        d={d}
                        stroke={done ? c.ink : active ? '#FFCA62' : '#FFFAE6'}
                        strokeWidth={active ? 10 : 7}
                      />
                      <Path
                        d={d}
                        stroke={done ? c.lime : active ? '#855412' : '#8D8A68'}
                        strokeWidth={2.3}
                        strokeDasharray="3 7"
                      />
                    </G>
                  );
                })}
              </Svg>
            </View>
            {next && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Find next unfinished lesson"
                onPress={focusNext}
                style={[
                  s.row,
                  {
                    position: 'absolute',
                    left: 12,
                    bottom: 10,
                    zIndex: 3,
                    height: 50,
                    paddingHorizontal: 12,
                    borderRadius: 18,
                    backgroundColor: c.ink,
                    gap: 6,
                    boxShadow: '0 3px 10px #16372F35',
                  },
                ]}
              >
                <View
                  style={{
                    width: 38,
                    height: 40,
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: [{ scale: 0.46 }],
                  }}
                >
                  <Byte />
                </View>
                <T bold color={c.lime} size={13}>
                  Find next
                </T>
              </Pressable>
            )}
            {w.data.modules.map((m, i) => {
              const pos = project(points[m.key]),
                active = selected === m.key,
                done = w.progress[m.key].done;
              return (
                <DragSurface
                  key={m.key}
                  events={handlers(m.key)}
                  style={{
                    position: 'absolute',
                    left: pos.x - 93 * z,
                    top: pos.y - 54 * z,
                    width: 186 * z,
                    height: 108 * z,
                    zIndex: active ? 2 : 1,
                  }}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={'Select ' + m.title}
                    onPress={() => select(m.key)}
                    style={{
                      flex: 1,
                      paddingHorizontal: 12 * z,
                      justifyContent: 'center',
                      gap: 6 * z,
                      borderRadius: 20 * z,
                      backgroundColor: active
                        ? c.ink
                        : done
                          ? c.accentPanel
                          : c.panel,
                      borderWidth: 1.5,
                      borderColor: active ? c.lime : done ? c.mint : '#FFFFFA',
                      borderTopWidth: active ? 2 : 1.5,
                      boxShadow: active
                        ? '0 4px 0 #0E2A21, 0 9px 14px #173D3240'
                        : '0 4px 0 #B3BEA4, 0 8px 12px #173D3230',
                    }}
                  >
                    {active && z > 0.55 && (
                      <View
                        pointerEvents="none"
                        style={{
                          position: 'absolute',
                          top: -22 * z,
                          alignSelf: 'center',
                          backgroundColor: c.lime,
                          paddingVertical: 3 * z,
                          paddingHorizontal: 11 * z,
                          borderRadius: 20 * z,
                          borderWidth: 1,
                          borderColor: c.ink,
                        }}
                      >
                        <T bold size={11 * z} style={{ letterSpacing: 1 }}>
                          {done
                            ? 'COMPLETE'
                            : next?.key === m.key
                              ? 'UP NEXT'
                              : 'SELECTED'}
                        </T>
                      </View>
                    )}
                    <View style={[s.row, { gap: 7 * z, flexWrap: 'nowrap' }]}>
                      <View
                        style={{
                          backgroundColor: done ? c.lime : colors[m.type],
                          borderRadius: 10 * z,
                          padding: 6 * z,
                        }}
                      >
                        <Icon name={done ? 'check' : m.type} size={19 * z} />
                      </View>
                      <T bold size={13 * z} color={active ? c.lime : c.muted}>
                        {registry[m.type].name}
                      </T>
                      <T
                        bold
                        size={12 * z}
                        color={active ? c.bg : c.muted}
                        style={{ marginLeft: 'auto' }}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </T>
                    </View>
                    <T
                      bold
                      size={17 * z}
                      numberOfLines={2}
                      style={{ lineHeight: 20 * z, fontFamily: undefined }}
                      color={active ? c.panel : c.ink}
                    >
                      {m.title}
                    </T>
                  </Pressable>
                </DragSurface>
              );
            })}
            <View
              style={{
                position: 'absolute',
                bottom: 10,
                right: 12,
                flexDirection: 'row',
                padding: 3,
                backgroundColor: c.panel,
                borderRadius: 18,
                boxShadow: '0 3px 10px #16372F35',
                gap: 6,
                zIndex: 3,
              }}
            >
              {[-1, 1, 0].map((n) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    n === 0 ? 'Fit map' : n > 0 ? 'Zoom in' : 'Zoom out'
                  }
                  key={n}
                  style={{ ...control, borderWidth: 0 }}
                  onPress={() =>
                    change(
                      n === 0
                        ? fit
                        : {
                            ...view,
                            zoom: Math.max(0.1, Math.min(3, z * 1.3 ** n)),
                          },
                    )
                  }
                >
                  {n ? (
                    <T bold size={19}>
                      {n > 0 ? '+' : '−'}
                    </T>
                  ) : (
                    <Icon name="fit" size={18} />
                  )}
                </Pressable>
              ))}
            </View>
          </View>
          <View style={[s.row, { padding: 17, flexWrap: 'nowrap' }]}>
            <View style={{ flex: 1, gap: 3 }}>
              <T size={17} bold>
                {current.title}
              </T>
              <T color={c.muted} size={13}>
                {registry[current.type].description}
              </T>
            </View>
            <Button
              primary
              label={w.progress[selected].done ? 'Review →' : 'Open  →'}
              on={() => open(selected)}
            />
          </View>
        </>
      )}
    </View>
  );
}
const control = {
  ...s.center,
  width: 44,
  height: 44,
  borderRadius: 15,
  borderWidth: 1,
  borderColor: c.line,
  backgroundColor: c.panel,
};
