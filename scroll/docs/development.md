# 山河人间 · 开发说明

## 本机运行

下载整个仓库，在仓库根目录运行下面的命令。只看长卷需要 Python 3.9 及以上版本和支持 WebGL 2 的浏览器，无需安装 Node.js。

```sh
python3 scroll/serve.py --no-open
```

打开终端显示的地址。macOS 也可以双击 [展开长卷.command](../tools/launchers/展开长卷.command)。以下链接使用默认端口 8763。

- [展全卷](http://127.0.0.1:8763/#shan/all)后，拖动画面横游，用滚轮或双指缩放。右上角的“寻访”可以直接找作品。
- 去[赵州桥](http://127.0.0.1:8763/#shan/zhao)看水涨，去[浔阳江](http://127.0.0.1:8763/#shan/player)试琵琶，去[兰亭](http://127.0.0.1:8763/#shan/shenlong)比一比两个“之”。更多走法见[游卷指南](guide.md)。
- [全卷关系](http://127.0.0.1:8763/#map/pipa)可以查作品之间的联系，[教材清单](http://127.0.0.1:8763/progress.html)可以按册查进度。查看教材原页时，请在浏览器中选取自己有权使用的 PDF。

## 公开版包含什么

四科课本使用自绘书衣，保留册次、书名、原书比例和本机导入。仓库不附教材扫描件或封面裁图。点句入景、试奏和五条器乐听例可用。朗读、逐字跟读和跳转的代码保留，未附朗读音轨和时间表。未配置时朗读入口自动隐藏，听诗文朗读可直接打开[在线版](https://livebook.derekfuture.club/scroll)。

[教材依据](books.md)和[字音与版本](../assets/sound/诗词朗读核对.md)可按篇回查。[人和器物](人和器物·核对范围.md)说明哪些细节有史料依据，哪些属于演绎。

[图像与场景插画](../assets/art/SOURCES.md)、[声音](../assets/sound/SOURCES.md)分别列出出处、加工方式和授权条件。转载前请核对署名和相同方式共享等要求。另见[项目许可](../../LICENSE)、[Three.js](../assets/THREE-LICENSE.txt)、[PDF.js](../src/vendor/pdfjs/NOTICE.txt)、[马善政](../assets/OFL.txt)和[志莽行书](../assets/expanse/OFL-ZhiMangXing.txt)的许可。

## 源码导览

| 要找的内容 | 目录 |
| --- | --- |
| 画卷入口、视角与导航 | [src/core](../src/core/) |
| 诗文、作品和教材页码 | [data/content](../data/content/)、[data/textbooks](../data/textbooks/) |
| 读诗、看画、听曲和全卷关系 | [src/reader](../src/reader/) |
| 场景与地形 | [整卷](../src/expanse/)、[汴京](../src/city/)、[江上](../src/tide/)、[湖心亭](../src/lake/)、[入画](../src/pass/) |
| 课本导入和教材清单 | [src/textbooks](../src/textbooks/)、[src/progress](../src/progress/) |
| 图片、声音和字体 | [assets](../assets/) |
| 构建与检查 | [tools](../tools/)、[tests](../tests/) |

站内链接沿用原地址。[tools/paths.json](../tools/paths.json) 记录网址对应的源码位置，例如 `progress.html` 对应 [src/progress/index.html](../src/progress/index.html)。本地预览请用 `serve.py` 或 LiveBook 开发服务。新增素材时记得核对[网页导出清单](../tools/web_release.py)。

## 制作与验证

从 LiveBook 书桌进入时，在仓库根目录启动开发服务，打开 `/scroll/`。网站构建默认导出此子目录，已单独托管时可在构建前设置 `VITE_SHANHE_URL`。

在仓库根目录运行前四条命令，核对[全卷统计](coverage.md)、教材目录、书桌索引与入口。最后两条分别导出静态网站和单文件随身卷。

```sh
node scroll/tools/check.cjs --coverage
node scroll/tools/catalog.cjs
node tools/build_humanities_index.mjs --check
node --test tests/humanitiesRoute.test.js
python3 scroll/serve.py --build-web /tmp/shanhe-site
node scroll/tools/portable.cjs /tmp/shanhe-offline.html
```

统计或书目变化时，分别用 `node scroll/tools/check.cjs --write-coverage` 和 `node scroll/tools/catalog.cjs --write` 更新生成段。验证交互时，先启动默认本机服务，在装有 Playwright 的环境运行 `node scroll/tests/shan.cjs`。

网页目标目录须为新目录。部署时只上传导出的内容，保留相对路径。分享时请使用实际托管地址。

## 正式站素材

普通开发和构建无需配置。维护正式站时，将 `LIVEBOOK_SCROLL_MEDIA` 指向独立的本机素材根目录。全站构建会按书目读取该目录的 `src/home/folio/covers/<册号>.jpg`，按 `scroll/expanse/recitations.js` 中的时间表读取 `scroll/sound/readings/<篇目>.mp3`。只放入确认可以用于站点的素材，不要把素材目录提交到 Git。这里的路径都相对于素材根目录。

原有的素材目录可以继续用。按新布局存放时，时间表放在 `scroll/src/expanse/recitations.js`，音轨放在 `scroll/assets/sound/readings/`。
