import { http } from "./http";
import type {
  DatasetListResponse,
  EvaluationListResponse
} from "../types/model";

export async function fetchDatasetList(): Promise<DatasetListResponse> {
  const res = await http.get<DatasetListResponse>("/api/artifact/datasets");
  return res.data;
}

export async function fetchEvaluationList(): Promise<EvaluationListResponse> {
  const res = await http.get<EvaluationListResponse>("/api/artifact/evaluations");
  return res.data;
}
