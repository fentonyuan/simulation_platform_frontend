import { Layout, Menu, Typography } from "antd";
import {
  BarChartOutlined,
  DeploymentUnitOutlined,
  ThunderboltOutlined,
  DatabaseOutlined
} from "@ant-design/icons";
import { BrowserRouter, Link, Route, Routes, useLocation } from "react-router-dom";

import DashboardPage from "./pages/DashboardPage";
import GraphPage from "./pages/GraphPage";
import PredictionPage from "./pages/PredictionPage";
import ModelPage from "./pages/ModelPage";

const { Header, Sider, Content } = Layout;

function AppLayout() {
  const location = useLocation();

  const selectedKey = location.pathname === "/" ? "/dashboard" : location.pathname;

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider width={260} theme="dark">
        <div className="app-logo">
          <ThunderboltOutlined />
          <span>级联风险 Demo</span>
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={[
            {
              key: "/dashboard",
              icon: <BarChartOutlined />,
              label: <Link to="/dashboard">系统总览</Link>
            },
            {
              key: "/graph",
              icon: <DeploymentUnitOutlined />,
              label: <Link to="/graph">拓扑可视化</Link>
            },
            {
              key: "/prediction",
              icon: <ThunderboltOutlined />,
              label: <Link to="/prediction">路径预测</Link>
            },
            {
              key: "/model",
              icon: <DatabaseOutlined />,
              label: <Link to="/model">模型管理</Link>
            }
          ]}
        />
      </Sider>

      <Layout>
        <Header className="app-header">
          <Typography.Title level={4} style={{ margin: 0 }}>
            关基设施级联风险传播路径分析与推演原型系统
          </Typography.Title>
        </Header>

        <Content className="app-content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/graph" element={<GraphPage />} />
            <Route path="/prediction" element={<PredictionPage />} />
            <Route path="/model" element={<ModelPage />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}