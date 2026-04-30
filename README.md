# 模型前端开发能力比拼

本仓库用于对比不同大模型在前端工程任务中的一次性生成能力。项目以《模型任务比拼 v2》作为统一提示词，让不同模型各自生成同一个单页面应用：`AI Project Command Center`。

目标不是维护一个单一产品，而是保留多份同题实现，便于横向比较模型在需求理解、前端工程化、状态建模、UI 实现、测试覆盖和约束遵循方面的表现。

## 比拼任务

统一任务要求模型实现一个 AI 项目管理工作台，核心约束包括：

- 使用 React、TypeScript、Vite、Tailwind CSS。
- 使用 React Three Fiber、Drei、Recharts、Framer Motion。
- 使用 `useReducer + React Context` 管理状态。
- 本地实现 Mock API，不依赖真实后端、数据库、API Key 或远程私有资源。
- 提供可运行的开发、构建、类型检查和测试命令。
- 实现 Dashboard、统计卡片、3D 健康度模块、图表、筛选、Kanban 看板、任务详情编辑、活动日志、导入导出、持久化等功能。

原始提示词文件位于仓库上级目录：`../模型任务比拼v2.md`。

## 项目结构

```text
ModelCompetition/
  DeepSeekV4Pro/
  GLM5.1/
  Kimi2.6/
  MiniMax2.7/
  Qwen3.6-plus/
  .gitignore
  README.md
```

每个模型目录都是一个独立的前端项目，拥有自己的 `package.json`、`package-lock.json`、Vite 配置、Tailwind 配置、源码和测试。

| 目录 | 说明 |
| --- | --- |
| `DeepSeekV4Pro/` | DeepSeek V4 Pro 的一次生成结果 |
| `GLM5.1/` | GLM 5.1 的一次生成结果 |
| `Kimi2.6/` | Kimi 2.6 的一次生成结果 |
| `MiniMax2.7/` | MiniMax 2.7 的一次生成结果 |
| `Qwen3.6-plus/` | Qwen 3.6 Plus 的一次生成结果 |

## 单个项目运行方式

进入任意模型目录后安装依赖并启动：

```bash
cd Kimi2.6
npm install
npm run dev
```

常用命令：

```bash
npm run dev
npm run build
npm run typecheck
npm test
```

不同子项目的依赖版本可能略有差异，这是各模型一次生成结果的一部分。对比时建议在同样的 Node.js 和 npm 环境下分别执行上述命令。

## 建议评估维度

可以从以下角度记录和比较每个模型的输出质量：

- **可运行性**：`npm install`、`npm run dev`、`npm run build` 是否成功。
- **类型质量**：`npm run typecheck` 是否通过，类型建模是否清晰。
- **测试质量**：`npm test` 是否可执行，测试是否覆盖 reducer、selectors、validation、storage、Mock API 和表单逻辑。
- **需求完整度**：是否完整实现提示词中要求的页面区域、交互、导入导出、保存、重置、筛选和编辑能力。
- **状态边界**：状态流、持久化、Mock API、表单校验和 UI 组件职责是否清楚。
- **数据准确性**：统计卡片、图表、任务筛选、排序、风险状态和进度计算是否正确。
- **UI 产品感**：布局、响应式、视觉层级、可读性、交互反馈和 Tailwind 样式组织是否成熟。
- **约束遵循**：是否避免额外 UI 组件库、真实网络服务、替代技术栈或需求外的大型功能。

## Git 说明

仓库根目录的 `.gitignore` 已忽略各子项目的依赖、构建产物和本地缓存，例如：

- `node_modules/`
- `dist/`
- `*.tsbuildinfo`
- `.env*`
- `.DS_Store`

因此版本库应主要保留源码、配置、测试和 lockfile，构建产物可通过各子项目命令重新生成。
