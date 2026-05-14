import { useEffect } from "react";
import { Button, Card, Form, Input, Select, Space, Table, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";

import { fetchGraphList } from "../api/graph";
import { fetchModelList, loadModel } from "../api/model";
import { useAppStore } from "../store/appStore";
import type { ModelInfo } from "../types/model";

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

  const [form] = Form.useForm();

  useEffect(() => {
    async function loadData() {
      try {
        const [graphRes, modelRes] = await Promise.all([
          fetchGraphList(),
          fetchModelList()
        ]);
        setGraphList(graphRes.graphs);
        setModelList(modelRes.models);
      } catch {
        message.error("模型管理数据加载失败");
      }
    }

    loadData();
  }, [setGraphList, setModelList]);

  async function handleLoadModel(values: {
    graph_id: string;
    model_id: string;
    // model_path?: string;
  }) {
    try {
      const res = await loadModel({
        graph_id: values.graph_id,
        model_id: values.model_id,
        // model_path: values.model_path || null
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

  const columns: ColumnsType<ModelInfo> = [
    {
      title: "模型名称",
      dataIndex: "model_id"
    },
    {
      title: "适用图数据",
      dataIndex: "graph_id"
    },
    {
      title: "模型说明",
      dataIndex: "description"
    },
    {
      title: "状态",
      dataIndex: "status"
    }
  ];

  return (
    <div>
      <Typography.Title level={3}>模型管理</Typography.Title>

      <Card title="加载模型" style={{ marginBottom: 16 }}>
        <Form
          form={form}
          layout="inline"
          initialValues={{
            graph_id: selectedGraphId,
            model_id: selectedModelName,
            // model_path: ""
          }}
          onFinish={handleLoadModel}
        >
          <Form.Item
            label="图数据"
            name="graph_id"
            rules={[{ required: true, message: "请选择图数据" }]}
          >
            <Select
              style={{ width: 260 }}
              options={graphList.map(item => ({
                label: `${item.name} (${item.graph_id})`,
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

      <Card title="已注册模型">
        <Table
          rowKey="name"
          columns={columns}
          dataSource={modelList}
          pagination={false}
        />
      </Card>
    </div>
  );
}