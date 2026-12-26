# KMP 在线用户帮助文档（user-docs）

**简体中文** | [English](./README.en.md)

独立于前后端代码仓库的 VitePress 多语言用户帮助中心，支持：

- **多语言文档 1:1 镜像**：默认 `zh-CN`（`/`）与 `en-US`（`/en-US/`），切换语言自动停留在对应章节。
- **截图按语言自动切换**：通过全局组件 `<LocaleImage src="模块/图片.png" alt="..." />` 按当前页面语言加载 `docs/public/screenshots/{locale}/...`，缺失时自动回退到 `zh-CN` 避免裂图。
- **Playwright 自动化抓图 + 业务走查**：连接本地测试环境真实演示数据，按语言自动切换界面并截取清晰截图。

## 快速使用

```bash
cd user-docs
pnpm install
```

### 1. 启动本地文档预览

```bash
pnpm run docs:dev
```

### 2. 连接本地测试环境自动生成多语言截图

先复制环境变量模板并填写本地测试环境演示账号（`.env` 已加入 `.gitignore`，切勿提交真实口令）：

```bash
cp .env.example .env
# 编辑 .env 填入 KMP_DOCS_PHONE 和 KMP_DOCS_PASSWORD
```

确保本地前端（默认 `http://127.0.0.1:5555`）与后端服务已启动，执行：

```bash
pnpm run screenshots:capture
```

支持按需过滤语言或场景：

```bash
KMP_DOCS_LOCALES=zh-CN pnpm run screenshots:capture
KMP_DOCS_SCENES=login,attendance-daily pnpm run screenshots:capture
```

### 3. 校验截图完整性并构建静态站点

```bash
pnpm run verify
```

如需部署到主站子路径（例如 `/help/`）：

```bash
DOCS_BASE=/help/ pnpm run docs:build
```
