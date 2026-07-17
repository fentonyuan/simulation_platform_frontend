export interface ModelInfo {
  graph_id: string;
  model_id: string;
  description: string;
  status: boolean;
  source: string;
}

export interface ModelListResponse {
  models: ModelInfo[];
}

export interface ModelLoadRequest {
  graph_id: string;
  model_id: string;
}

export interface ModelLoadResponse {
  graph_id: string;
  model_id: string;
  status: string;
  message: string;
}

export interface DatasetInfo {
  dataset_id: string;
  stage: string;
  source_path: string;
  size_bytes: number;
}

export interface DatasetListResponse {
  datasets: DatasetInfo[];
}

export interface EvaluationInfo {
  evaluation_id: string;
  category: string;
  source_path: string;
  size_bytes: number;
}

export interface EvaluationListResponse {
  evaluations: EvaluationInfo[];
}
