import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Col,
  Row,
  Select,
  Space,
  Table,
  Typography,
  Upload,
  message
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { UploadOutlined } from "@ant-design/icons";

import { fetchGraph, fetchGraphList, uploadGraph } from "../api/graph";
import { useAppStore } from "../store/appStore";
import GraphViewer from "../components/GraphViewer";
import NodeDetailPanel from "../components/NodeDetailPanel";
import type { GraphNode } from "../types/graph";

export default function GraphPage() {
  const {
    graphList,
    currentGraph,
    selectedGraphId,
    setGraphList,
    setCurrentGraph,
    setSelectedGraphId
  } = useAppStore();

  const [selectedNodeId, setSelectedNodeId] = useState<string>("");

  useEffect(() => {
    async function loadList() {
      try {
        const res = await fetchGraphList();
        setGraphList(res.graphs);
      } catch {
        message.error("图列表加载失败");
      }
    }

    loadList();
  }, [setGraphList]);

  const selectedNode = useMemo<GraphNode | null>(() => {
    return currentGraph?.nodes.find(node => node.id === selectedNodeId) ?? null;
  }, [currentGraph, selectedNodeId]);

  async function handleLoadGraph() {
    try {
      const res = await fetchGraph(selectedGraphId);
      setCurrentGraph(res.graph);
      setSelectedNodeId("");
      message.success(`图数据 ${selectedGraphId} 加载成功`);
    } catch {
      message.error("图数据加载失败");
    }
  }

  const columns: ColumnsType<GraphNode> = [
    {
      title: "节点 ID",
      dataIndex: "id"
    },
    {
      title: "标签",
      dataIndex: "label"
    },
    {
      title: "类型",
      dataIndex: "type"
    },
    {
      title: "状态",
      dataIndex: "state"
    },
    {
      title: "负载率",
      render: (_, row) =>
        row.features?.loading_percent !== undefined
          ? row.features.loading_percent.toFixed(2)
          : "-"
    }
  ];

  return (
    <div>
      <Typography.Title level={3}>拓扑可视化</Typography.Title>

      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Select
            style={{ width: 280 }}
            value={selectedGraphId}
            onChange={setSelectedGraphId}
            options={graphList.map(item => ({
              label: `${item.name} (${item.graph_id})`,
              value: item.graph_id
            }))}
          />

          <Button type="primary" onClick={handleLoadGraph}>
            加载图数据
          </Button>

          <Upload
            showUploadList={false}
            beforeUpload={async file => {
              try {
                await uploadGraph(file);
                const res = await fetchGraphList();
                setGraphList(res.graphs);
                message.success("图数据上传成功");
              } catch {
                message.error("图数据上传失败，请检查 JSON 格式");
              }
              return false;
            }}
          >
            <Button icon={<UploadOutlined />}>上传图 JSON</Button>
          </Upload>
        </Space>
      </Card>

      <Row gutter={16}>
        <Col span={17}>
          <Card title="线路级拓扑图">
            <GraphViewer
              graph={currentGraph}
              onNodeClick={nodeId => setSelectedNodeId(nodeId)}
            />
          </Card>
        </Col>

        <Col span={7}>
          <NodeDetailPanel node={selectedNode} />
        </Col>
      </Row>

      <Card title="节点列表" style={{ marginTop: 16 }}>
        <Table
          rowKey="id"
          size="small"
          columns={columns}
          dataSource={currentGraph?.nodes ?? []}
          pagination={{ pageSize: 8 }}
          onRow={record => ({
            onClick: () => setSelectedNodeId(record.id)
          })}
        />
      </Card>
    </div>
  );
}