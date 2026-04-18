import React from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Typography } from 'antd';
import {
  DashboardOutlined,
  GithubOutlined,
  CodeOutlined,
  ExportOutlined,
} from '@ant-design/icons';
import DashboardPage from './pages/DashboardPage';
import CopilotPage from './pages/CopilotPage';
import OpenCodePage from './pages/OpenCodePage';
import ExportImportPage from './pages/ExportImportPage';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: '总览' },
  { key: '/copilot', icon: <GithubOutlined />, label: 'Copilot CLI' },
  { key: '/opencode', icon: <CodeOutlined />, label: 'OpenCode' },
  { key: '/export', icon: <ExportOutlined />, label: '导出 / 导入' },
];

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="light" width={220} style={{ borderRight: '1px solid #f0f0f0' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0f0f0' }}>
          <Typography.Title level={4} style={{ margin: 0 }}>
            🛠️ CLI Dashboard
          </Typography.Title>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            配置管理中心
          </Typography.Text>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ border: 'none' }}
        />
      </Sider>
      <Layout>
        <Content style={{ padding: 24, background: '#f5f5f5', overflow: 'auto' }}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/copilot" element={<CopilotPage />} />
            <Route path="/opencode" element={<OpenCodePage />} />
            <Route path="/export" element={<ExportImportPage />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}
