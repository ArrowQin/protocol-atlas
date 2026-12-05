# 网络协议全景图 · Protocol Atlas

按协议族 × OSI 层次浏览网络协议的可视化知识站，含搜索联想、筛选、关系连线和可交互的数据报格式详解。

## 在线访问

**https://arrowqin.github.io/protocol-atlas/**

由 GitHub Pages 托管，无需后端，打开即可使用。

## 功能

- **全景图**：284 个协议节点、188 条承载关系，按 8 个协议族 × 7 个 OSI 层排布
- **搜索与筛选**：输入即出联想下拉，点击定位并高亮节点；协议族 / 层筛选可叠加
- **协议详解**：75 个详情页，含 231 个可跳转协议（页面 + 别名），数据报字段可点击查看逐项说明
- **深链接**：`/index.html#p=DNS` 直接打开指定协议的详情抽屉；详情页相关协议链接可跳回全景图

## 本地运行

需要 Node.js（无外部依赖）：

```bash
node server.js
# 打开 http://localhost:4173
```

服务同时提供静态资源和 `/api/protocols` 接口。端口可用 `PORT` 环境变量覆盖。

## 项目结构

```
index.html          全景图主页
app.js / styles.css 主页交互与样式
data.js             协议节点、关系、族与层次数据
protocol.css / .js  详情页样式与字段检视器
protocols/
  registry.json     详情页注册表（缩写、文件、族、层、别名）
  pages/*.json      74 个页面定义源（生成器输入）
  *.html            75 个生成后的详情页
api/protocols.json  静态详情映射（构建时生成，供主页 fetch）
server.js           本地开发服务
build-pages.js      页面生成器：JSON → HTML + 静态 API
```

## 重新生成页面

修改 `protocols/pages/*.json` 后运行：

```bash
node build-pages.js
```

会从页面定义重建全部 HTML，并同步更新 `api/protocols.json`。若新增了页面，还需在 `protocols/registry.json` 注册。

## 托管说明

全站为静态文件，可直接部署到 GitHub Pages、Cloudflare Pages 等任意静态托管。所有资源与跳转均使用相对路径，支持部署在子路径（如 `/protocol-atlas/`）。
