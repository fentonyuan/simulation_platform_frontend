export type NodeState = "normal" | "warning" | "failed";

export interface GraphNode {
  id: string;
  label?: string;
  type: string;
  state: NodeState;
  features: Record<string, number>;
}

export interface GraphEdge {
  source: string;
  target: string;
  type: "physical" | "risk" | string;
  weight: number;
}

export interface GraphData {
  graph_id: string;
  name: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface GraphSummary {
  graph_id: string;
  name: string;
  industry: string;
  source_type: string;
  num_nodes: number;
  num_edges: number;
  failed_nodes: string[];
}

export interface GraphListResponse {
  graphs: GraphSummary[];
}

export interface GraphDataResponse {
  graph: GraphData;
}
