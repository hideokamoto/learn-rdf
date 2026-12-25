import { Graph, GraphEdge } from './graph';
import { placeEdges, placeNodes } from './graph-layout';

const NODES = [
  { id: 'cat', label: '猫', x: 100, y: 100 },
  { id: 'cheese', label: 'チーズ', x: 400, y: 100 },
];

const drawing = (edge: Partial<GraphEdge>): Graph => ({
  title: '',
  width: 500,
  height: 200,
  nodes: NODES,
  edges: [{ from: 'cat', to: 'cheese', label: '好き', ...edge }],
});

it('矢印は、指した点の輪郭の手前で終わる', () => {
  const [, cheese] = placeNodes(drawing({}));
  const [edge] = placeEdges(drawing({}));
  const tip = cheese.center.x - cheese.radius.x - 5;
  expect(edge.head).toBe(`translate(${tip} 100) rotate(0)`);
});

it('曲げた矢印は、名前を外側に添える', () => {
  const [below] = placeEdges(drawing({ bend: 60 }));
  const [above] = placeEdges(drawing({ bend: -60 }));
  expect(below.labelAt.y).toBeGreaterThan(150);
  expect(above.labelAt.y).toBeLessThan(50);
});

it('図にない点を指したら、黙って描かずに知らせる', () => {
  expect(() => placeEdges(drawing({ to: 'cake' }))).toThrow('cake');
});
