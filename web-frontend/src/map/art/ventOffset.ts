import { key, project, type Cell } from '../generation/chart';

// growRift reserves a radius-two shelf and a straight final three steps.
// Keep the 100 × 80 vent clear of the approach and the lantern at the road endpoint.
// Look up the original inbound route so adding a later road cannot move the vent.
export function ventOffset(roads: readonly (readonly Cell[])[], rift: Cell) {
  const route = roads.find((road) => road.length >= 2 && key(road[road.length - 1]) === key(rift));
  const from = route && route[route.length - 2];
  // All six axial approaches have a non-zero horizontal component.
  // Keep the downhill edge above the lesson label and leave the Beacon
  // a full 50-unit width centred on the end of the road.
  const west = !from || project(from).x > project(rift).x;
  return { x: west ? -78 : 78, y: -32 };
}
