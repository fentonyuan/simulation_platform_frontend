import { Card, Descriptions, Empty, Tag } from "antd";
import type { GraphNode } from "../types/graph";

interface Props {
  node: GraphNode | null;
}

export default function NodeDetailPanel({ node }: Props) {
  if (!node) {
    return (
      <Card title="节点详情">
        <Empty description="请选择一个节点" />
      </Card>
    );
  }

  const stateColor =
    node.state === "failed"
      ? "red"
      : node.state === "warning"
        ? "orange"
        : "green";

  return (
    <Card title="节点详情">
      <Descriptions column={1} size="small" bordered>
        <Descriptions.Item label="节点 ID">{node.id}</Descriptions.Item>
        <Descriptions.Item label="名称">{node.label || node.id}</Descriptions.Item>
        <Descriptions.Item label="类型">{node.type}</Descriptions.Item>
        <Descriptions.Item label="状态">
          <Tag color={stateColor}>{node.state}</Tag>
        </Descriptions.Item>
      </Descriptions>

      <div style={{ marginTop: 16 }}>
        <Descriptions column={1} size="small" bordered title="运行特征">
          {Object.entries(node.features || {}).map(([key, value]) => (
            <Descriptions.Item key={key} label={key}>
              {Number(value).toFixed(4)}
            </Descriptions.Item>
          ))}
        </Descriptions>
      </div>
    </Card>
  );
}