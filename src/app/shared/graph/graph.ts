/** 点と矢印の図。矢印は座標ではなく点の名前で結ぶので、違う点を指すことがない */
export interface Graph {
  /** 読み上げ用の説明 */
  readonly title: string;
  readonly width: number;
  readonly height: number;
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
}

/** value は矢印の先で終わる値（リテラル）。四角で描く */
export type NodeShape = 'thing' | 'value';
export type NodeTone = 'plain' | 'lit' | 'dim';
export type EdgeTone = NodeTone | 'derived';

export interface GraphNode {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly shape?: NodeShape;
  readonly tone?: NodeTone;
  /** 丸の下に添えるID */
  readonly badge?: string;
}

export interface GraphEdge {
  readonly from: string;
  readonly to: string;
  readonly label: string;
  readonly tone?: EdgeTone;
  /** 曲がり具合。左から右への矢印なら、正の数で下へふくらむ */
  readonly bend?: number;
}
