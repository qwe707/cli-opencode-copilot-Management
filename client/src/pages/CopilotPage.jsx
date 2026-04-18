import React, { useEffect, useState } from 'react';
import { Tabs, Card, Typography, Button, Input, Table, Tag, Space, Modal, Form, message, Spin, List, Popconfirm } from 'antd';
import { EditOutlined, SaveOutlined, PlusOutlined, DeleteOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons';
import {
  getCopilotConfig, saveCopilotConfig,
  getCopilotMcp, addCopilotMcpServer, deleteCopilotMcpServer,
  getCopilotLsp, saveCopilotLsp,
  getCopilotInstructions, saveCopilotInstructions,
  getCopilotPlugins, getCopilotSkills, getCopilotHistory,
  getCopilotSessions, getCopilotSession,
} from '../services/api';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

function ConfigTab() {
  const [config, setConfig] = useState(null);
  const [editing, setEditing] = useState(false);
  const [raw, setRaw] = useState('');

  useEffect(() => {
    getCopilotConfig().then(d => { setConfig(d); setRaw(JSON.stringify(d, null, 2)); });
  }, []);

  const handleSave = async () => {
    try {
      const parsed = JSON.parse(raw);
      await saveCopilotConfig(parsed);
      setConfig(parsed);
      setEditing(false);
      message.success('配置已保存');
    } catch (e) {
      message.error('JSON 格式错误: ' + e.message);
    }
  };

  if (!config) return <Spin />;

  return (
    <Card title="主配置 (config.json)" extra={
      editing ? (
        <Space>
          <Button onClick={() => setEditing(false)}>取消</Button>
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}>保存</Button>
        </Space>
      ) : (
        <Button icon={<EditOutlined />} onClick={() => setEditing(true)}>编辑</Button>
      )
    }>
      {editing ? (
        <TextArea rows={20} value={raw} onChange={e => setRaw(e.target.value)} style={{ fontFamily: 'monospace', fontSize: 13 }} />
      ) : (
        <pre style={{ fontSize: 13, maxHeight: 500, overflow: 'auto', background: '#fafafa', padding: 16, borderRadius: 8 }}>
          {JSON.stringify(config, null, 2)}
        </pre>
      )}
    </Card>
  );
}

function McpTab() {
  const [mcp, setMcp] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form] = Form.useForm();

  const loadMcp = () => getCopilotMcp().then(setMcp);
  useEffect(() => { loadMcp(); }, []);

  const handleAdd = async (values) => {
    try {
      const config = {
        name: values.name,
        type: values.type || 'local',
        command: values.command,
        args: values.args ? values.args.split(',').map(s => s.trim()) : [],
        tools: ['*'],
      };
      await addCopilotMcpServer(config);
      message.success(`已添加 ${values.name}`);
      setShowAdd(false);
      form.resetFields();
      loadMcp();
    } catch (e) {
      message.error(e.message);
    }
  };

  const handleDelete = async (name) => {
    await deleteCopilotMcpServer(name);
    message.success(`已删除 ${name}`);
    loadMcp();
  };

  if (!mcp) return <Spin />;

  const servers = Object.entries(mcp.mcpServers || {}).map(([name, cfg]) => ({
    key: name, name, ...cfg,
  }));

  return (
    <Card title="MCP 服务器 (mcp-config.json)" extra={
      <Button type="primary" icon={<PlusOutlined />} onClick={() => setShowAdd(true)}>添加服务器</Button>
    }>
      <Table dataSource={servers} pagination={false} columns={[
        { title: '名称', dataIndex: 'name', render: v => <Tag color="blue">{v}</Tag> },
        { title: '类型', dataIndex: 'type', width: 100 },
        { title: '命令', dataIndex: 'command', width: 120 },
        { title: '参数', dataIndex: 'args', render: v => v?.join(' ') },
        { title: 'Tools', dataIndex: 'tools', render: v => v?.join(', ') },
        {
          title: '操作', width: 80,
          render: (_, r) => (
            <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.name)}>
              <Button danger size="small" icon={<DeleteOutlined />} />
            </Popconfirm>
          ),
        },
      ]} />

      <Modal title="添加 MCP 服务器" open={showAdd} onCancel={() => setShowAdd(false)} onOk={() => form.submit()}>
        <Form form={form} onFinish={handleAdd} layout="vertical">
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input placeholder="my-mcp-server" />
          </Form.Item>
          <Form.Item name="type" label="类型" initialValue="local">
            <Input />
          </Form.Item>
          <Form.Item name="command" label="命令" rules={[{ required: true }]}>
            <Input placeholder="npx" />
          </Form.Item>
          <Form.Item name="args" label="参数 (逗号分隔)">
            <Input placeholder="-y, some-mcp-package@latest" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

