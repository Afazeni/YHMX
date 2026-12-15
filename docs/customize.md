[返回项目首页](../README.md) · [交互与代码](field-guide.md) · [测试与贡献](../CONTRIBUTING.md)

# 改成自己的作品集

先用默认配置跑通一次，再替换内容。以下命令都在仓库根目录执行。示例使用 Node.js 22.22、npm 和 Chrome。

```sh
npm ci
npm start
```

启动后访问 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。这份本机服务只监听回环地址。编辑配置后用 `Ctrl+C` 停止服务，再运行 `npm start`。入口 HTML 和两枚字标会重新生成，修改它们请从 [页面模板](../src/page.html) 或 [字标生成器](../src/lettering.js) 入手。

## 换署名和项目

编辑 [site.config.json](../site.config.json)。文件里的每一项都会用于公开展示，别把密钥、私人邮箱、随记或本地文件路径写进去。

| 字段 | 显示位置 | 填写方式 |
| --- | --- | --- |
| `name` | 首页、转盘、证件、挂绳、印刷品 | 3–5 个大写英文字母，如 `NOVA` |
| `tagline` / `subtitle` | 首页字标下方 | 中文短标题最多 7 字，副标题最多 30 个字符 |
| `bio` / `interests` | 证件背面与正面 | 一行简介，最多 19 字。三个短标签上限依次为 12、5、4 个字符 |
| `description` | 页面描述 | 最多 108 个字符 |
| `projects` | 五件模型旁的项目标题、介绍与链接 | 保留 `frame`、`tape`、`node`、`rover`、`orbit` 五个键 |
| `gallery` | 影像的无障碍描述 | 按雪线、海岸、赤沙排列，三段文字各不超过 108 个字符 |
| `preferences` | 首次打开时的视差、转盘日间模式、声音 | 布尔值。已保存的浏览器偏好优先，声音仍需浏览器允许播放 |

例如，替换 `projects.rover` 的值。配置只改变内容，保留原来的模型与零件关系。

```json
{
  "title": "观测日志",
  "summary": "把每次观测的日期、天气和星空照片整理到一张图上。",
  "link": "https://example.org/observations"
}
```

标题最多 6 个字符，介绍最多 48 个字符。`link` 填公开 HTTPS 地址后，项目名变为可点开的链接。用空字符串 `""` 关闭链接。发布前记得替换示例地址。字数按字符计，仍要在窄屏查看实际排版。

## 换图

准备一张有权发布的横向 JPEG、PNG、WebP 或 AVIF 图片。把原图留在仓库外。以下命令会覆盖所选站点的主图、远景和缩略图，运行前请保留需要的改动。

```sh
npm run photo -- snow "../photos/summit.jpg"
npm run photo -- coast "../photos/bridge.jpg" "../photos/bridge-background.jpg"
npm run photo -- array "../photos/desert.webp"
```

工具会按照片方向旋正、居中裁剪到 1672 × 941，生成 368 × 207 的缩略图，并重新编码，去掉 EXIF 等元数据。确认图片内容本身也适合公开。查看 `git diff --stat`，更新 `gallery` 中对应的描述。

可选的第二张图用作同机位远景。只提供一张时，前景和远景来自同一张照片。站点的测绘线、景深轮廓和海岸原画仍按示例建筑设计。新照片的地平线不同，可在 [landscape.js](../src/landscape.js) 调整轮廓与图层，在 [scenes.js](../src/scenes.js) 调整窄屏焦点。换图不会自动生成新三维模型。

## 部署到 GitHub Pages

1. Fork 到自己的账号，在 `main` 分支完成个人化修改。把两个 README、`package.json` 和仓库简介里的演示地址改为自己的地址。保留原作者的许可和署名。
2. 在自己仓库的 **Actions** 页确认已启用工作流。打开 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**。
3. 在 **Actions → Publish visitor site → Run workflow** 选择 `main`，运行一次。此后推送到 `main` 会自动构建。首次部署可能需要短暂等待。
4. 从成功的 `deploy` 步骤打开实际网址。用隐私窗口检查首页、`#home/dial`、`#ideas/ridge` 和 `#log`。访客没有输入框，公开随记应为空。

[工作流](../.github/workflows/pages.yml) 只上传通过校验的 `public/`。不要把仓库根目录或整个 `release/` 当作发布目录。其他静态主机可以使用下面两条命令，然后上传 `public/` 内的全部文件并保留目录结构。

```sh
npm run pages
npm run test:pages
```

如果检查报告多余文件，先把它移到仓库外再构建。程序不会替你删除它。[GitHub Pages 官方说明](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 随记与隐私

本机作者页用浏览器的 IndexedDB 保存内容。同一个浏览器资料、同一个来源的用户可以读到这些数据。地址、协议或端口改变后，可能看到另一份存储。隐私窗口关闭、清理网站数据也可能丢失记录。公开托管不会迁移这些数据。

- **私人备份**　使用「本机数据 → 备份到本机」。JSON 包含全部已保存的正文、时间、类型和站点，不含草稿和公开选择。文件未加密，切勿上传到仓库、Issue、部署目录或 Release。
- **单独分享**　使用「挑选公开 → 预览公开版 → 生成公开版」。核对选择后得到一份 HTML，以文件方式分享。修改已经勾选的记录后要重新选择。发送给他人的旧文件不会随之改变。
- **自动部署**　只使用空白访客模板。GitHub Actions 不会从浏览器读取内容，也不会把你的本地 HTML 导出文件同步到网站。

`npm run release` 会生成三份文件。文件名固定，方便脚本调用。

| 输出 | 用途 |
| --- | --- |
| `release/YHMX.html` | 离线作者版。可写随记，独立存储，建议只在本地使用 |
| `release/YHMX-public.html` | 离线访客版。可以直接打开，默认没有随记 |
| `release/YHMX-site.zip` | 静态站点。完整解压后从 `index.html` 打开 |

## 使用范围

代码按 [MIT](../LICENSE) 授权，可以用于商业网站。分发软件副本或实质性部分时请保留 MIT 版权和许可声明。

场景图、预渲染模型图片、海报、截图和文档正文等原创内容按 [CC BY-NC 4.0](../LICENSES/CC-BY-NC-4.0.txt) 授权。非商业分享或改编时，请按 [NOTICE.txt](../NOTICE.txt) 署名、附上许可链接并注明修改。商业部署前请替换这些内容，或另行取得授权。只改站点名称或主图仍可能保留原有的远景、缩略图和模型预览。

请使用自己的品牌标识。第三方字体和程序库按各自的许可使用。
