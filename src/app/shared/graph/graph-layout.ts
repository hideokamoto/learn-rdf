import { EdgeTone, Graph, GraphEdge, GraphNode, NodeShape, NodeTone } from './graph';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface PlacedNode {
  readonly id: string;
  readonly label: string;
  readonly center: Point;
  readonly radius: Point;
  readonly shape: NodeShape;
  readonly tone: NodeTone;
  readonly badge: string;
}

/** 矢印1本の絵。head は矢じりを置く transform */
interface Drawing {
  readonly path: string;
  readonly head: string;
  readonly labelAt: Point;
}

export interface PlacedEdge extends Drawing {
  readonly id: string;
  readonly label: string;
  readonly tone: EdgeTone;
}

/** 始点・曲がりの頂点・終点。まっすぐな矢印は頂点が真ん中にあるだけの同じ形 */
interface Curve {
  readonly start: Point;
  readonly control: Point;
  readonly end: Point;
}

const GAP = 5;
const HEIGHT = { thing: 42, value: 27 } as const;
const MIN_WIDTH = { thing: 42, value: 54 } as const;
const LABEL_ABOVE = -13;
const LABEL_BELOW = 25;

export function placeNodes({ nodes }: Graph): readonly PlacedNode[] {
  return nodes.map(placeNode);
}

export function placeEdges({ nodes, edges }: Graph): readonly PlacedEdge[] {
  const placed = new Map(nodes.map(placeNode).map((node) => [node.id, node]));
  return edges.map((edge) => placeEdge(edge, placed));
}

function placeNode(node: GraphNode): PlacedNode {
  const { id, label, x, y, shape = 'thing', tone = 'plain', badge = '' } = node;
  const radius = { x: Math.max(MIN_WIDTH[shape], label.length * 12 + 12), y: HEIGHT[shape] };
  return { id, label, shape, tone, badge, radius, center: { x, y } };
}

function nodeAt(nodes: ReadonlyMap<string, PlacedNode>, id: string): PlacedNode {
  return nodes.get(id) ?? fail(`図に「${id}」という点がありません`);
}

function fail(message: string): never {
  throw new Error(message);
}

function placeEdge(edge: GraphEdge, nodes: ReadonlyMap<string, PlacedNode>): PlacedEdge {
  const { from, to, label, tone = 'plain', bend = 0 } = edge;
  const curve = curveBetween(nodeAt(nodes, from), nodeAt(nodes, to), bend);
  return { id: `${from}-${label}-${to}`, label, tone, ...drawn(curve, bend) };
}

function drawn(curve: Curve, bend: number): Drawing {
  return { path: pathOf(curve), head: headOf(curve), labelAt: labelOf(curve, bend) };
}

function curveBetween(from: PlacedNode, to: PlacedNode, bend: number): Curve {
  const control = controlBetween(from, to, bend * 2);
  return { control, start: borderToward(from, control), end: borderToward(to, control) };
}

function controlBetween(from: PlacedNode, to: PlacedNode, offset: number): Point {
  return controlOf(from.center, to.center, offset);
}

function controlOf(a: Point, b: Point, offset: number): Point {
  const middle = between(a, b);
  const along = unit(a, b);
  return { x: middle.x - along.y * offset, y: middle.y + along.x * offset };
}

function between(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function unit(a: Point, b: Point): Point {
  const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { x: (b.x - a.x) / length, y: (b.y - a.y) / length };
}

/** 点の輪郭から少し離れた位置。矢印の端はここに置く */
function borderToward({ center, radius, shape }: PlacedNode, target: Point): Point {
  const along = unit(center, target);
  return shift(center, along, REACH[shape](along, radius) + GAP);
}

function shift(point: Point, along: Point, distance: number): Point {
  return { x: point.x + along.x * distance, y: point.y + along.y * distance };
}

const REACH: Readonly<Record<NodeShape, (along: Point, radius: Point) => number>> = {
  thing: (along, radius) => 1 / Math.hypot(along.x / radius.x, along.y / radius.y),
  value: (along, radius) =>
    Math.min(radius.x / Math.abs(along.x || 1e-9), radius.y / Math.abs(along.y || 1e-9)),
};

function pathOf({ start, control, end }: Curve): string {
  return `M${spot(start)} Q${spot(control)} ${spot(end)}`;
}

function headOf({ control, end }: Curve): string {
  return `translate(${spot(end)}) rotate(${round(degreesBetween(control, end))})`;
}

function degreesBetween(a: Point, b: Point): number {
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
}

function labelOf({ start, control, end }: Curve, bend: number): Point {
  const middle = (a: number, c: number, b: number) => (a + 2 * c + b) / 4;
  const shift = bend > 0 ? LABEL_BELOW : LABEL_ABOVE;
  return { x: middle(start.x, control.x, end.x), y: middle(start.y, control.y, end.y) + shift };
}

function spot({ x, y }: Point): string {
  return `${round(x)} ${round(y)}`;
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}
