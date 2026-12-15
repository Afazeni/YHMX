<a href="https://yhmx6.github.io/YHMX/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/cover.webp">
    <img width="100%" alt="YHMX 个人终端。列车沿海岸环线、赤沙阵列和雪线观测站行驶，点击进入网站。" src="docs/images/route.webp">
  </picture>
</a>

# YHMX · 个人终端

**[打开在线作品集](https://yhmx6.github.io/YHMX/)**　·　[截图与海报](docs/gallery.md)　·　[下载离线版](https://github.com/Yhmx6/YHMX/releases/latest/download/YHMX-public.html)　·　[换成自己的内容](docs/customize.md)　·　[English](README.en.md)

一条铁路线串起三处虚构地景。选中海岸环线，再打开影像记录，就能看到白模里的高架桥出现在海湾上空。转动一台机械地月仪，旁边的月相海报也会换成对应的相位。

这是一个用原生 JavaScript、Three.js 和 Canvas 制作的个人网站。浏览器负责绘制地形、列车、机械结构和印版，发布后只需静态托管。

**仅限非商业用途。** 可以学习代码、制作非商业个人主页、分享符合许可的修改版。禁止将本项目用于模板售卖、付费建站或商业产品。[许可范围与署名](#许可与署名)

## 《沿线》九宫格

<a href="docs/images/stills/nine.webp"><img width="100%" src="docs/images/stills/nine.webp" alt="《沿线》九宫格，三站地形、巡视车、打字机、地月仪、转盘和两张海报"></a>

演示片片尾的九张原图，重新排成一张方形图版。点图可放大，也可以直接看[三站白模与影像对照](docs/gallery.md#三站对照)、[五件机械拆解](docs/gallery.md#机械拆解)或[影片分镜](docs/gallery.md#片头与片尾)。

## 交互截图

<a href="https://yhmx6.github.io/YHMX/#home/map"><img width="49%" src="docs/images/map.webp" alt="全线地形，俯瞰轨道穿过三处地貌"></a>
<a href="https://yhmx6.github.io/YHMX/#projects/rover"><img width="49%" src="docs/images/parts.webp" alt="月面巡视车，拆开前轮、桅杆与太阳翼"></a>

**[全线地形](https://yhmx6.github.io/YHMX/#home/map)**　点一处站名，进入它的白模。按 `C` 拉开地层，按 `G` 回到全线。<br>
**[项目档案](https://yhmx6.github.io/YHMX/#projects/rover)**　转动巡视车，拆下前轮，试着调整转角。五件展品共十五组可拆部件。

<a href="https://yhmx6.github.io/YHMX/#ideas/ridge"><img width="49%" src="docs/images/ridge.webp" alt="山脊剖面，橙红色等高线印在黑色纸面上"></a>
<a href="https://yhmx6.github.io/YHMX/#gallery/coast"><img width="49%" src="docs/images/plate.webp" alt="海岸环线，黄白列车穿过海面上的高架桥"></a>

**[灵感手记](https://yhmx6.github.io/YHMX/#ideas/ridge)**　切换八张动态海报，打开印刷工具，分开查看各色印版，再导出 PNG。<br>
**[影像记录](https://yhmx6.github.io/YHMX/#gallery/coast)**　把海岸画面拆成四层，切换原画与摄影风格图，重新取景并保存相纸。

<a href="docs/images/stills/cutaway.webp"><img width="49%" src="docs/images/stills/cutaway.webp" alt="剖面制图，立体地形下的黄色切面与高差曲线"></a> <a href="docs/images/stills/plates.webp"><img width="49%" src="docs/images/stills/plates.webp" alt="四层空间底片展开，远景和前景分离"></a>

**剖面制图与空间底片**　在首页按 `V`，拖动切线查看地形高差。在影像记录中按同一个键，把远景、标绘、主体和前景分开。

<a href="docs/images/stills/dial-night.webp"><img width="49%" src="docs/images/stills/dial-night.webp" alt="转盘夜间模式，黄色选区停在灵感手记"></a> <a href="docs/images/stills/dial-day.webp"><img width="49%" src="docs/images/stills/dial-day.webp" alt="转盘日间模式，中央地形保持原位"></a>

<a href="docs/images/stills/snow-badge.webp"><img width="32%" src="docs/images/stills/snow-badge.webp" alt="向右拉起雪线观测站的黄色证件"></a> <a href="docs/images/stills/coast-badge.webp"><img width="32%" src="docs/images/stills/coast-badge.webp" alt="海岸环线的蓝色证件与背后的透视字标"></a> <a href="docs/images/stills/array-badge.webp"><img width="32%" src="docs/images/stills/array-badge.webp" alt="赤沙阵列证件与橙红色字标"></a>

按 `T` 打开[转盘](https://yhmx6.github.io/YHMX/#home/dial)，切换明暗，进入「个人档案」。拖一下证件再放手，或点击翻面。滚轮在四个公开栏目之间循环，方向键切换当前作品。手机上可以横滑、双指取景。更多按键与触控操作见站内「设置 → 操作指南」。

## 八张动态海报

<a href="docs/images/stills/prints.webp"><img width="100%" src="docs/images/stills/prints.webp" alt="灵感手记八张海报，从地形拓印到晨昏分界"></a>

[逐张打开海报](docs/gallery.md#八张海报)　·　[看山脊剖面局部](docs/images/stills/ridge-detail.webp)　·　[看晨昏分界拆版](docs/images/stills/separation.webp)

## 本地运行

使用 Node.js 22.14 或更高版本和 npm，在终端执行以下命令。

```sh
git clone https://github.com/Yhmx6/YHMX.git
cd YHMX
npm ci
npm start
```

打开 [127.0.0.1:4173](http://127.0.0.1:4173/)。修改 [site.config.json](site.config.json) 后，停止并重新运行 `npm start`。无需数据库或外部 API 密钥。

| 想做什么 | 怎么做 |
| --- | --- |
| 更换字标、证件、项目和图片 | [个人化指南](docs/customize.md) |
| 发布自己的访客网站 | [GitHub Pages 部署步骤](docs/customize.md#部署到-github-pages) |
| 直接下载可部署文件 | [访客站点 ZIP](https://github.com/Yhmx6/YHMX/releases/latest/download/YHMX-site.zip) |
| 查看场景、模型和动效实现 | [交互设计与代码导览](docs/field-guide.md) |
| 检查构建或贡献代码 | [测试与贡献](CONTRIBUTING.md) |

## 随记留在哪里

按 `J` 打开信息终端。**本地作者版**可以写想法和吐槽，浏览器在当前站点的 IndexedDB 中保存内容。没有账号和云同步。换浏览器、换地址或清理网站数据前，请先用「本机数据」导出备份。备份 JSON 是明文，请放在仓库外。

**在线访客版**没有写入入口，默认公开列表为空。「挑选公开」只生成包含所选记录的单独 HTML 文件，不会自动上传。自动部署只发布 `public/` 目录。[详细说明](docs/customize.md#随记与隐私)

## 许可与署名

本项目公开源码，附带非商业使用限制。它不符合 [OSI 的开放源代码定义](https://opensource.org/osd)。

- 原创代码采用 [PolyForm Noncommercial 1.0.0](LICENSE)。再分发时应随附许可全文或其网址，并保留 [NOTICE.txt](NOTICE.txt) 中的 Required Notice。具体允许的个人及机构用途以许可原文为准。
- 作者有权授权的原创视觉素材和文档采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans)。分享时标明作者 YHMX、[项目出处](https://github.com/Yhmx6/YHMX)、许可和修改情况。三站为虚构地景，摄影风格图像采用 AI 辅助制作。
- YHMX 名称与标志用于标识作者和原始项目。制作个人主页时请替换成自己的标识。Three.js、fflate 和字体保留[各自的许可](NOTICE.txt)。

商业用途需要另行取得相关权利人的授权。

---

<a href="docs/images/stills/last-frame.webp"><img width="100%" src="docs/images/stills/last-frame.webp" alt="《沿线》片尾，九张画面围绕 YHMX 字标，底部保留原片音乐署名"></a>
