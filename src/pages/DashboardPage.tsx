import { useEffect } from "react";
import { Card, Col, Row, Statistic, Typography, message } from "antd";
import { fetchGraphList } from "../api/graph";
import { fetchModelList } from "../api/model";
import { useAppStore } from "../store/appStore";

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
            <Statistic title="已注册模型数量" value={totalModels} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="当前图节点数量" value={nodeCount} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="当前图边数量" value={edgeCount} />
          </Card>
        </Col>
      </Row>

      <Card style={{ marginTop: 16 }} title="系统说明">
        <p>
          本原型系统面向关基设施级联风险传播路径分析与推演，当前阶段主要支持电力基础设施内部的拓扑加载、
          模型管理、下一失效节点预测、多阶段级联传播路径预测以及传播路径可视化。
        </p>
        <p>
          当前模型接口默认对接 LRPG-Net Wrapper。后续可以继续接入长路径预测模型、系统瘫痪概率评估算法、
          critical point 识别算法和反向推演算法。
        </p>
      </Card>
    </div>
  );
}