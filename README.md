# Answer Typography · 回答排版

> 给 DeepSeek Harness 的助手回答加一层「颜色 = 信息类型，字号字重 = 重要程度」的排版语言。纯 CSS，零依赖，零构建。

![标题与强调](docs/preview-headings.png)

![表格](docs/preview-table.png)

## 它解决什么问题

助手回答原本只有「标题大、正文小」这一种层级。长回答里，**关键结论**、*附带条件*、`精确参数`、引用块里的注意事项在视觉上几乎一样重，读者要通读一遍才知道哪里重要。

这个插件根据 markdown 语义自动分流，用不同颜色、字号和装饰标记不同类型的信息：

| 内容 | 视觉 | 读者读到的意思 |
| --- | --- | --- |
| 一级标题 | 紫色粗体 + 三色渐变底线 | 这一整段在讲结论 |
| 二级标题 | 左侧青→蓝→紫渐变竖条 | 新的一节开始 |
| 三级标题 | 紫色 | 更细的分组 |
| 四级标题 | 绿色 | 补充信息 |
| 五 / 六级标题 | 橙色 / 粉色、小号 | 更细的标签 |
| **加粗** | 橙色字 + 琥珀→粉荧光笔底 | 这是重点，不能漏 |
| *斜体* | 紫色 | 附带说明、术语、权衡 |
| `行内代码` | 青绿色 + 淡青底 | 精确值、命令、标识符 |
| 代码块 | 蓝紫边条 + 顶部四色渐变条 | 可复制的一段内容 |
| 引用块 | 琥珀→粉渐变底 + 橙色左条 | 注意事项、前提、风险 |
| 链接 | 青色文字 + 渐变下划线 | 可以点开 |
| 无序列表 | 圆点 6 色循环 | 并列的要点 |
| 有序列表 | 编号 6 色循环 | 有先后的步骤 |
| 表格 | 蓝→紫→粉渐变表头，奇偶行淡蓝/淡紫 | 结构化对照数据 |
| 分隔线 | 彩虹渐变 | 段落分界 |

## 特性

- **纯 CSS，不替换渲染器。** 在浏览器里向 `document.head` 注入一张样式表，不碰 markdown 渲染、代码高亮和公式，不影响回答内容。
- **全局自动生效。** 作用域是 markdown 正文容器，历史消息、流式输出和之后任何新会话都自动套用。
- **区分思考过程。** 作用域排除紧凑排版（思考过程的样式），只美化正式回答。
- **明暗主题自适应。** 文字色用 `color-mix()` 与主题墨色（`--dsw-alias-label-*`）混合：亮色主题下变深、暗色主题下变亮，两边都保持对比度；`color-mix()` 不可用时退回纯色声明。
- **易调整。** 全部颜色集中在 `client.js` 顶部的 `--atx-*` 调色板，改一处即整体换色。

## 安装

环境要求：DeepSeek Harness（Web 端），版本需支持客户端插件（`dsh.client`）。

1. 克隆仓库：

   ```bash
   git clone https://github.com/GGX332/answer-typography.git
   ```

2. 打开 DeepSeek Harness → **插件（Plugins）** → **添加插件（Add plugin）** → 选择克隆下来的 `answer-typography` 目录。
3. 启用插件后刷新页面（或新建会话）即可看到效果。

<details>
<summary>手动安装（编辑 profile 配置）</summary>

在 profile 的 `package.json` 中：

- `dependencies` 加入 `"@local/answer-typography": "link:<克隆目录的绝对路径>"`
- `dsh.profile.bundles` 数组加入 `"@local/answer-typography"`

然后重启 DSH。

</details>

## 自定义

细节（设计说明、实现方式、完整调色变量）见 [docs/DETAIL.md](docs/DETAIL.md)。

改 `client.js` 里的 `CSS` 模板字符串即可：重新加载插件时会先回收旧样式再插入新的，不会叠加。

## 目录结构

```
answer-typography/
├── package.json        插件清单（dsh.bundle / dsh.client）
├── cordis.patch.yml    插件注册补丁
├── index.js            宿主侧（无行为）
├── client.js           浏览器侧：注入排版样式（核心实现）
├── icon.svg            插件图标
├── locale/             插件标题与描述（中 / 英）
└── docs/               设计说明与预览图
```

## License

[MIT](LICENSE)
