import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Tag, List, Typography, Spin, Space, Divider } from 'antd';
import {
  GithubOutlined, CodeOutlined, CloudServerOutlined,
  MessageOutlined, RobotOutlined, FileTextOutlined,
  AppstoreOutlined, CheckSquareOutlined, ThunderboltOutlined,
} from '@ant-design/icons';
import { getDashboard, getLarkSkills } from '../services/api';

const { Title, Text } = Typography;

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [lark, setLark] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getDashboard(),
      getLarkSkills().catch(() => null),
    ]).then(([d, l]) => { setData(d); setLark(l); }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  if (!data) return <div>无法加载数据</div>;

  const { copilot, opencode } = data;

  const ToolSection = ({ icon, title, color, stats, tags }) => (
    <>
      <Col span={24}>
        <Divider orientation="left" style={{ margin: '8px 0 16px' }}>
          <Title level={4} style={{ margin: 0 }}>{icon} {title}</Title>
        </Divider>
      </Col>
      {stats.map((s, i) => (
        <Col xs={12} sm={6} key={i}>
          <Card size="small" hoverable>
            <Statistic title={s.title} value={s.value} prefix={s.icon} valueStyle={s.style} />
          </Card>
        </Col>
      ))}
      {tags.map((t, i) => (
        <Col xs={24} sm={12} key={`tag-${i}`}>
          <Card size="small" title={t.title}>
            <Space wrap>
              {t.items?.length > 0
                ? t.items.map((item, j) => <Tag color={t.color} key={j}>{typeof item === 'object' ? item.name : item}</Tag>)
                : <Text type="secondary">暂无</Text>}
            </Space>
          </Card>
        </Col>
      ))}
    </>
  );

  return (
    <div>
      <Title level={3}>📊 总览</Title>
      <Row gutter={[16, 16]}>
        <ToolSection
          icon={<GithubOutlined />}
          title="GitHub Copilot CLI"
          color="blue"
          stats={[
            { title: '当前模型', value: copilot.model, style: { fontSize: 16 } },
            { title: 'MCP 服务器', value: copilot.mcpServers, icon: <CloudServerOutlined /> },
            { title: 'Skills', value: copilot.skills || 0, icon: <ThunderboltOutlined /> },
            { title: '对话 Sessions', value: copilot.sessions, icon: <MessageOutlined /> },
          ]}
          tags={[
            { title: 'MCP 服务器', color: 'blue', items: copilot.mcpServerNames },
            { title: 'Skills (插件命令)', color: 'geekblue', items: copilot.skillNames },
            { title: '已安装插件', color: 'cyan', items: copilot.pluginNames },
          ]}
        />
        <ToolSection
          icon={<CodeOutlined />}
          title="OpenCode"
          color="green"
          stats={[
            { title: 'MCP 服务器', value: opencode.mcpServers, icon: <CloudServerOutlined /> },
            { title: 'Skills (Agents)', value: opencode.agents?.length || 0, icon: <ThunderboltOutlined /> },
            { title: '对话 Sessions', value: opencode.sessions, icon: <MessageOutlined /> },
            { title: '待办事项', value: opencode.todos, icon: <CheckSquareOutlined /> },
          ]}
          tags={[
            { title: 'MCP 服务器', color: 'green', items: opencode.mcpServerNames },
            { title: 'Skills (Agents)', color: 'purple', items: opencode.agents },
            { title: 'Categories', color: 'magenta', items: opencode.categories },
            { title: 'Providers', color: 'orange', items: opencode.providers },
          ]}
        />
        {lark && lark.installed && (
          <ToolSection
            icon={<RobotOutlined />}
            title="飞书 Lark CLI"
            color="volcano"
            stats={[
              { title: '安装状态', value: '已安装', style: { fontSize: 16, color: '#52c41a' } },
              { title: '命令 Skills', value: lark.commandSkills, icon: <ThunderboltOutlined /> },
              { title: '工作流 Skills', value: lark.workflowSkills, icon: <AppstoreOutlined /> },
              { title: '总计', value: lark.totalSkills, icon: <RobotOutlined /> },
            ]}
            tags={[
              { title: '命令 Skills', color: 'blue', items: lark.skills?.filter(s => s.category === 'command').map(s => s.name) || [] },
              { title: '工作流 Skills', color: 'purple', items: lark.skills?.filter(s => s.category === 'workflow').map(s => s.name) || [] },
            ]}
          />
        )}
      </Row>
    </div>
  );
}