function InstructionsTab() {
  const [content, setContent] = useState('');
  const [editing, setEditing] = useState(false);
  const [original, setOriginal] = useState('');

  useEffect(() => {
    getCopilotInstructions().then(d => { setContent(d.content); setOriginal(d.content); });
  }, []);

  const handleSave = async () => {
    await saveCopilotInstructions(content);
    setOriginal(content);
    setEditing(false);
    message.success('Instructions 已保存');
  };

  return (
    <Card title="Copilot Instructions (copilot-instructions.md)" extra={
      editing ? (
        <Space>
          <Button onClick={() => { setContent(original); setEditing(false); }}>取消</Button>
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}>保存</Button>
        </Space>
      ) : (
        <Button icon={<EditOutlined />} onClick={() => setEditing(true)}>编辑</Button>
      )
    }>
      <TextArea
        rows={25}
        value={content}
        onChange={e => setContent(e.target.value)}
        readOnly={!editing}
        style={{
          fontFamily: 'monospace', fontSize: 13,
          background: editing ? '#fff' : '#fafafa',
        }}
      />
      <Text type="secondary" style={{ marginTop: 8, display: 'block' }}>
        字符数: {content.length}
      </Text>
    </Card>
  );
}

function SessionsTab() {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCopilotSessions().then(setSessions).finally(() => setLoading(false));
  }, []);

  const viewSession = async (id) => {
    setLoading(true);
    const detail = await getCopilotSession(id);
    setSelectedSession(detail);
    setLoading(false);
  };

  if (loading && sessions.length === 0) return <Spin />;

  return (
    <div>
      {selectedSession ? (
        <Card title={`对话详情: ${selectedSession.id.slice(0, 8)}...`} extra={
          <Button onClick={() => setSelectedSession(null)}>返回列表</Button>
        }>
          {selectedSession.workspace && (
            <Card size="small" title="工作空间" style={{ marginBottom: 16 }}>
              <pre style={{ fontSize: 12 }}>{selectedSession.workspace}</pre>
            </Card>
          )}
          {selectedSession.plan && (
            <Card size="small" title="计划" style={{ marginBottom: 16 }}>
              <pre style={{ fontSize: 12, maxHeight: 200, overflow: 'auto' }}>{selectedSession.plan}</pre>
            </Card>
          )}
          <Card size="small" title={`事件 (${selectedSession.events?.length || 0})`}>
            <List
              size="small"
              dataSource={selectedSession.events || []}
              renderItem={event => (
                <List.Item>
                  <Space>
                    <Tag color={event.type?.includes('user') ? 'green' : event.type?.includes('tool') ? 'orange' : 'blue'}>
                      {event.type}
                    </Tag>
                    <Text ellipsis style={{ maxWidth: 600 }}>
                      {typeof event.content === 'string' ? event.content.slice(0, 200) : JSON.stringify(event.content)?.slice(0, 200)}
                    </Text>
                  </Space>
                </List.Item>
              )}
            />
          </Card>
        </Card>
      ) : (
        <Card title={`对话记录 (${sessions.length} sessions)`}>
          <Table
            dataSource={sessions}
            rowKey="id"
            pagination={{ pageSize: 15 }}
            columns={[
              {
                title: 'Session ID', dataIndex: 'id', width: 320,
                render: v => <Text copyable={{ text: v }}>{v.slice(0, 16)}...</Text>,
              },
              { title: '有对话', dataIndex: 'hasEvents', width: 80, render: v => v ? <Tag color="green">是</Tag> : <Tag>否</Tag> },
              { title: '有计划', dataIndex: 'hasPlan', width: 80, render: v => v ? <Tag color="blue">是</Tag> : <Tag>否</Tag> },
              { title: '大小', dataIndex: 'eventsSize', width: 100, render: v => v ? `${(v / 1024).toFixed(1)} KB` : '-' },
              {
                title: '操作', width: 80,
                render: (_, r) => r.hasEvents && (
                  <Button size="small" icon={<EyeOutlined />} onClick={() => viewSession(r.id)}>查看</Button>
                ),
              },
            ]}
          />
        </Card>
      )}
    </div>
  );
}

