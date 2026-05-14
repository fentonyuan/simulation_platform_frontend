import { http } from "./http";
import type { GraphDataResponse, GraphListResponse } from "../types/graph";

export async function fetchGraphList(): Promise<GraphListResponse> {
  const res = await http.get<GraphListResponse>("/api/graph/list");
  return res.data;
}

export async function fetchGraph(graphId: string): Promise<GraphDataResponse> {
  const res = await http.get<GraphDataResponse>(`/api/graph/convert/${graphId}`);
  return res.data;
}

export async function uploadGraph(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await http.post("/api/graph/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

  return res.data;
}