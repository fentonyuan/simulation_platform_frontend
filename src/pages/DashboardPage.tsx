import { useEffect, useMemo } from "react";
import { Card, Col, Row, Statistic, Table, Tag, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";

import { fetchGraphList } from "../api/graph";
import { fetchModelList } from "../api/model";
import { useAppStore } from "../store/appStore";
import type { GraphSummary } from "../types/graph";

const INDUSTRY_LABELS: Record<string, string> = {
  gas: "燃气",
  power: "电力",
  water: "水务",
  communication: "通信",
  egov: "电子政务",
  custom: "自定义"
};

export default function DashboardPage() {
  const {
    graphList,
    modelList,
    currentGraph,
    setGraphList,
    setModelList
  } = useAppStore();

  useEffect(() => {
    async function loadData() {
      try {
        const [graphRes, modelRes] = await Promise.all([
          fetchGraphList(),
          fetchModelList()
        ]);
        setGraphList(graphRes.graphs);
        setModelList(modelRes.models);
      } catch (error) {
        message.error("系统总览数据加载失败");
      }
    }

    loadData();
  }, [setGraphList, setModelList]);

  const industryRows = useMemo(() => {
    const counts = new Map<string, number>();
    graphList.forEach(graph => counts.set(graph.industry, (counts.get(graph.industry) ?? 0) + 1));
    return Array.from(counts.entries()).map(([industry, count]) => ({ industry, count }));
  }, [graphList]);

  const graphColumns: ColumnsType<GraphSummary> = [
    {
      title: "图数据",
      dataIndex: "name"
    },
    {
      title: "行业",
      dataIndex: "industry",
      render: value => <Tag color="blue">{INDUSTRY_LABELS[value] ?? value}</Tag>
    },
    {
      title: "来源",
      dataIndex: "source_type"
    },
    {
      title: "节点数",
      dataIndex: "num_nodes"
    },
    {
      title: "边数",
      dataIndex: "num_edges"
    }
  ];

  const totalGraphs = graphList.length;
  const totalModels = modelList.length;
  const nodeCount = currentGraph?.nodes.length ?? 0;
  const edgeCount = currentGraph?.edges.length ?? 0;

  return (
    <div>
      <Typography.Title level={3}>系统总览</Typography.Title>

      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card>
            <Statistic title="图数据集数量" value={totalGraphs} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="覆盖行业数量" value={industryRows.length} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="已注册模型数量" value={totalModels} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="当前图节点/边" value={`${nodeCount}/${edgeCount}`} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={8}>
          <Card title="行业覆盖">
            {industryRows.map(row => (
              <p key={row.industry}>
                <Tag color="blue">{INDUSTRY_LABELS[row.industry] ?? row.industry}</Tag>
                {row.count} 个图数据
              </p>
            ))}
          </Card>
        </Col>

        <Col span={16}>
          <Card title="图数据概览">
            <Table
              rowKey="graph_id"
              size="small"
              columns={graphColumns}
              dataSource={graphList}
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
