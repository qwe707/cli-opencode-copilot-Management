import React, { useEffect, useState } from 'react';
import { Tabs, Card, Typography, Button, Input, Table, Tag, Space, Modal, Form, message, Spin, List, Popconfirm, Badge, Statistic } from 'antd';
import { EditOutlined, SaveOutlined, PlusOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import {
  getOpenCodeConfig, saveOpenCodeConfig,
  getOpenCodeMcp, addOpenCodeMcpServer, deleteOpenCodeMcpServer,
  getOpenCodeAgents, saveOpenCodeAgents,
  getOpenCodeProviders,
  getOpenCodeSessions, getOpenCodeMessages, getOpenCodeTodos,
  getLarkSkills,
} from '../services/api';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

function ConfigTab() {
  const [config, setConfig] = useState(null);
  const [editing, setEditing] = useState(false);
  const [raw, setRaw] = useState('');

  useEffect(() => {
    getOpenCodeConfig(true).then(d => { setConfig(d); setRaw(JSON.stringify(d, null, 2)); });
  }, []);

  const handleSave = async () => {
    try {
      const parsed = JSON.parse(raw);
      await saveOpenCodeConfig(parsed);
      setConfig(parsed);
      setEditing(false);
      message.success('配置已保存');
    } catch (e) {
      message.error('JSON 格式错误: ' + e.message);
    }
  };

  if (!config) return <Spin />;

  return (
    <Card title="主配置 (opencode.json)" extra={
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
        <TextArea rows={25} value={raw} onChange={e => setRaw(e.target.value)} style={{ fontFamily: 'monospace', fontSize: 13 }} />
      ) : (
        <pre style={{ fontSize: 13, maxHeight: 600, overflow: 'auto', background: '#fafafa', padding: 16, borderRadius: 8 }}>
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

  const loadMcp = () => getOpenCodeMcp().then(setMcp);
  useEffect(() => { loadMcp(); }, []);

  const handleAdd = async (values) => {
    try {
      const env = {};
      if (values.envVars) {
        values.envVars.split('\n').forEach(line => {
          const [k, ...v] = line.split('=');
          if (k.trim()) env[k.trim()] = v.join('=').trim();
        });
      }
      const config = {
        name: values.name,
        command: values.command.split(',').map(s => s.trim()),
        type: values.type || 'local',
        enabled: true,
        environment: Object.keys(env).length > 0 ? env : undefined,
      };
      await addOpenCodeMcpServer(config);
      message.success(`已添加 ${values.name}`);
      setShowAdd(false);
      form.resetFields();
      loadMcp();
    } catch (e) {
      message.error(e.message);
    }
  };

  const handleDelete = async (name) => {
    await deleteOpenCodeMcpServer(name);
    message.success(`已删除 ${name}`);
    loadMcp();
  };

  if (!mcp) return <Spin />;

  const servers = Object.entries(mcp).map(([name, cfg]) => ({
    key: name, name, ...cfg,
  }));

  return (
    <Card title="MCP 服务器 (opencode.json → mcp)" extra={
      <Button type="primary" icon={<PlusOutlined />} onClick={() => setShowAdd(true)}>添加服务器</Button>
    }>
      <Table dataSource={servers} pagination={false} columns={[
        { title: '名称', dataIndex: 'name', render: v => <Tag color="green">{v}</Tag> },
        { title: '类型', dataIndex: 'type', width: 80 },
        { title: '命令', dataIndex: 'command', render: v => Array.isArray(v) ? v.join(' ') : v },
        {
          title: '环境变量', dataIndex: 'environment',
          render: v => v ? (
            <Space direction="vertical" size={2}>
              {Object.entries(v).map(([k, val]) => (
                <Text key={k} code style={{ fontSize: 11 }}>{k}={val}</Text>
              ))}
            </Space>
          ) : '-',
        },
        { title: '状态', dataIndex: 'enabled', width: 80, render: v => v ? <Badge status="success" text="启用" /> : <Badge status="error" text="禁用" /> },
        {
          title: '操作', width: 80,
          render: (_, r) => (
            <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.name)}>
              <Button danger size="small" icon={<DeleteOutlined />} />
            </Popconfirm>
          ),
        },
      ]} />

      <Modal title="添加 MCP 服务器" open={showAdd} onCancel={() => setShowAdd(false)} onOk={() => form.submit()} width={600}>
        <Form form={form} onFinish={handleAdd} layout="vertical">
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input placeholder="my-mcp-server" />
          </Form.Item>
          <Form.Item name="type" label="类型" initialValue="local">
            <Input />
          </Form.Item>
          <Form.Item name="command" label="命令 (逗号分隔)" rules={[{ required: true }]}>
            <Input placeholder="npx, -y, @some/mcp-package" />
          </Form.Item>
          <Form.Item name="envVars" label="环境变量 (每行一个 KEY=VALUE)">
            <TextArea rows={5} placeholder="DB_HOST=localhost&#10;DB_PORT=5432" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

function AgentsTab() {
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(false);
  const [raw, setRaw] = useState('');

  useEffect(() => {
    getOpenCodeAgents().then(d => { setData(d); setRaw(JSON.stringify(d, null, 2)); });
  }, []);

  const handleSave = async () => {
    try {
      const parsed = JSON.parse(raw);
      await saveOpenCodeAgents(parsed);
      setData(parsed);
      setEditing(false);
      message.success('Agent 配置已保存');
    } catch (e) {
      message.error('JSON 格式错误: ' + e.message);
    }
  };

  if (!data) return <Spin />;

  const agents = Object.entries(data.agents || {}).map(([name, cfg]) => ({ key: name, name, ...cfg }));
  const categories = Object.entries(data.categories || {}).map(([name, cfg]) => ({ key: name, name, ...cfg }));

  return (
    <div>
      <Card title="AI Agents (oh-my-opencode)" style={{ marginBottom: 16 }} extra={
        editing ? (
          <Space>
            <Button onClick={() => setEditing(false)}>取消</Button>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}>保存 JSON</Button>
          </Space>
        ) : (
          <Button icon={<EditOutlined />} onClick={() => setEditing(true)}>编辑 JSON</Button>
        )
      }>
        {editing ? (
          <TextArea rows={20} value={raw} onChange={e => setRaw(e.target.value)} style={{ fontFamily: 'monospace', fontSize: 13 }} />
        ) : (
          <>
            <Title level={5}>Agents</Title>
            <Table dataSource={agents} pagination={false} size="small" columns={[
              { title: '名称', dataIndex: 'name', render: v => <Tag color="purple">{v}</Tag> },
              { title: '模型', dataIndex: 'model' },
              { title: 'Variant', dataIndex: 'variant', render: v => v ? <Tag>{v}</Tag> : '-' },
            ]} />
            <Title level={5} style={{ marginTop: 16 }}>Categories</Title>
            <Table dataSource={categories} pagination={false} size="small" columns={[
              { title: '名称', dataIndex: 'name', render: v => <Tag color="cyan">{v}</Tag> },
              { title: '模型', dataIndex: 'model' },
              { title: 'Variant', dataIndex: 'variant', render: v => v ? <Tag>{v}</Tag> : '-' },
            ]} />
          </>
        )}
      </Card>
    </div>
  );
}

function SessionsTab() {
  const [sessions, setSessions] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOpenCodeSessions().then(setSessions).finally(() => setLoading(false));
  }, []);

  const viewMessages = async (id) => {
    setLoading(true);
    setSelectedId(id);
    const msgs = await getOpenCodeMessages(id, 200);
    setMessages(msgs);
    setLoading(false);
  };

  if (loading && sessions.length === 0) return <Spin />;

  return (
    <div>
      {selectedId ? (
        <Card title={`对话: ${sessions.find(s => s.id === selectedId)?.title || selectedId}`} extra={
          <Button onClick={() => { setSelectedId(null); setMessages([]); }}>返回列表</Button>
        }>
          <List
            size="small"
            loading={loading}
            dataSource={messages}
            renderItem={msg => (
              <List.Item style={{
                background: msg.role === 'user' ? '#f0f7ff' : '#f6ffed',
                padding: '8px 12px', marginBottom: 4, borderRadius: 6,
              }}>
                <div style={{ width: '100%' }}>
                  <Space>
                    <Tag color={msg.role === 'user' ? 'blue' : 'green'}>{msg.role}</Tag>
                    {msg.model && <Text type="secondary" style={{ fontSize: 11 }}>{msg.model}</Text>}
                    <Text type="secondary" style={{ fontSize: 11 }}>
                      {msg.time_created ? new Date(msg.time_created / 1000).toLocaleString() : ''}
                    </Text>
                  </Space>
                  <div style={{ marginTop: 4 }}>
                    <Text style={{ fontSize: 13, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                      {typeof msg.content === 'string' ? msg.content.slice(0, 1000) :
                       Array.isArray(msg.content) ? msg.content.map(c => c.text || c.content || '').join('\n').slice(0, 1000) :
                       JSON.stringify(msg.content)?.slice(0, 1000)}
                    </Text>
                  </div>
                </div>
              </List.Item>
            )}
          />
        </Card>
      ) : (
        <Card title={`对话记录 (${sessions.length} sessions)`}>
          <Table
            dataSource={sessions}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 15 }}
            columns={[
              { title: '标题', dataIndex: 'title', ellipsis: true, width: 250 },
              { title: '目录', dataIndex: 'directory', ellipsis: true, width: 250 },
              { title: '消息数', dataIndex: 'message_count', width: 80, sorter: (a, b) => a.message_count - b.message_count },
              {
                title: '变更', width: 160,
                render: (_, r) => (
                  <Space>
                    {r.summary_additions > 0 && <Text type="success">+{r.summary_additions}</Text>}
                    {r.summary_deletions > 0 && <Text type="danger">-{r.summary_deletions}</Text>}
                    {r.summary_files > 0 && <Text>{r.summary_files} files</Text>}
                  </Space>
                ),
              },
              {
                title: '更新时间', dataIndex: 'time_updated', width: 170,
                render: v => v ? new Date(v / 1000).toLocaleString() : '-',
                sorter: (a, b) => (a.time_updated || 0) - (b.time_updated || 0),
                defaultSortOrder: 'descend',
              },
              {
                title: '操作', width: 80,
                render: (_, r) => (
                  <Button size="small" icon={<EyeOutlined />} onClick={() => viewMessages(r.id)}>查看</Button>
                ),
              },
            ]}
          />
        </Card>
      )}
    </div>
  );
}

