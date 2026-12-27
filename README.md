# CS5222 · 计算机网络与安全

按 TCP/IP 五层组织的中英文学习网站。课程材料来自 Weifa Liang 教授的 CS5222 Computer Networks and Internets 讲义。页码对应 PDF 阅读器页码。单独的安全、移动网络专题可从首页或讲义页进入。期末复习按提供的 2024 年资料编排，自测为配套练习。

## 本地使用

打开 `index.html` 即可浏览笔记。也可在项目目录运行 `python3 -m http.server 3000 --bind 127.0.0.1`。无需安装 npm 依赖。语言、上一次阅读的知识点、视图和收藏保存在当前浏览器。用 Ctrl+K 或 ⌘K 搜索两种语言。

## 讲义

个人使用时，把原始文件按原文件名前的编号放在 `slides/1.pdf` 至 `slides/5.pdf` 和 `slides/7.pdf` 至 `slides/10.pdf`。提供的文件中没有 06。通过 HTTP 打开时，页面检测可用 PDF，并提供页码直达链接。部分阅读器可能从第一页打开，可按笔记标注的页码定位。原 PDF 保留讲义语言。

运行 `python3 bundle.py ../` 生成独立版 `CS5222.html`。加上 `--slides` 还会生成包含原讲义的个人版 `CS5222-offline.zip`，解压整个压缩包后打开其中的 `index.html`。发布公开网站时只发布 HTML、CSS、JS 和 assets 文件夹，保留课程资料在本地。

## 维护

- `course.js` 记录双语笔记、引用、关联知识点和对照表。每个 topic 包括稳定的 ID、层号、讲义编号与页码、复习页码、关联 ID 和四行中英对照。
- `exercises.js` 包含自测题和答题流程。答案下标从 0 开始。
- `app.js` 管理哈希路由、搜索、收藏、讲义跳转和封装演示。直接访问 `#note/http` 或 `#layer/4` 可以定位笔记或层级。
- 运行 `node check.mjs` 核对双语字段、引用范围、关联链接、对照表和题目。
