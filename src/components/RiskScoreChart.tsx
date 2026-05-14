import ReactECharts from "echarts-for-react";
import type { CandidateRiskScore } from "../types/prediction";

interface Props {
  scores: CandidateRiskScore[];
}

export default function RiskScoreChart({ scores }: Props) {
  const topScores = [...scores]
    .sort((a, b) => b.risk_score - a.risk_score)
    .slice(0, 10);

  const option = {
    tooltip: {
      trigger: "axis"
    },
    grid: {
      left: 80,
      right: 24,
      top: 30,
      bottom: 30
    },
    xAxis: {
      type: "value",
      min: 0,
      max: 1
    },
    yAxis: {
      type: "category",
      data: topScores.map(item => `${item.source}→${item.target}`)
    },
    series: [
      {
        type: "bar",
        data: topScores.map(item => item.risk_score),
        label: {
          show: true,
          position: "right",
          formatter: ({ value }: { value: number }) => value.toFixed(3)
        }
      }
    ]
  };

  return <ReactECharts option={option} style={{ height: 320 }} />;
}