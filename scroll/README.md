# 山河人间 · LiveBook

[在线体验](https://livebook.derekfuture.club/scroll) · [全卷关系与教材清单](https://livebook.derekfuture.club/scroll/progress.html) · [回到 LiveBook 书桌](https://livebook.derekfuture.club/)

我把语文、历史、音乐和美术放进了同一幅可以走进去的长卷。

从洨河岸边看赵州桥，点一下“看水涨”，看看四个小桥洞有什么用。再点“赵州桥”里的“关联课本”，三年级语文、七年级历史、八年级语文和高中美术都能在这里找到。

作者为[德里克的 AI 教学实验室](./assets/gzh-qr.jpg)。点全卷右下角的“德里克未来”，或从画中的菜单打开“题记与作者”，可找到公众号和 [LiveBook 源码](https://github.com/derekfuture/livebook)。

## 本机运行

下载整个仓库后，在根目录运行以下命令。只看长卷需要 Python 3.9 及以上版本和支持 WebGL 2 的浏览器，无需安装 Node.js。

```sh
python3 scroll/serve.py --no-open
```

浏览器打开终端显示的地址。默认端口是 8763。

- [展全卷](http://127.0.0.1:8763/#shan/all)后，可拖动画卷或转动滚轮。手机上用一指拖，双指缩放。右上角“寻访”可以直接找作品。
- 去[赵州桥](http://127.0.0.1:8763/#shan/zhao)看水涨，去[浔阳江](http://127.0.0.1:8763/#shan/player)试琵琶，去[兰亭](http://127.0.0.1:8763/#shan/shenlong)比一比两个“之”。
- [全卷关系](http://127.0.0.1:8763/#map/pipa)可以查联系，[教材清单](http://127.0.0.1:8763/progress.html)可以按册查进度。教材原页需要自行在浏览器里选取有权使用的 PDF。
- 从 LiveBook 书桌进入时，在仓库根目录启动开发服务，打开 `/scroll/`。网站构建默认导出此子目录，已单独托管时可在构建前设置 `VITE_SHANHE_URL`。仅把链接发给别人时，请使用实际托管地址，本机地址和随身卷路径无法跨设备访问。

## 公开版包含什么

书桌上的四科课本使用自绘书衣，保留册次、书名、原书比例和本机导入。公开版没有附带教材扫描件或封面裁图。点句入景、试奏和五条器乐听例可用。仓库保留朗读、逐字跟读和跳转的代码。音轨和时间表未附带，未配置的朗读入口会自动隐藏。想听诗文朗读可以直接打开在线版。

[图像来源](art/SOURCES.md)、[场景制作记录](assets/PROMPTS.md)、[声音来源](sound/SOURCES.md)、[字音与版本](sound/诗词朗读核对.md)、[教材依据](books.md)分别记录出处与加工方式。各素材按自身条款使用。转载图片和音频前请核对署名、相同方式共享等条件。另见[项目许可](../LICENSE)、[Three.js](assets/THREE-LICENSE.txt)、[PDF.js](textbooks/pdfjs/NOTICE.txt)和[马善政](assets/OFL.txt)、[志莽行书](expanse/OFL-ZhiMangXing.txt)的许可。

## 正式站素材

普通开发和构建无需配置。维护正式站时，将 `LIVEBOOK_SCROLL_MEDIA` 指向独立的本机素材根目录。全站构建会按书目读取该目录的 `src/home/folio/covers/<册号>.jpg`，按 `scroll/expanse/recitations.js` 中的时间表读取 `scroll/sound/readings/<篇目>.mp3`。只放入确认可以用于站点的素材，不要把素材目录提交到 Git。这里的路径都相对于素材根目录。

## 制作与验证

```sh
node scroll/check.cjs
node tools/build_humanities_index.mjs --check
node --test tests/humanitiesRoute.test.js
python3 scroll/serve.py --build-web /tmp/shanhe-site
node scroll/tools/portable.cjs /tmp/shanhe-offline.html
```

网页目标目录须为新目录。部署只使用导出的内容，保留相对路径。要验证实际交互，另启默认本机服务后用 Playwright 运行 `node scroll/tests/shan.cjs`。参阅[顶层设计](山河人间·顶层设计梳理.md)、[进度与缺口](山河人间·各层进度与缺口.md)和[创作约定](AGENTS.md)。其中指向 previews 的历史演示、录屏与对照图仅存于制作环境。