function PluginsTab() {
  const [plugins, setPlugins] = useState([]);
  useEffect(() => { getCopilotPlugins().then(setPlugins); }, []);

  return (
    <Card title="已安装插件">
      <Table dataSource={plugins} rowKey="name" pagination={false} columns={[
        { title: '名称', dataIndex: 'name' },
        { title: '版本', dataIndex: 'version' },
        { title: '状态', dataIndex: 'enabled', render: v => v ? <Tag color="green">启用</Tag> : <Tag color="red">禁用</Tag> },
        { title: '来源', dataIndex: 'source', render: v => v?.source },
        { title: '安装时间', dataIndex: 'installed_at', render: v => v?.slice(0, 10) },
      ]} />
    </Card>
  );
}

function SkillsTab() {
  const [skills, setSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCopilotSkills().then(setSkills).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spin />;

  return (
    <div>
      {selectedSkill ? (
        <Card
          title={`Skill: ${selectedSkill.name}`}
          extra={<Button onClick={() => setSelectedSkill(null)}>返回列表</Button>}
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            <Text><strong>所属插件：</strong>{selectedSkill.plugin}</Text>
            <Text><strong>描述：</strong>{selectedSkill.description}</Text>
            <Card size="small" title="Skill 定义文件内容">
              <pre style={{ fontSize: 13, maxHeight: 500, overflow: 'auto', background: '#fafafa', padding: 16, borderRadius: 8, whiteSpace: 'pre-wrap' }}>
                {selectedSkill.content}
              </pre>
            </Card>
          </Space>
        </Card>
      ) : (
        <Card title={`Skills (${skills.length} 个命令)`}>
          <Table dataSource={skills} rowKey="name" pagination={false} columns={[
            { title: '名称', dataIndex: 'name', render: v => <Tag color="geekblue">{v}</Tag> },
            { title: '所属插件', dataIndex: 'plugin', render: v => <Tag color="cyan">{v}</Tag> },
            { title: '描述', dataIndex: 'description', ellipsis: true },
            {
              title: '操作', width: 80,
              render: (_, r) => <Button size="small" icon={<EyeOutlined />} onClick={() => setSelectedSkill(r)}>查看</Button>,
            },
          ]} />
        </Card>
      )}
    </div>
  );
}

function HistoryTab() {
  const [history, setHistory] = useState([]);
  useEffect(() => { getCopilotHistory().then(setHistory); }, []);

  return (
    <Card title={`命令历史 (${history.length} 条)`}>
      <List
        size="small"
        dataSource={history.slice().reverse()}
        renderItem={(cmd, idx) => (
          <List.Item>
            <Text code copyable style={{ fontSize: 13 }}>{cmd}</Text>
          </List.Item>
        )}
      />
    </Card>
  );
}

export default function CopilotPage() {
  return (
    <div>
      <Title level={3}>🤖 GitHub Copilot CLI</Title>
      <Tabs
        defaultActiveKey="config"
        items={[
          { key: 'config', label: '⚙️ 配置', children: <ConfigTab /> },
          { key: 'mcp', label: '🔌 MCP 服务器', children: <McpTab /> },
          { key: 'skills', label: '⚡ Skills', children: <SkillsTab /> },
          { key: 'instructions', label: '📝 Instructions', children: <InstructionsTab /> },
          { key: 'sessions', label: '💬 对话记录', children: <SessionsTab /> },
          { key: 'plugins', label: '🧩 插件', children: <PluginsTab /> },
          { key: 'history', label: '📜 命令历史', children: <HistoryTab /> },
        ]}
      />
    </div>
  );
}
