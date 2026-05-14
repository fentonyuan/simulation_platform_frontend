export interface ModelInfo {
  graph_id: string;
  model_id: string;
  description: string;
  status: boolean;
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