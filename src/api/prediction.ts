import { http } from "./http";
import type {
  PredictNextRequest,
  PredictNextResponse,
  PredictPathRequest,
  PredictPathResponse
} from "../types/prediction";

export async function predictNext(
  data: PredictNextRequest
): Promise<PredictNextResponse> {
  const res = await http.post<PredictNextResponse>("/api/prediction/next", data);
  return res.data;
}

export async function predictPath(
  data: PredictPathRequest
): Promise<PredictPathResponse> {
  const res = await http.post<PredictPathResponse>("/api/prediction/path", data);
  return res.data;
}