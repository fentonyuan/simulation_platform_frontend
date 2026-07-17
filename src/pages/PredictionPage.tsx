import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Col,
  Divider,
  Form,
  InputNumber,
  Row,
  Select,
  Space,
  Tag,
  Typography,
  message
} from "antd";

import { fetchGraph, fetchGraphList } from "../api/graph";
import { fetchModelList, loadModel } from "../api/model";
import { predictNext, predictPath } from "../api/prediction";
import { useAppStore } from "../store/appStore";

import GraphViewer from "../components/GraphViewer";
import PathResultTable from "../components/PathResultTable";
import RiskScoreChart from "../components/RiskScoreChart";

import type {
  CandidateRiskScore,
  PathStep,
  PredictPathResponse
} from "../types/prediction";

export default function PredictionPage() {
  const {
    graphList,
    currentGraph,
    modelList,
    selectedGraphId,
    selectedModelName,
    selectedInitialNode,
    nextResult,
    pathResult,
    setGraphList,
    setCurrentGraph,
    setModelList,
    setSelectedGraphId,
    setSelectedModelName,
    setSelectedInitialNode,
    setNextResult,
    setPathResult
  } = useAppStore();

  const [form] = Form.useForm();

  /**
   * 逐步预测模式状态
   */
  const [manualFailedNodes, setManualFailedNodes] = useState<string[]>([]);
  const [manualSteps, setManualSteps] = useState<PathStep[]>([]);
  const [manualCandidateScores, setManualCandidateScores] = useState<
    CandidateRiskScore[]
  >([]);

  /**
   * 当前展示到 GraphViewer 中的结果。
   * - 如果用户使用逐步预测，则展示 manualPathResult；
   * - 如果用户使用指定长度路径预测，则展示 pathResult。
   */
  const [displayMode, setDisplayMode] = useState<"manual" | "path">("manual");

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [graphRes, modelRes] = await Promise.all([
          fetchGraphList(),
          fetchModelList()
        ]);

        setGraphList(graphRes.graphs);
        setModelList(modelRes.models);

        if (graphRes.graphs.length > 0) {
          const defaultGraphId = selectedGraphId || graphRes.graphs[0].graph_id;
          setSelectedGraphId(defaultGraphId);

          const graphData = await fetchGraph(defaultGraphId);
          setCurrentGraph(graphData.graph);

          const firstNode = graphData.graph.nodes[0]?.id ?? "";
          if (!selectedInitialNode && firstNode) {
            setSelectedInitialNode(firstNode);
            form.setFieldsValue({
              graph_id: defaultGraphId,
              initial_failed_node: firstNode
            });
            resetManualPrediction(firstNode);
          }
        }
      } catch (error) {
        console.error(error);
        message.error("路径预测初始化失败");
      }
    }

    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nodeOptions = useMemo(() => {
    return (
      currentGraph?.nodes.map(node => ({
        label: `${node.label || node.id} (${node.id})`,
        value: node.id
      })) ?? []
    );
  }, [currentGraph]);

  const manualPathResult: PredictPathResponse | null = useMemo(() => {
    if (!selectedGraphId || !selectedModelName || manualFailedNodes.length === 0) {
      return null;
    }

    return {
      graph_id: selectedGraphId,
      model_id: selectedModelName,
      initial_failed_nodes:
        manualFailedNodes.length > 0 ? [manualFailedNodes[0]] : [],
      path: manualFailedNodes,
      steps: manualSteps,
      affected_nodes: manualFailedNodes,
      message: "Step-by-step prediction result."
    };
  }, [selectedGraphId, selectedModelName, manualFailedNodes, manualSteps]);

  const graphDisplayResult =
    displayMode === "manual" ? manualPathResult : pathResult;

  const currentCandidateScores =
    displayMode === "manual"
      ? manualCandidateScores
      : nextResult?.candidate_scores ?? [];

  function resetManualPrediction(initialNode?: string) {
    const node = initialNode || selectedInitialNode;

    if (node) {
      setManualFailedNodes([node]);
    } else {
      setManualFailedNodes([]);
    }

    setManualSteps([]);
    setManualCandidateScores([]);
    setNextResult(null);
    setDisplayMode("manual");
  }

  async function handleLoadGraph(graphId: string) {
    try {
      setSelectedGraphId(graphId);

      const res = await fetchGraph(graphId);
      setCurrentGraph(res.graph);

      const firstNode = res.graph.nodes[0]?.id ?? "";
      setSelectedInitialNode(firstNode);

      form.setFieldsValue({
        graph_id: graphId,
        initial_failed_node: firstNode
      });

      resetManualPrediction(firstNode);
      setPathResult(null);

      message.success("图数据加载成功");
    } catch (error) {
      console.error(error);
      message.error("图数据加载失败");
    }
  }

  async function handleLoadModel() {
    if (!selectedGraphId) {
      message.warning("请先选择图数据");
      return;
    }

    if (!selectedModelName) {
      message.warning("请先选择模型");
      return;
    }

    try {
      await loadModel({
        graph_id: selectedGraphId,
        model_id: selectedModelName
      });

      message.success("模型加载成功");
    } catch (error: any) {
      console.error("模型加载失败：", error?.response?.data || error);
      message.error("模型加载失败，请检查 graph_id 和 model_name");
    }
  }

  function handleInitialNodeChange(nodeId: string) {
    setSelectedInitialNode(nodeId);
    resetManualPrediction(nodeId);
    setPathResult(null);
  }

  /**
   * 模式一：逐步预测下一步
   *
   * 每次请求时，将当前 manualFailedNodes 作为 failed_nodes 传给后端。
   * 后端返回 selected_node 后，追加到 manualFailedNodes 中。
   */
  async function handlePredictNextStep() {
    if (!selectedGraphId) {
      message.warning("请先选择图数据");
      return;
    }

    if (!selectedModelName) {
      message.warning("请先选择模型");
      return;
    }

    if (!selectedInitialNode) {
      message.warning("请先选择初始失效节点");
      return;
    }

    const currentFailedNodes =
      manualFailedNodes.length > 0 ? manualFailedNodes : [selectedInitialNode];

    try {
      const res = await predictNext({
        graph_id: selectedGraphId,
        model_id: selectedModelName,
        failed_nodes: currentFailedNodes
      });

      setNextResult(res);
      setManualCandidateScores(res.candidate_scores ?? []);
      setDisplayMode("manual");

      if (!res.selected_edge || !res.selected_edge_detail) {
        message.warning("当前状态下未预测到下一失效节点");
        return;
      }

      if (currentFailedNodes.includes(res.selected_edge)) {
        message.warning("预测节点已在失效节点列表中，已停止追加");
        return;
      }

      const newStep: PathStep = {
        step: manualSteps.length,
        source: res.selected_edge_detail.source,
        target: res.selected_edge_detail.target,
        risk_score: res.selected_edge_detail.risk_score
      };

      setManualSteps(prev => [...prev, newStep]);
      setManualFailedNodes(prev => [...prev, res.selected_edge as string]);

      message.success(`第 ${manualSteps.length + 1} 步预测完成：${res.selected_edge}`);
    } catch (error: any) {
      console.error("逐步预测失败：", error?.response?.data || error);
      message.error("逐步预测失败");
    }
  }

  /**
   * 模式二：直接生成指定长度路径
   */
  async function handlePredictFixedLengthPath(values: {
    max_steps: number;
  }) {
    if (!selectedGraphId) {
      message.warning("请先选择图数据");
      return;
    }

    if (!selectedModelName) {
      message.warning("请先选择模型");
      return;
    }

    if (!selectedInitialNode) {
      message.warning("请先选择初始失效节点");
      return;
    }

    try {
      const res = await predictPath({
        graph_id: selectedGraphId,
        model_id: selectedModelName,
        initial_failed_nodes: [selectedInitialNode],
        max_steps: values.max_steps,
      });

      setPathResult(res);
      setDisplayMode("path");

      /**
       * 同步给逐步预测状态，方便用户在完整路径基础上继续看表格/图。
       * 如果不希望同步，可以删除下面两行。
       */
      setManualFailedNodes(res.affected_nodes);
      setManualSteps(res.steps);

      message.success("指定长度级联传播路径生成完成");
    } catch (error: any) {
      console.error("路径预测失败：", error?.response?.data || error);
      message.error("指定长度路径预测失败");
    }
  }

  const displayedPath = graphDisplayResult?.path ?? [];

  return (
    <div>
      <Typography.Title level={3}>级联传播路径预测</Typography.Title>

      <Card style={{ marginBottom: 16 }}>
        <Form
          form={form}
          layout="inline"
          initialValues={{
            graph_id: selectedGraphId,
            model_name: selectedModelName,
            initial_failed_node: selectedInitialNode,
            max_steps: 4,
            risk_threshold: 0
          }}
          onFinish={handlePredictFixedLengthPath}
        >
          <Form.Item label="图数据" name="graph_id">
            <Select
              style={{ width: 260 }}
              value={selectedGraphId}
              onChange={handleLoadGraph}
              options={graphList.map(item => ({
                label: `${item.name} (${item.graph_id})`,
                value: item.graph_id
              }))}
            />
          </Form.Item>

          <Form.Item label="模型" name="model_id">
            <Select
              style={{ width: 180 }}
              value={selectedModelName}
              onChange={value => setSelectedModelName(value)}
              options={modelList.map(item => ({
                label: item.model_id,
                value: item.model_id
              }))}
            />
          </Form.Item>

          <Form.Item label="初始失效节点" name="initial_failed_node">
            <Select
              style={{ width: 220 }}
              value={selectedInitialNode}
              onChange={handleInitialNodeChange}
              options={nodeOptions}
            />
          </Form.Item>

          <Form.Item label="最大传播步数" name="max_steps">
            <InputNumber min={1} max={20} />
          </Form.Item>

          {/* <Form.Item label="风险阈值" name="risk_threshold">
            <InputNumber min={0} max={1} step={0.05} />
          </Form.Item> */}

          <Form.Item>
            <Space wrap>
              <Button onClick={() => handleLoadGraph(selectedGraphId)}>
                加载图
              </Button>

              <Button onClick={handleLoadModel}>加载模型</Button>

              <Button onClick={() => resetManualPrediction()}>
                重置逐步预测
              </Button>

              <Button type="primary" ghost onClick={handlePredictNextStep}>
                逐步预测下一步
              </Button>

              <Button type="primary" htmlType="submit">
                生成指定长度路径
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Row gutter={16}>
        <Col span={16}>
          <Card
            title={
              displayMode === "manual"
                ? "传播路径可视化：逐步预测模式"
                : "传播路径可视化：指定长度路径模式"
            }
          >
            <GraphViewer graph={currentGraph} pathResult={graphDisplayResult} />
          </Card>
        </Col>

        <Col span={8}>
          <Card title="当前预测结果摘要" style={{ marginBottom: 16 }}>
            <p>
              <strong>当前模式：</strong>
              {displayMode === "manual" ? (
                <Tag color="blue">逐步预测</Tag>
              ) : (
                <Tag color="purple">指定长度路径</Tag>
              )}
            </p>

            <p>
              <strong>初始失效节点：</strong>
              {selectedInitialNode ? <Tag color="red">{selectedInitialNode}</Tag> : "-"}
            </p>

            <p>
              <strong>当前已失效节点集合：</strong>
            </p>

            <div style={{ marginBottom: 12 }}>
              {manualFailedNodes.length > 0 ? (
                manualFailedNodes.map((node, index) => (
                  <span key={`${node}-${index}`}>
                    <Tag color={index === 0 ? "red" : "volcano"}>{node}</Tag>
                  </span>
                ))
              ) : (
                "-"
              )}
            </div>

            <p>
              <strong>最近一次下一失效节点：</strong>
              {nextResult?.selected_edge ? (
                <Tag color="blue">{nextResult.selected_edge}</Tag>
              ) : (
                "-"
              )}
            </p>

            <Divider />

            <p>
              <strong>当前展示路径：</strong>
            </p>

            <div>
              {displayedPath.length > 0 ? (
                displayedPath.map((node, index) => (
                  <span key={`${node}-${index}`}>
                    <Tag color={index === 0 ? "red" : "volcano"}>{node}</Tag>
                    {index < displayedPath.length - 1 ? " → " : ""}
                  </span>
                ))
              ) : (
                "-"
              )}
            </div>
          </Card>

          <Card title="最近一次候选边风险得分 Top 10">
            <RiskScoreChart scores={currentCandidateScores} />
          </Card>
        </Col>
      </Row>

      <Card
        title={
          displayMode === "manual"
            ? "阶段化传播路径结果：逐步预测"
            : "阶段化传播路径结果：指定长度路径"
        }
        style={{ marginTop: 16 }}
      >
        <PathResultTable result={graphDisplayResult} />
      </Card>
    </div>
  );
}
