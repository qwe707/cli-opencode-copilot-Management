import React, { useState } from 'react';
import { Card, Typography, Button, Upload, Checkbox, Space, Table, Tag, message, Divider, Alert } from 'antd';
import { DownloadOutlined, UploadOutlined, FileTextOutlined } from '@ant-design/icons';
import { exportAll, exportSelective, importPreview, importBundle } from '../services/api';

const { Title, Text, Paragraph } = Typography;

const COPILOT_OPTIONS = [
  { label: '主配置 (config.json)', value: 'config' },
  { label: 'MCP 服务器 (mcp-config.json)', value: 'mcp' },
  { label: 'LSP 配置 (lsp-config.json)', value: 'lsp' },
  { label: 'Instructions (copilot-instructions.md)', value: 'instructions' },
  { label: 'Skills / 插件配置', value: 'skills' },
];

const OPENCODE_OPTIONS = [
  { label: '主配置 (opencode.json) - 含 MCP 和环境变量', value: 'config' },
  { label: 'Skills / Agents (oh-my-opencode)', value: 'agents' },
];

export default function ExportImportPage() {
  const [copilotSelections, setCopilotSelections] = useState(['config', 'mcp', 'lsp', 'instructions', 'skills']);
  const [opencodeSelections, setOpencodeSelections] = useState(['config', 'agents']);
  const [previewData, setPreviewData] = useState(null);
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);

  // Export
  const handleExport = async () => {
    try {
      const data = await exportSelective({
        copilot: copilotSelections,
        opencode: opencodeSelections,
      });
      // Download as file
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cli-config-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      message.success('导出成功！');
    } catch (e) {
      message.error('导出失败: ' + e.message);
    }
  };

  const handleExportAll = async () => {
    try {
      const data = await exportAll();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cli-config-full-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      message.success('全量导出成功！');
    } catch (e) {
      message.error('导出失败: ' + e.message);
    }
  };

  // Import
  const handleFileRead = (file) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const bundle = JSON.parse(e.target.result);
        setImportFile(bundle);
        // Get preview
        const preview = await importPreview(bundle);
        setPreviewData(preview);
      } catch (err) {
        message.error('文件格式错误: ' + err.message);
      }
    };
    reader.readAsText(file);
    return false; // prevent upload
  };

  const handleImport = async () => {
    if (!importFile) return;
    setImporting(true);
    try {
      const result = await importBundle(importFile);
      message.success(`导入成功！已更新 ${result.results?.length || 0} 个文件`);
      setPreviewData(null);
      setImportFile(null);
    } catch (e) {
      message.error('导入失败: ' + e.message);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      <Title level={3}>📦 导出 / 导入</Title>

      {/* Export Section */}
      <Card title="🔽 导出配置" style={{ marginBottom: 16 }}>
        <Alert
          message="导出会将选中的配置文件打包为一个 JSON 文件，方便备份或迁移到其他机器。"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />

        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          <div>
            <Title level={5}>Copilot CLI</Title>
            <Checkbox.Group
              options={COPILOT_OPTIONS}
              value={copilotSelections}
              onChange={setCopilotSelections}
            />
          </div>
          <div>
            <Title level={5}>OpenCode</Title>
            <Checkbox.Group
              options={OPENCODE_OPTIONS}
              value={opencodeSelections}
              onChange={setOpencodeSelections}
            />
          </div>

          <Space>
            <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport} size="large">
              选择性导出
            </Button>
            <Button icon={<DownloadOutlined />} onClick={handleExportAll} size="large">
              全量导出
            </Button>
          </Space>
        </Space>
      </Card>

      {/* Import Section */}
      <Card title="🔼 导入配置">
        <Alert
          message="导入前会自动备份现有配置文件（添加 .bak 时间戳后缀），确保可以回滚。"
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />

        <Upload beforeUpload={handleFileRead} accept=".json" maxCount={1} showUploadList={false}>
          <Button icon={<UploadOutlined />} size="large">选择导出文件 (.json)</Button>
        </Upload>

        {importFile && (
          <div style={{ marginTop: 16 }}>
            <Card size="small" title="导入预览">
              <Paragraph>
                <Text strong>导出时间：</Text> {importFile.exportedAt}
              </Paragraph>
              <Paragraph>
                <Text strong>版本：</Text> {importFile.version}
              </Paragraph>

              {previewData && (
                <Table
                  dataSource={previewData}
                  rowKey="file"
                  pagination={false}
                  columns={[
                    { title: '文件', dataIndex: 'file', render: v => <Text code>{v}</Text> },
                    {
                      title: '当前状态', dataIndex: 'hasCurrentFile',
                      render: v => v ? <Tag color="green">已存在</Tag> : <Tag>不存在</Tag>,
                    },
                    {
                      title: '操作', dataIndex: 'willOverwrite',
                      render: v => v ? <Tag color="orange">覆盖 (自动备份)</Tag> : <Tag color="blue">新建</Tag>,
                    },
                  ]}
                />
              )}

              <div style={{ marginTop: 16 }}>
                <Space>
                  <Button type="primary" danger icon={<UploadOutlined />} loading={importing} onClick={handleImport} size="large">
                    确认导入
                  </Button>
                  <Button onClick={() => { setImportFile(null); setPreviewData(null); }}>取消</Button>
                </Space>
              </div>
            </Card>
          </div>
        )}
      </Card>
    </div>
  );
}
