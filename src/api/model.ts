import { http } from "./http";
import type {
  ModelListResponse,
  ModelLoadRequest,
  ModelLoadResponse
} from "../types/model";

export async function fetchModelList(): Promise<ModelListResponse> {
  const res = await http.get<ModelListResponse>("/api/model/list");
  return res.data;
}

export async function loadModel(
  data: ModelLoadRequest
): Promise<ModelLoadResponse> {
  console.log(data)
  const res = await http.post<ModelLoadResponse>("/api/model/load", data);
  return res.data;
}