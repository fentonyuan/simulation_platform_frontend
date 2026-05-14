import { Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { PathStep, PredictPathResponse } from "../types/prediction";

interface Props {
  result: PredictPathResponse | null;
}

export default function PathResultTable({ result }: Props) {
  const columns: ColumnsType<PathStep> = [
    {
      title: "阶段",
      dataIndex: "step",
      render: value => `t${value} → t${value + 1}`
    },
    {
      title: "源节点",
      dataIndex: "source",
      render: value => <Tag color="red">{value}</Tag>
    },
    {
      title: "目标节点",
      dataIndex: "target",
      render: value => <Tag color="blue">{value}</Tag>
    },
    {
      title: "风险传播概率",
      dataIndex: "risk_score",
      render: value => Number(value).toFixed(4)
    }
  ];

  return (
    <Table
      rowKey={row => `${row.step}-${row.source}-${row.target}`}
      columns={columns}
      dataSource={result?.steps ?? []}
      pagination={false}
      size="small"
    />
  );
}