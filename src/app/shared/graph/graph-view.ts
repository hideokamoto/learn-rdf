import { Component, computed, input } from '@angular/core';
import { Graph } from './graph';
import { placeEdges, placeNodes } from './graph-layout';

@Component({
  selector: 'app-graph',
  styleUrl: './graph-view.css',
  template: `
    <svg role="img" [attr.viewBox]="viewBox()" [attr.aria-label]="graph().title">
      @for (edge of edges(); track edge.id) {
        <g [class]="'edge ' + edge.tone">
          <path class="line" [attr.d]="edge.path" />
          <path class="head" d="M2 0L-13 -7.5V7.5Z" [attr.transform]="edge.head" />
          <text [attr.x]="edge.labelAt.x" [attr.y]="edge.labelAt.y">{{ edge.label }}</text>
        </g>
      }
      @for (node of nodes(); track node.id) {
        <g [class]="'node ' + node.shape + ' ' + node.tone">
          @if (node.shape === 'value') {
            <rect
              rx="10"
              [attr.x]="node.center.x - node.radius.x"
              [attr.y]="node.center.y - node.radius.y"
              [attr.width]="node.radius.x * 2"
              [attr.height]="node.radius.y * 2"
            />
          } @else {
            <ellipse
              [attr.cx]="node.center.x"
              [attr.cy]="node.center.y"
              [attr.rx]="node.radius.x"
              [attr.ry]="node.radius.y"
            />
          }
          <text dy="0.36em" [attr.x]="node.center.x" [attr.y]="node.center.y">
            {{ node.label }}
          </text>
          @if (node.badge) {
            <text class="badge" [attr.x]="node.center.x" [attr.y]="node.center.y + 64">
              {{ node.badge }}
            </text>
          }
        </g>
      }
    </svg>
  `,
})
export class GraphView {
  readonly graph = input.required<Graph>();
  readonly viewBox = computed(() => `0 0 ${this.graph().width} ${this.graph().height}`);
  readonly nodes = computed(() => placeNodes(this.graph()));
  readonly edges = computed(() => placeEdges(this.graph()));
}
