# XMLRXXX 站点

XMLRXXX 本地小工具集的静态主页，用来展示 MusicSorter、QuantPivot 与 TinyTools 系列工具，并提供版本说明和下载入口。

在线地址：<https://xmlrxxx.github.io/>

## 技术栈

- [Hugo](https://gohugo.io/) v0.173.0（非 extended 版即可）
- 原生 HTML / CSS / JavaScript，无前端框架、无外部字体与第三方脚本
- 构建时自动生成响应式 WebP 截图与缩放后的 WebP 图标

## 本地构建与预览

```bash
# 本地实时预览
hugo server

# 生成静态站点到 public/
hugo --minify --destination public
```

也可以直接双击打开 `public/index.html`：`relativeURLs = true`，在 `file://` 下目录链接、主题切换和首页预览都可以正常工作。

## 目录

- `hugo.toml` — 站点配置、导航菜单、工具顺序
- `data/tools.yaml` — 各工具的版本号、简介、特性、截图、下载链接与文档地址
- `content/` — 各页面内容
- `layouts/` — 模板与局部组件
- `layouts/partials/shot.html`、`layouts/partials/icon.html` — 截图与图标的图片输出组件
- `assets/css/main.css`、`assets/js/main.js` — 样式与交互，构建时自动压缩并加版本哈希
- `assets/images/tools/<slug>/` — 截图与图标原图
- `static/` — `favicon.svg`、`.nojekyll` 等静态文件
- `public/` — 本地构建产物（不提交到 `main`）

## 图片处理

- 截图不直接输出原 PNG：`shot.html` 按原图宽度生成多档 WebP（360–1600px），配合 `srcset`、`sizes` 与固定 `width`/`height`，由浏览器按屏幕宽度和像素密度选图。
- 图标生成 256×256 的 WebP（带透明通道），模板统一通过 `icon.html` 输出，不再保留 `static` 下的图标副本。
- 首页工作台预览图使用 eager 加载，其余截图与缩略图使用 `loading="lazy"`。

## 新增工具

1. 在 `data/tools.yaml` 增加该工具的数据条目，字段与现有工具保持一致。
2. 在 `hugo.toml` 的 `tool_order` 中加入该工具 slug；属于 TinyTools 系列的，再加入 `tiny_order`。
3. 把原图放到 `assets/images/tools/<slug>/`（至少包含 `icon.png` 和截图）。
4. 重新构建。工具列表、首页预览、下载页、关于页和页脚都会自动读取，不需要修改数量文案——页面文案不写死当前工具数量。

## 部署

站点通过 GitHub Pages 的 GitHub Actions 自动发布，仓库为 `XMLRXXX/XMLRXXX.github.io`：

- `main` 分支：Hugo 源码，同时是 Pages 的发布触发源。
- `.github/workflows/pages.yml`：推送 `main` 或手动运行 `workflow_dispatch` 时，自动执行 `hugo --minify --destination public`，并将 `public/` 作为 Pages artifact 部署。
- 无需创建或推送 `gh-pages` 分支；GitHub Pages 来源设置为 GitHub Actions（`build_type=workflow`），站点地址 `https://xmlrxxx.github.io/`。

更新流程：修改源码 → 提交并推送 `main` → Actions 自动构建并部署。