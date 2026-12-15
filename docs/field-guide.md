[项目首页](../README.md) · [在线体验](https://yhmx6.github.io/YHMX/) · [个人化指南](customize.md)

# 一条铁路上的六种交互

在首页选海岸环线，再依次打开项目档案、影像和个人档案。三处界面都保留同一个站点。站点决定哪件模型先出场、相机会对准哪里、证件背后的地图和纸张是什么颜色。

## 白模与影像

[![山脊、海湾和台地之间的轨道](images/map.webp)](https://yhmx6.github.io/YHMX/#home/map)

**看列车如何过弯。** [线路](../src/corridor.js) 定义三个站点的位置。[轨道](../src/railway.js) 把弯道转成沿轨道的实际路程，再交给 [车体](../src/architecture/rolling.js) 分别计算转向架的位置。车厢在弯道内侧仍保持长度。首页按 `L` 看线稿，按 `V` 查看高差。

**比较同一座桥的两种画法。** [海岸白模](../src/architecture/coast.js) 与 [高架](../src/architecture/viaduct.js) 使用程序几何。影像记录的 [景深](../src/landscape.js) 则把远景、标绘、主体与前景叠在一起。按 `V` 展开四层，选一片单独查看。海岸的原画用 `B` 切换。

## 拆开机械，印成海报

[![月面巡视车的拆解标注](images/parts.webp)](https://yhmx6.github.io/YHMX/#projects/rover)

**看前轮走过的轨迹。** 在[巡视车](https://yhmx6.github.io/YHMX/#projects/rover)调节转角，跟随画面中的「月面车辙」打开对应印版。[巡视车](../src/models/rover.js)、[轮迹](../src/traction.js) 和 [印刷设置](../src/print-settings.js) 共享参数。光圈与镜头、磁带与信号、地月仪与月相也有对应的实验。

**看同一幅海报如何拆成三版。** 打开[山脊剖面](https://yhmx6.github.io/YHMX/#ideas/ridge)，按空格暂停，按 `C` 拆版。依次按 `1`、`2`、`3` 检查底纸、图形和文字。具体印版在 [printworks.js](../src/printworks.js)，输出逻辑在 [print-export.js](../src/print-export.js)。

## 转盘与证件

<a href="https://yhmx6.github.io/YHMX/#home/dial"><img width="49%" alt="带有地形定位的转盘" src="images/dial.webp"></a>
<a href="https://yhmx6.github.io/YHMX/#home/dial"><img width="49%" alt="海岸站配色的吊牌与挂绳" src="images/badge.webp"></a>

**转动外圈时看中央的三个定位点。** [转盘](../src/terminal.js) 分开计算选中项、指针和地图。按 `T` 打开，拖动切换，按 Enter 进入。明暗开关只改变转盘照明。

**从证件边角斜着拖。** [挂绳](../src/suspension.js) 会带着卡套转动。松开后，卡片的倾角、摆幅和反光逐渐恢复。[证件](../src/profile.js) 和 [织带](../src/weave.js) 分开绘制。点击翻面，再换站点看色彩与地形的变化。

## 打字机与隐私

[![访客端没有随记录入和导出功能](images/reader.webp)](https://yhmx6.github.io/YHMX/#log)

**在本机作者版写一条随记。** [传动机构](../src/models/transport.js) 和 [纸路](../src/models/paper-path.js) 控制滚筒、行车与纸张。[本机数据](../src/journal/local.js) 使用 IndexedDB。公开版打包时移除写入功能，[发行业务](../tools/release.mjs) 只给静态网站装入读者脚本。[发布校验](../tools/pages.mjs) 检查空白记录与文件清单。

## 窄屏

<img src="images/phone.webp" alt="竖屏白模与下部导航" width="32%"> <img src="images/phone-model.webp" alt="竖屏模型和转角尺" width="32%"> <img src="images/phone-ideas.webp" alt="竖屏动态海报与印刷工具" width="32%">

竖屏保留主要操作，次要面板从下方打开。按系统「减少动态效果」偏好或在站内设置中减弱动态。无法创建 WebGL 上下文时，模型使用预渲染的可切换视图。窄屏与横屏测试使用 [63 组窗口尺寸](../tests/sizes.mjs)。

## 从草图到公开版

| 版本 | 改动 |
| --- | --- |
| 1.0 | 个人作品集的首版构图与分区 |
| 2.0 | 建筑白模、地形分层和 YHMX 字标 |
| 2.1 | 三站联动与本机信息终端 |
| 2.2 | 摄影风格影像、机械记录仪和白模材质 |
| 3.0 | 连续地形与列车、五件展品、八张海报，影像页滚轮与主栏目一致 |

本仓库从 3.0 开始。三处景观均为虚构示例，摄影风格画面使用 AI 辅助生成。配色和交互参考工业制图、建筑模型和游戏界面设计，本项目与任何游戏发行方均无隶属或授权关系。
