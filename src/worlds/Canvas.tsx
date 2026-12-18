/** Graph adapter. Keep all positions in world units and project once for each layer. */
import { useLayoutEffect, useRef, useState } from 'react';
import { View, Pressable, PanResponder, StyleSheet } from 'react-native';
import type { World } from './model';
import { registry } from '@/modules/registry';
import { Button, T, c, s } from '@/ui';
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
function Line({ a, b }: { a: Point; b: Point }) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    length = Math.hypot(dx, dy);
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        height: 2,
        backgroundColor: '#515679',
        width: length,
        left: (a.x + b.x - length) / 2,
        top: (a.y + b.y) / 2,
        transform: [{ rotate: Math.atan2(dy, dx) + 'rad' }],
      }}
    />
  );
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
  const [selected, select] = useState(w.data.modules[0].key);
  const [camera, move] = useState<Camera | undefined>(w.camera);
  const [positions, place] = useState(w.positions);
  const points = { ...w.positions, ...positions } as Record<string, Point>;
  const area = bounds([{ x: 0, y: 0 }, ...Object.values(points)]);
  const fit = {
    x: area.x,
    y: area.y,
    zoom: Math.max(
      0.1,
      Math.min(1.25, size.width / area.width, (size.height - 30) / area.height),
    ),
  };
  const view = camera ?? fit,
    z = view.zoom;
  const project = ({ x, y }: Point) => ({
    x: size.width / 2 + (x - view.x) * z,
    y: size.height / 2 + (y - view.y) * z,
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
  const dots = Math.min(94 / area.width, 58 / area.height);
  const current = w.data.modules.find((m) => m.key === selected)!;
  return (
    <View style={{ flex: 1, gap: 8, padding: 12 }}>
      <View style={s.row}>
        <Button
          label="−"
          on={() => change({ ...view, zoom: Math.max(0.1, z / 1.3) })}
        />
        <T>{Math.round(z * 100)}%</T>
        <Button
          label="+"
          on={() => change({ ...view, zoom: Math.min(3, z * 1.3) })}
        />
        <Button label="Fit" on={() => change(fit)} />
        <T color={c.mint} size={13} style={{ marginLeft: 'auto' }}>
          {finished}/{w.data.modules.length} done
        </T>
      </View>
      <View
        onLayout={(e) => resize(e.nativeEvent.layout)}
        style={{
          flex: 1,
          overflow: 'hidden',
          backgroundColor: '#111622',
          borderRadius: 20,
          borderColor: c.line,
          borderWidth: 1,
        }}
      >
        <DragSurface events={handlers()} style={StyleSheet.absoluteFill} />
        <Line
          a={project({ x: 0, y: 0 })}
          b={project(points[w.data.modules[0].key])}
        />
        {w.data.connections.map((e, i) => (
          <Line
            key={i}
            a={project(points[e.source])}
            b={project(points[e.target])}
          />
        ))}
        <View
          pointerEvents="none"
          style={[
            s.center,
            {
              position: 'absolute',
              left: project({ x: 0, y: 0 }).x - 84 * z,
              top: project({ x: 0, y: 0 }).y - 38 * z,
              width: 168 * z,
              height: 76 * z,
              borderRadius: 38 * z,
              backgroundColor: c.iris,
            },
          ]}
        >
          <T
            bold
            size={15 * z}
            numberOfLines={2}
            style={{ textAlign: 'center' }}
            color={c.bg}
          >
            {w.data.title}
          </T>
        </View>
        {w.data.modules.map((m) => {
          const { name, icon, color } = registry[m.type],
            pos = project(points[m.key]);
          return (
            <DragSurface
              key={m.key}
              events={handlers(m.key)}
              style={{
                position: 'absolute',
                left: pos.x - 94 * z,
                top: pos.y - 44 * z,
                width: 188 * z,
                height: 88 * z,
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={'Select ' + m.title}
                onPress={() => select(m.key)}
                style={{
                  flex: 1,
                  padding: 10 * z,
                  justifyContent: 'center',
                  borderRadius: 16 * z,
                  backgroundColor: selected === m.key ? c.raised : c.panel,
                  borderColor: selected === m.key ? color : c.line,
                  borderWidth: 2,
                }}
              >
                <T size={13 * z} bold color={color}>
                  {icon} {name} {w.progress[m.key].done ? ' ✓' : ''}
                </T>
                <T size={16 * z} bold numberOfLines={2}>
                  {m.title}
                </T>
              </Pressable>
            </DragSurface>
          );
        })}
        <View
          pointerEvents="none"
          accessibilityLabel="Minimap"
          style={{
            position: 'absolute',
            bottom: 6,
            right: 6,
            display: size.width < 540 ? 'none' : 'flex',
            width: 100,
            height: 64,
            overflow: 'hidden',
            backgroundColor: '#090C16CC',
            borderRadius: 10,
          }}
        >
          <View
            style={{
              position: 'absolute',
              left: 50 + (view.x - area.x - size.width / 2 / z) * dots,
              top: 32 + (view.y - area.y - size.height / 2 / z) * dots,
              width: (size.width * dots) / z,
              height: (size.height * dots) / z,
              borderWidth: 1,
              borderColor: c.muted,
            }}
          />
          {w.data.modules.map((m) => (
            <View
              key={m.key}
              style={{
                position: 'absolute',
                width: 12,
                height: 6,
                borderRadius: 2,
                backgroundColor: registry[m.type].color,
                left: 44 + (points[m.key].x - area.x) * dots,
                top: 29 + (points[m.key].y - area.y) * dots,
              }}
            />
          ))}
        </View>
      </View>
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <T bold>{current.title}</T>
          <T color={c.muted} size={13}>
            {registry[current.type].description}
          </T>
        </View>
        <Button primary label="Open  →" on={() => open(selected)} />
      </View>
    </View>
  );
}