function TodosTab() {
  const [todos, setTodos] = useState([]);
  useEffect(() => { getOpenCodeTodos().then(setTodos); }, []);

  const statusColor = { completed: 'green', pending: 'orange', in_progress: 'blue', blocked: 'red' };

  return (
    <Card title={`待办事项 (${todos.length})`}>
      <Table dataSource={todos} rowKey={(_, i) => i} pagination={{ pageSize: 20 }} columns={[
        { title: '内容', dataIndex: 'content', ellipsis: true },
        { title: '状态', dataIndex: 'status', width: 100, render: v => <Tag color={statusColor[v] || 'default'}>{v}</Tag> },
        { title: '优先级', dataIndex: 'priority', width: 80 },
        { title: '创建时间', dataIndex: 'time_created', width: 170, render: v => v ? new Date(v / 1000).toLocaleString() : '-' },
      ]} />
    </Card>
  );
}

function LarkSkillsTab() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLarkSkills().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spin />;
  if (!data) return <div>无法加载飞书 Skills 数据</div>;

  const commandSkills = (data.skills || []).filter(s => s.category === 'command');
  const workflowSkills = (data.skills || []).filter(s => s.category === 'workflow');

  return (
    <div>
      <Card title="飞书 Lark CLI" style={{ marginBottom: 16 }}>
        <Space size="large" wrap>
          <Statistic title="安装状态" value={data.installed ? '✅ 已安装' : '❌ 未安装'} valueStyle={{ fontSize: 16 }} />
          {data.version && <Statistic title="版本" value={data.version} valueStyle={{ fontSize: 14 }} />}
          <Statistic title="命令 Skills" value={data.commandSkills} />
          <Statistic title="工作流 Skills" value={data.workflowSkills} />
          <Statistic title="总计 Skills" value={data.totalSkills} />
        </Space>
        {data.binaryPath && (
          <div style={{ marginTop: 12 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>路径: {data.binaryPath}</Text>
          </div>
        )}
      </Card>

      <Card title={`命令 Skills (${commandSkills.length})`} style={{ marginBottom: 16 }}>
        <Table
          dataSource={commandSkills}
          rowKey="name"
          pagination={false}
          size="small"
          columns={[
            {
              title: 'Skill', dataIndex: 'name', width: 200,
              render: v => <Tag color="blue">{v}</Tag>,
            },
            {
              title: 'CLI 命令', dataIndex: 'command', width: 120,
              render: v => v ? <Text code>lark-cli {v}</Text> : '-',
            },
            { title: '说明', dataIndex: 'description' },
          ]}
        />
      </Card>

      <Card title={`工作流 / 实用 Skills (${workflowSkills.length})`}>
        <Table
          dataSource={workflowSkills}
          rowKey="name"
          pagination={false}
          size="small"
          columns={[
            {
              title: 'Skill', dataIndex: 'name', width: 280,
              render: v => <Tag color="purple">{v}</Tag>,
            },
            { title: '说明', dataIndex: 'description' },
          ]}
        />
      </Card>
    </div>
  );
}

export default function OpenCodePage() {
  return (
    <div>
      <Title level={3}>🔧 OpenCode</Title>
      <Tabs
        defaultActiveKey="config"
        items={[
          { key: 'config', label: '⚙️ 配置', children: <ConfigTab /> },
          { key: 'mcp', label: '🔌 MCP 服务器', children: <McpTab /> },
          { key: 'agents', label: '⚡ Skills / Agents', children: <AgentsTab /> },
          { key: 'lark', label: '🐦 飞书 Skills', children: <LarkSkillsTab /> },
          { key: 'sessions', label: '💬 对话记录', children: <SessionsTab /> },
          { key: 'todos', label: '✅ 待办事项', children: <TodosTab /> },
        ]}
      />
    </div>
  );
}
