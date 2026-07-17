import { useEffect, useState } from "react";
import { Button, Card, Form, Select, Space, Table, Tag, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";

import { fetchDatasetList, fetchEvaluationList } from "../api/artifact";
import { fetchGraphList } from "../api/graph";
import { fetchModelList, loadModel } from "../api/model";
import { useAppStore } from "../store/appStore";
import type { DatasetInfo, EvaluationInfo, ModelInfo } from "../types/model";

function formatSize(size: number) {
  if (size > 1024 * 1024) return `${(size / 1024 / 1024).toFixed(2)} MB`;
  if (size > 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${size} B`;
}

export default function ModelPage() {
  const {
    graphList,
    modelList,
    selectedGraphId,
    selectedModelName,
    setGraphList,
    setModelList,
    setSelectedGraphId,
    setSelectedModelName
  } = useAppStore();

  const [datasets, setDatasets] = useState<DatasetInfo[]>([]);
  const [evaluations, setEvaluations] = useState<EvaluationInfo[]>([]);
  const [form] = Form.useForm();

  useEffect(() => {
    async function loadData() {
      try {
        const [graphRes, modelRes, datasetRes, evaluationRes] = await Promise.all([
          fetchGraphList(),
          fetchModelList(),
          fetchDatasetList(),
          fetchEvaluationList()
        ]);
        setGraphList(graphRes.graphs);
        setModelList(modelRes.models);
        setDatasets(datasetRes.datasets);
        setEvaluations(evaluationRes.evaluations);
      } catch {
        message.error("模型与评估数据加载失败");
      }
    }

    loadData();
  }, [setGraphList, setModelList]);

  async function handleLoadModel(values: {
    graph_id: string;
    model_id: string;
  }) {
    try {
      const res = await loadModel({
        graph_id: values.graph_id,
        model_id: values.model_id
      });
      message.success(res.message);
      setSelectedGraphId(values.graph_id);
      setSelectedModelName(values.model_id);
      const modelRes = await fetchModelList();
      setModelList(modelRes.models);
    } catch {
      message.error("模型加载失败");
    }
  }

  const modelColumns: ColumnsType<ModelInfo> = [
    {
      title: "模型名称",
      dataIndex: "model_id"
    },
    {
      title: "适用图数据",
      dataIndex: "graph_id"
    },
    {
      title: "来源",
      dataIndex: "source",
      render: value => <Tag color={value === "CascadePathPrediction" ? "blue" : "green"}>{value}</Tag>
    },
    {
      title: "状态",
      dataIndex: "status",
      render: value => <Tag color={value ? "green" : "default"}>{value ? "已加载" : "未加载"}</Tag>
    },
    {
      title: "说明",
      dataIndex: "description"
    }
  ];

  const datasetColumns: ColumnsType<DatasetInfo> = [
    {
      title: "数据集",
      dataIndex: "dataset_id"
    },
    {
      title: "阶段",
      dataIndex: "stage",
      render: value => <Tag>{value}</Tag>
    },
    {
      title: "大小",
      dataIndex: "size_bytes",
      render: formatSize
    }
  ];

  const evaluationColumns: ColumnsType<EvaluationInfo> = [
    {
      title: "评估结果",
      dataIndex: "evaluation_id"
    },
    {
      title: "类别",
      dataIndex: "category",
      render: value => <Tag color="purple">{value}</Tag>
    },
    {
      title: "大小",
      dataIndex: "size_bytes",
      render: formatSize
    }
  ];

  return (
    <div>
      <Typography.Title level={3}>模型与评估</Typography.Title>

      <Card title="加载预测模型" style={{ marginBottom: 16 }}>
        <Form
          form={form}
          layout="inline"
          initialValues={{
            graph_id: selectedGraphId,
            model_id: selectedModelName
          }}
          onFinish={handleLoadModel}
        >
          <Form.Item
            label="图数据"
            name="graph_id"
            rules={[{ required: true, message: "请选择图数据" }]}
          >
            <Select
              style={{ width: 280 }}
              options={graphList.map(item => ({
                label: `${item.name} (${item.industry})`,
                value: item.graph_id
              }))}
            />
          </Form.Item>

          <Form.Item
            label="模型"
            name="model_id"
            rules={[{ required: true, message: "请选择模型" }]}
          >
            <Select
              style={{ width: 180 }}
              options={modelList.map(item => ({
                label: item.model_id,
                value: item.model_id
              }))}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                加载模型
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card title="已注册模型" style={{ marginBottom: 16 }}>
        <Table
          rowKey={row => `${row.graph_id}-${row.model_id}`}
          columns={modelColumns}
          dataSource={modelList}
          pagination={false}
        />
      </Card>

      <Card title="训练数据生成结果" style={{ marginBottom: 16 }}>
        <Table
          rowKey="dataset_id"
          size="small"
          columns={datasetColumns}
          dataSource={datasets}
          pagination={{ pageSize: 8 }}
        />
      </Card>

      <Card title="模型评估结果">
        <Table
          rowKey={row => `${row.category}-${row.evaluation_id}`}
          size="small"
          columns={evaluationColumns}
          dataSource={evaluations}
          pagination={{ pageSize: 8 }}
        />
      </Card>
    </div>
  );
}
