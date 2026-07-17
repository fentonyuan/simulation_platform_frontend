export interface CandidateRiskScore {
  source: string;
  target: string;
  risk_score: number;
}

export interface PredictNextRequest {
  graph_id: string;
  model_id: string;
  failed_nodes: string[];
}

export interface PredictNextResponse {
  selected_edge: string;
  selected_edge_detail: CandidateRiskScore | null;
  candidate_scores: CandidateRiskScore[];
}

export interface PredictPathRequest {
  graph_id: string;
  model_id: string;
  initial_failed_nodes: string[];
  max_steps: number;
}

export interface PathStep {
  step: number;
  source: string;
  target: string;
  risk_score: number;
}

export interface PredictPathResponse {
  graph_id: string;
  model_id: string;
  initial_failed_nodes: string[];
  path: string[];
  steps: PathStep[];
  affected_nodes: string[];
  message: string;
}
