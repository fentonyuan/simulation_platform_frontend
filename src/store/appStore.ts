import { create } from "zustand";
import type { GraphData, GraphSummary } from "../types/graph";
import type { ModelInfo } from "../types/model";
import type {
  PredictNextResponse,
  PredictPathResponse
} from "../types/prediction";

interface AppState {
  graphList: GraphSummary[];
  currentGraph: GraphData | null;
  modelList: ModelInfo[];
  selectedGraphId: string;
  selectedModelName: string;
  selectedInitialNode: string;
  failedNodes: string[];

  nextResult: PredictNextResponse | null;
  pathResult: PredictPathResponse | null;

  setGraphList: (graphs: GraphSummary[]) => void;
  setCurrentGraph: (graph: GraphData | null) => void;
  setModelList: (models: ModelInfo[]) => void;
  setSelectedGraphId: (graphId: string) => void;
  setSelectedModelName: (modelName: string) => void;
  setSelectedInitialNode: (nodeId: string) => void;
  setFailedNodes: (nodes: string[]) => void;
  setNextResult: (result: PredictNextResponse | null) => void;
  setPathResult: (result: PredictPathResponse | null) => void;
}

export const useAppStore = create<AppState>(set => ({
  graphList: [],
  currentGraph: null,
  modelList: [],
  selectedGraphId: "power_case118",
  selectedModelName: "lrpg_net",
  selectedInitialNode: "",
  failedNodes: [],

  nextResult: null,
  pathResult: null,

  setGraphList: graphs => set({ graphList: graphs }),
  setCurrentGraph: graph => set({ currentGraph: graph }),
  setModelList: models => set({ modelList: models }),
  setSelectedGraphId: graphId => set({ selectedGraphId: graphId }),
  setSelectedModelName: modelName => set({ selectedModelName: modelName }),
  setSelectedInitialNode: nodeId => set({ selectedInitialNode: nodeId }),
  setFailedNodes: nodes => set({ failedNodes: nodes }),
  setNextResult: result => set({ nextResult: result }),
  setPathResult: result => set({ pathResult: result })
}));
