import { useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  type Node,
  type Edge
} from "@xyflow/react";

import type { GraphData } from "../types/graph";
import type { PredictPathResponse } from "../types/prediction";

interface GraphViewerProps {
  graph: GraphData | null;
  pathResult?: PredictPathResponse | null;
  height?: number | string;
  onNodeClick?: (nodeId: string) => void;
}

function getNodeColor(nodeId: string, state: string, pathNodes: Set<string>) {
  if (pathNodes.has(nodeId)) return "#ff4d4f";
  if (state === "failed") return "#cf1322";
  if (state === "warning") return "#faad14";
  return "#52c41a";
}

export default function GraphViewer({
  graph,
  pathResult,
  height = 620,
  onNodeClick
}: GraphViewerProps) {
  const pathNodes = useMemo(() => {
    return new Set(pathResult?.affected_nodes ?? []);
  }, [pathResult]);

  const pathEdges = useMemo(() => {
    const set = new Set<string>();
    pathResult?.steps.forEach(step => {
      set.add(`${step.source}-${step.target}`);
      set.add(`${step.target}-${step.source}`);
    });
    return set;
  }, [pathResult]);

  const nodes: Node[] = useMemo(() => {
    if (!graph) return [];

    const radius = 230;
    const centerX = 360;
    const centerY = 300;

    return graph.nodes.map((item, index) => {
      const angle = (2 * Math.PI * index) / graph.nodes.length;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);

      return {
        id: item.id,
        position: { x, y },
        data: {
          label: item.label || item.id
        },
        style: {
          width: 82,
          height: 36,
          borderRadius: 10,
          border: "1px solid #d9d9d9",
          background: getNodeColor(item.id, item.state, pathNodes),
          color: "#fff",
          fontWeight: 600,
          fontSize: 12
        }
      };
    });
  }, [graph, pathNodes]);

  const edges: Edge[] = useMemo(() => {
    if (!graph) return [];

    const physicalEdges = graph.edges.map((item, index) => {
      const isPath = pathEdges.has(`${item.source}-${item.target}`);

      return {
        id: `edge-${index}-${item.source}-${item.target}`,
        source: item.source,
        target: item.target,
        animated: isPath,
        label: isPath ? "risk" : undefined,
        markerEnd: isPath
          ? {
              type: MarkerType.ArrowClosed
            }
          : undefined,
        style: {
          stroke: isPath ? "#ff4d4f" : "#bfbfbf",
          strokeWidth: isPath ? 3 : 1.4
        }
      };
    });

    const riskEdges =
      pathResult?.steps.map(step => ({
        id: `risk-${step.step}-${step.source}-${step.target}`,
        source: step.source,
        target: step.target,
        animated: true,
        label: step.risk_score.toFixed(3),
        markerEnd: {
          type: MarkerType.ArrowClosed
        },
        style: {
          stroke: "#ff4d4f",
          strokeWidth: 3
        }
      })) ?? [];

    return [...physicalEdges, ...riskEdges];
  }, [graph, pathEdges, pathResult]);

  if (!graph) {
    return <div className="empty-box">请先选择并加载图数据</div>;
  }

  return (
    <div style={{ height, width: "100%" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        onNodeClick={(_, node) => onNodeClick?.(node.id)}
      >
        <MiniMap />
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  );
}