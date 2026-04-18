import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { LARK } from '../utils/paths.js';

const router = Router();

// Known lark-cli skills with descriptions (from lark-cli --help and AI agent skill definitions)
const LARK_SKILLS = [
  { name: 'lark-base', command: 'base', description: '多维表格：建表、字段管理、记录读写、视图配置、公式字段、查找引用' },
  { name: 'lark-calendar', command: 'calendar', description: '日历日程：查看/搜索/创建/更新日程，管理参会人，查询忙闲状态' },
  { name: 'lark-contact', command: 'contact', description: '通讯录：查询组织架构、人员信息，搜索员工（姓名/邮箱/手机号）' },
  { name: 'lark-doc', command: 'docs', description: '云文档：创建/编辑文档，获取/更新内容，上传下载图片和文件，搜索文档' },
  { name: 'lark-drive', command: 'drive', description: '云空间：上传下载文件，创建文件夹，管理文档评论和权限' },
  { name: 'lark-event', command: 'event', description: '事件订阅：WebSocket 实时监听飞书事件（消息、通讯录变更、日历变更等）' },
  { name: 'lark-im', command: 'im', description: '即时通讯：收发消息、搜索聊天记录、管理群聊成员、上传下载文件' },
  { name: 'lark-mail', command: 'mail', description: '邮箱：起草/发送/回复/转发/搜索邮件，管理草稿、文件夹、标签、联系人' },
  { name: 'lark-minutes', command: 'minutes', description: '妙记：获取妙记基础信息（标题、封面、时长）和 AI 产物（总结、待办、章节）' },
  { name: 'lark-sheets', command: 'sheets', description: '电子表格：创建表格、批量读写数据、追加行、查找单元格内容、导出文件' },
  { name: 'lark-task', command: 'task', description: '任务管理：创建待办、查看/更新状态、拆分子任务、组织清单、分配协作' },
  { name: 'lark-vc', command: 'vc', description: '视频会议：查询会议记录、获取会议纪要（总结、待办、章节、逐字稿）' },
  { name: 'lark-wiki', command: 'wiki', description: '知识库：管理知识空间和文档节点，创建/查询空间，组织节点层级结构' },
  { name: 'lark-shared', command: null, description: '共享基础：应用配置初始化、认证登录、身份切换、权限管理' },
  { name: 'lark-openapi-explorer', command: null, description: '原生 OpenAPI 探索：从官方文档库挖掘未经 CLI 封装的原生接口' },
  { name: 'lark-skill-maker', command: null, description: '自定义 Skill：把飞书 API 操作封装成可复用的 Skill' },
  { name: 'lark-whiteboard', command: null, description: '画板：绘制架构图、流程图、思维导图、时序图等可视化图表' },
  { name: 'lark-workflow-meeting-summary', command: null, description: '会议纪要整理：汇总指定时间范围内的会议纪要并生成结构化报告' },
  { name: 'lark-workflow-standup-report', command: null, description: '日程待办摘要：编排日程和任务，生成指定日期的日程与未完成任务摘要' },
];

function detectLarkCli() {
  // Check if lark-cli is installed
  try {
    const dirs = fs.readdirSync(LARK.npmModules);
    const cliDir = dirs.find(d => d.startsWith('.cli-'));
    if (cliDir) {
      const binPath = path.join(LARK.npmModules, cliDir, 'bin', 'lark-cli.exe');
      if (fs.existsSync(binPath)) {
        return { installed: true, path: binPath };
      }
    }
  } catch {}

  // Fallback: try which/where
  try {
    const result = execSync('where lark-cli', { encoding: 'utf-8', timeout: 5000 }).trim();
    if (result) return { installed: true, path: result.split('\n')[0] };
  } catch {}

  return { installed: false, path: null };
}

function getLarkCliVersion(binPath) {
  try {
    const result = execSync(`"${binPath}" --version`, { encoding: 'utf-8', timeout: 5000 }).trim();
    return result;
  } catch {
    return 'unknown';
  }
}

function getLarkAuthStatus(binPath) {
  try {
    const configDir = LARK.configDir;
    if (fs.existsSync(configDir)) {
      const files = fs.readdirSync(configDir);
      return { hasConfig: true, files };
    }
  } catch {}
  return { hasConfig: false, files: [] };
}

router.get('/', (req, res) => {
  try {
    const cli = detectLarkCli();
    const version = cli.installed ? getLarkCliVersion(cli.path) : null;
    const auth = cli.installed ? getLarkAuthStatus(cli.path) : null;

    const skills = LARK_SKILLS.map(s => ({
      ...s,
      category: s.command ? 'command' : 'workflow',
      available: cli.installed,
    }));

    res.json({
      installed: cli.installed,
      binaryPath: cli.path,
      version,
      auth,
      skills,
      totalSkills: skills.length,
      commandSkills: skills.filter(s => s.category === 'command').length,
      workflowSkills: skills.filter(s => s.category === 'workflow').length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
