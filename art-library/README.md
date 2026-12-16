# YHMX 美术资源库

[打开在线资源库](https://yhmx6.github.io/YHMX/art-library/)　·　[设计档案](https://yhmx6.github.io/YHMX/art-library/#archive)　·　[执行标准](https://yhmx6.github.io/YHMX/art-library/#guide)　·　[源码索引](https://yhmx6.github.io/YHMX/art-library/#sources)　·　[GitHub Releases 下载入口](https://github.com/Yhmx6/YHMX/releases/tag/art-v1.0.0)　·　[回到作品集](../README.md)　·　[English](#english)

不下载也能使用在线版。可以先试试[对照海岸环线](https://yhmx6.github.io/YHMX/art-library/#asset/scene-02)、[拉开地层](https://yhmx6.github.io/YHMX/art-library/#asset/slice-02)或[印一张山脊剖面](https://yhmx6.github.io/YHMX/art-library/#asset/print-ridge)。

## 选哪个包

| 文件 | 大小 | 适用场景 |
| --- | ---: | --- |
| `YHMX-Art-Library.zip` | 约 939 MiB | 完整浏览、检索、分层预览、新旧对照、查看设计取舍 |
| `YHMX-Art-Kit.zip` | 约 134 MiB | 直接取用 252 条现行与往期可用素材 |
| `SHA256SUMS.txt` | 校验表 | 核对下载文件是否完整 |

在 `art-v1.0.0` 的 **Assets** 中选择对应 ZIP。GitHub 自动提供的 **Source code** 是网站代码快照，下载美术资源请看上表的文件名。

完整解压后，在文件管理器里打开根目录的 **index.html**。保留 `art-library` 和 `design-archive` 两个文件夹的相对位置。资源库只需浏览器，不需要安装软件。包内说明中如有在线预览链接，以此处的离线打开方式为准。

![美术资源库首页](../docs/images/art-library/home.webp)

## 可以做什么

- **找素材**　按 **/** 搜索名称、用途或编号。先看现行，缺少合适的构图时再切到「往期可用」。默认列表不会混入旧字标、人物稿和已移出的器材。
- **对照设计**　选择海岸环线的底片，点详情里的往期稿，拖动分界线。设计档案中也能按编号、图注和取舍理由查找废案及修订。
- **拆开印样**　八张海报各有三个站点。打开「调节印样」，切换地点和读数，导出 2000 × 2800 的 PNG 或分层 SVG。
- **查看模型**　全景、地层和纸带记录仪共有九份 GLB。支持旋转与缩放，分层场景还可以拉开地层。网站的实时反射、镜片和光照在通用模型里做了近似处理。
- **整理选集**　点素材右上角的加号，在「我的选集」中打包下载，或复制带编号、路径和来源的参考单。选集只在当前浏览器内保存资源编号。

<img width="49%" src="../docs/images/art-library/compare.webp" alt="海岸环线新旧构图对照">
<img width="49%" src="../docs/images/art-library/slice-02.webp" alt="旋转和拆分海岸环线地层">
<img width="100%" src="../docs/images/art-library/poster.webp" alt="山脊剖面印样的站点、日照与分层导出">

## 收录范围

| 分类 | 数量 | 说明 |
| --- | ---: | --- |
| 现行 | 201 | 标识、字体、图标、地形、影像、海报、刻度、纹理、界面、动作与声音 |
| 往期可用 | 51 | 保留不同机位、配色和图形处理的变体 |
| 备用 | 8 | 当前页面没有启用的旧纹理和组件 |
| 历史参考 | 75 | 只用于回看旧版造型与取舍 |

设计档案收录 **447 项方案、2,418 幅独立画面、2,560 条图注和 146 项废案**。公开包提供 15 个可以运行的历史交互稿。四个相机试作只保留图文记录，未附上其可执行模型。原有个人网站与资源库各自保留版本，旧稿界面可能与现行网站有差异。

文件夹按用途编号。完整包附有执行标准、变量表、来源索引和相关代码片段。参考代码的路径对应当时版本，可能依赖其他模块或构建工具。包中不含作者的随记、草稿或浏览器资料。

## 许可与署名

原创程序沿用 [MIT](../LICENSE)。YHMX 有权授权的原创美术、渲染成品、听样与文档正文按 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) 提供。非商业分享或改编时请注明 YHMX、[项目来源](https://github.com/Yhmx6/YHMX)、许可和所做修改。标识、字体与第三方组件详见 [NOTICE.txt](../NOTICE.txt) 及随附的授权文件。

## English

Use the [online Art Library](https://yhmx6.github.io/YHMX/art-library/) or open the [art-v1.0.0 release](https://github.com/Yhmx6/YHMX/releases/tag/art-v1.0.0) and download a named asset. **YHMX-Art-Library.zip** is the full offline viewer. Extract it completely and open the top-level `index.html`, keeping both folders together. Use **YHMX-Art-Kit.zip** for the 252 reusable entries alone. The automatic source-code archives contain the website code.

Explore 335 assets, 447 design studies, 2,418 unique frames and 15 interactive snapshots. Four camera experiments are documented through still images only. Compare artwork by dragging the divider, rotate a terrain model, edit the eight prints, and export a set with reference notes. Look under the standards folder for the style guide, notices and credits. No additional website is required.

Original code uses [MIT](../LICENSE). Original artwork, exported assets, audio samples and editorial content use [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). See [NOTICE.txt](../NOTICE.txt) for attribution and third-party licenses.

## 开发与部署

这个目录保存查看器源代码、[资源索引](catalog.json)、[设计档案索引](archive.json) 和 [基础变量](standards/tokens.json)。原件、档案图及离线分包随 [art-v1.0.0](https://github.com/Yhmx6/YHMX/releases/tag/art-v1.0.0) 发布，避免把大型二进制文件放入 Git 历史。

只查目录时，在仓库根目录运行 `npm run art:find -- 海岸 线稿`。结果会优先列出现行版本，并给出素材链接、关联路径和历史取舍。此命令只读取仓库内的 JSON 索引，无需下载大文件。

构建预览时，在仓库根目录使用 Node.js 22.14+ 与 Python 3.11+。第一次构建会下载完整公开包并校验 [release.json](release.json) 中固定的大小和 SHA-256。随后复用本地缓存。若已有完整公开包，可以通过环境变量 `YHMX_ART_BUNDLE` 传入 ZIP 路径，`YHMX_PYTHON` 可指定 Python 解释器。

```sh
npm ci
npm run art:build
npm run art:serve
```

打开 [本机资源库](http://127.0.0.1:4174/YHMX/art-library/)。`npm run art:check` 复核文件哈希、模型分包、历史引用与隐私边界。安装 Edge 后可运行 `npm run art:test`，或设置 `BROWSER=chrome` 使用 Chrome。离线包不需要安装上述开发工具。

本仓库的 GitHub Pages 先生成并检查原有的访客站，再用 `npm run art:pages` 将校验过的两个目录合并至 `.work/art-pages`。原网站的首页、作者版和随记数据库保持独立。复刻仓库默认仅部署自己的访客站，无需下载资源库。网页版的九份 GLB 从压缩数据按需读取，下载后的文件与原件 SHA-256 一致。发布新素材时同步更新两个索引、发行包版本与校验值。
