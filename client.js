/**
 * Answer Typography —— 浏览器侧实现。
 *
 * 只做一件事：往页面里注入一层样式表，给助手回答的 markdown 正文增加
 * “颜色 = 信息类型 / 字号字重 = 重要程度”的视觉层级。
 *
 * 之所以不替换渲染组件：CSS 是纯声明式的，对历史消息、流式输出、之后
 * 任何新会话都自动生效，也不会和 markdown 渲染、代码高亮、KaTeX 冲突。
 */

window.__ModuleLoader__.load({
  id: '@local/answer-typography',
  factory() {
    const STYLE_ID = 'dsh-answer-typography'

    // 作用域说明：
    //   [class*="_markdown_"]  —— markdown 正文容器（CSS Modules，哈希随版本变化，
    //                             但 local 名 markdown 稳定，用子串匹配）
    //   [class*="_markdown_"] 重复一次只是为了抬高特异性，压过组件自带的
    //                             `._markdown_x strong` 这类规则
    //   :not([class*="_compact_"]) —— 排除思考过程的紧凑排版，保留原有的可读性
    const SCOPE =
      '[class*="_markdown_"][class*="_markdown_"]:not([class*="_compact_"])'

    const CSS = `
${SCOPE} {
  --atx-ink: var(--dsw-alias-label-primary, #1b1d29);
  --atx-ink-soft: var(--dsw-alias-label-secondary, #41454f);
  --atx-ink-faint: var(--dsw-alias-label-caption, #8a8f99);
  --atx-line: var(--dsw-alias-border-l2, #e7e9ee);
  --atx-code-bg: var(--dsw-alias-markdown-inline-code, #f5f6f8);

  /* 多彩色板：基础色给背景/边框/装饰用，文字色再用 color-mix 与主题墨色
     混合，保证亮色主题变深、暗色主题变亮，两边都保持对比度 */
  --atx-blue: #3b82f6;
  --atx-indigo: #6366f1;
  --atx-violet: #8b5cf6;
  --atx-purple: #a855f7;
  --atx-fuchsia: #c026d3;
  --atx-pink: #db2777;
  --atx-rose: #e11d48;
  --atx-red: #dc2626;
  --atx-orange: #ea580c;
  --atx-amber: #d97706;
  --atx-yellow: #ca8a04;
  --atx-lime: #65a30d;
  --atx-green: #16a34a;
  --atx-emerald: #059669;
  --atx-teal: #0d9488;
  --atx-cyan: #0891b2;
}

/* ── 一级标题：篇章结论，紫色 + 三色渐变底线 ───────────────────── */
${SCOPE} :where(h1) {
  color: var(--atx-violet);
  color: color-mix(in srgb, var(--atx-violet) 72%, var(--atx-ink));
  font-weight: 750;
  letter-spacing: -0.012em;
  padding-bottom: 10px;
  background-image: linear-gradient(
    90deg,
    var(--atx-violet),
    var(--atx-blue) 42%,
    var(--atx-cyan) 72%,
    transparent 100%
  );
  background-repeat: no-repeat;
  background-size: 100% 3px;
  background-position: left bottom;
}

/* ── 二级标题：分节，左侧青→蓝→紫渐变竖条 ──────────────────────── */
${SCOPE} :where(h2) {
  position: relative;
  padding-left: 15px;
  color: var(--atx-blue);
  color: color-mix(in srgb, var(--atx-blue) 74%, var(--atx-ink));
  font-weight: 650;
}
${SCOPE} :where(h2)::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.18em;
  bottom: 0.18em;
  width: 4px;
  border-radius: 4px;
  background: linear-gradient(
    180deg,
    var(--atx-cyan),
    var(--atx-blue) 50%,
    var(--atx-violet)
  );
}

/* ── 三级标题：紫色小节，弱于 h2 的体量但强于正文 ─────────────── */
${SCOPE} :where(h3) {
  color: var(--atx-violet);
  color: color-mix(in srgb, var(--atx-violet) 70%, var(--atx-ink));
  font-weight: 650;
}

/* ── 四五级标题：绿 / 橙，补充信息 ─────────────────────────────── */
${SCOPE} :where(h4) {
  color: var(--atx-green);
  color: color-mix(in srgb, var(--atx-green) 68%, var(--atx-ink));
  font-weight: 650;
}
${SCOPE} :where(h5) {
  color: var(--atx-orange);
  color: color-mix(in srgb, var(--atx-orange) 68%, var(--atx-ink));
  font-weight: 600;
  letter-spacing: 0.04em;
}
${SCOPE} :where(h6) {
  color: var(--atx-pink);
  color: color-mix(in srgb, var(--atx-pink) 68%, var(--atx-ink));
  font-weight: 600;
  letter-spacing: 0.04em;
}

/* ── 加粗：最重要的信息，琥珀→粉渐变荧光笔底 + 橙色字 ───────────── */
${SCOPE} :where(strong) {
  color: var(--atx-amber);
  color: color-mix(in srgb, var(--atx-amber) 68%, var(--atx-ink));
  font-weight: 650;
  background: rgba(245, 158, 11, 0.13);
  background: linear-gradient(
    90deg,
    rgba(245, 158, 11, 0.16),
    rgba(236, 72, 153, 0.13)
  );
  border-radius: 4px;
  padding: 0 3px;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

/* 标题和表头里的加粗跟随自身颜色，不要变成第二个色块 */
${SCOPE} :where(h1, h2, h3, h4, h5, h6, th) :where(strong) {
  color: inherit;
  background: none;
  padding: 0;
  font-weight: inherit;
}

/* ── 斜体：附带说明 / 术语，紫色 ───────────────────────────────── */
${SCOPE} :where(em) {
  color: var(--atx-purple);
  color: color-mix(in srgb, var(--atx-purple) 70%, var(--atx-ink));
  font-style: italic;
}

/* ── 链接：青色文字 + 渐变下划线 ───────────────────────────────── */
${SCOPE} :where(a) {
  color: var(--atx-cyan);
  color: color-mix(in srgb, var(--atx-cyan) 72%, var(--atx-ink));
  text-decoration: none;
  background-image: linear-gradient(90deg, var(--atx-cyan), var(--atx-violet));
  background-repeat: no-repeat;
  background-size: 100% 1.5px;
  background-position: 0 100%;
  padding-bottom: 1px;
}
${SCOPE} :where(a):hover {
  color: var(--atx-violet);
  color: color-mix(in srgb, var(--atx-violet) 72%, var(--atx-ink));
}

/* ── 行内代码：精确值 / 标识符，青绿色 ─────────────────────────── */
${SCOPE} :not(pre) > code {
  color: var(--atx-teal);
  color: color-mix(in srgb, var(--atx-teal) 68%, var(--atx-ink));
  font-weight: 550;
  background-color: rgba(13, 148, 136, 0.08);
  background-color: color-mix(in srgb, var(--atx-teal) 9%, var(--atx-code-bg));
  border-color: rgba(13, 148, 136, 0.25);
  border-color: color-mix(in srgb, var(--atx-teal) 25%, transparent);
}

/* ── 代码块：顶部四色渐变条，标明“可复制内容” ──────────────────── */
${SCOPE} :where(.md-code-block) {
  position: relative;
  border-left: 3px solid var(--atx-indigo);
  border-left-color: color-mix(in srgb, var(--atx-indigo) 55%, transparent);
  border-radius: var(--dsw-radius-md, 8px);
}
${SCOPE} :where(.md-code-block)::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  border-radius: 2px 2px 0 0;
  background: linear-gradient(
    90deg,
    var(--atx-cyan),
    var(--atx-blue) 35%,
    var(--atx-violet) 65%,
    var(--atx-pink)
  );
  opacity: 0.9;
  pointer-events: none;
}

/* ── 引用块：注意事项 / 前提，琥珀→粉渐变底 ────────────────────── */
${SCOPE} :where(blockquote) {
  margin: 18px 0;
  padding: 10px 16px;
  border-left: 4px solid var(--atx-amber);
  border-radius: var(--dsw-radius-md, 8px);
  background: linear-gradient(
    90deg,
    rgba(245, 158, 11, 0.14),
    rgba(245, 158, 11, 0.05) 55%,
    rgba(236, 72, 153, 0.04)
  );
  color: var(--atx-ink-soft);
}
${SCOPE} :where(blockquote) :where(p) {
  margin: 0;
}
${SCOPE} :where(blockquote) :where(p + p) {
  margin-top: 8px;
}

/* ── 无序列表：圆点按 6 色循环；有序列表：编号按 6 色循环 ───────── */
${SCOPE} :where(ul) > li::marker {
  color: var(--atx-blue);
}
${SCOPE} :where(ul) > li:nth-child(6n+2)::marker {
  color: var(--atx-teal);
}
${SCOPE} :where(ul) > li:nth-child(6n+3)::marker {
  color: var(--atx-amber);
}
${SCOPE} :where(ul) > li:nth-child(6n+4)::marker {
  color: var(--atx-violet);
}
${SCOPE} :where(ul) > li:nth-child(6n+5)::marker {
  color: var(--atx-rose);
}
${SCOPE} :where(ul) > li:nth-child(6n+6)::marker {
  color: var(--atx-green);
}
${SCOPE} :where(ol) > li::marker {
  color: var(--atx-indigo);
  font-weight: 700;
}
${SCOPE} :where(ol) > li:nth-child(6n+2)::marker {
  color: var(--atx-fuchsia);
}
${SCOPE} :where(ol) > li:nth-child(6n+3)::marker {
  color: var(--atx-orange);
}
${SCOPE} :where(ol) > li:nth-child(6n+4)::marker {
  color: var(--atx-cyan);
}
${SCOPE} :where(ol) > li:nth-child(6n+5)::marker {
  color: var(--atx-green);
}
${SCOPE} :where(ol) > li:nth-child(6n+6)::marker {
  color: var(--atx-pink);
}

/* ── 表格：蓝→紫→粉渐变表头，奇偶行淡蓝/淡紫交替，悬停高亮 ────── */
${SCOPE} :where(th) {
  color: var(--atx-ink);
  font-weight: 650;
  background: rgba(99, 102, 241, 0.08);
  background: linear-gradient(
    90deg,
    rgba(59, 130, 246, 0.12),
    rgba(139, 92, 246, 0.11) 55%,
    rgba(236, 72, 153, 0.08)
  );
}
${SCOPE} :where(tbody) > tr:nth-child(odd) > :where(td) {
  background: rgba(59, 130, 246, 0.025);
  background: color-mix(in srgb, var(--atx-blue) 3%, transparent);
}
${SCOPE} :where(tbody) > tr:nth-child(even) > :where(td) {
  background: rgba(139, 92, 246, 0.055);
  background: color-mix(in srgb, var(--atx-violet) 5%, transparent);
}
${SCOPE} :where(tbody) > tr:hover > :where(td) {
  background: rgba(59, 130, 246, 0.09);
  background: color-mix(in srgb, var(--atx-blue) 9%, transparent);
}

/* ── 分隔线：彩虹渐变 ──────────────────────────────────────────── */
${SCOPE} :where(hr) {
  height: 2px;
  border-radius: 2px;
  opacity: 0.75;
  background: linear-gradient(
    90deg,
    transparent,
    var(--atx-cyan),
    var(--atx-violet),
    var(--atx-pink),
    var(--atx-amber),
    transparent
  );
}

/* ── 其它 markdown 元素 ────────────────────────────────────────── */
${SCOPE} :where(mark) {
  color: #3f2a00;
  background: linear-gradient(90deg, #fde68a, #fbcfe8);
  border-radius: 3px;
  padding: 0 2px;
}
${SCOPE} :where(del) {
  color: var(--atx-rose);
  text-decoration: line-through;
}
${SCOPE} :where(ins) {
  color: var(--atx-green);
  text-decoration: underline;
}
${SCOPE} :where(kbd) {
  color: var(--atx-indigo);
  border-color: rgba(99, 102, 241, 0.35);
  background: rgba(99, 102, 241, 0.07);
  border-radius: 4px;
}
${SCOPE} :where(summary) {
  color: var(--atx-violet);
  color: color-mix(in srgb, var(--atx-violet) 72%, var(--atx-ink));
  cursor: pointer;
}
${SCOPE} :where(img) {
  border-radius: 10px;
  box-shadow: 0 0 0 1px var(--atx-line), 0 6px 18px rgba(0, 0, 0, 0.12);
}
${SCOPE} input[type="checkbox"] {
  accent-color: var(--atx-violet);
}
`

    function mount() {
      let el = document.getElementById(STYLE_ID)
      if (!el) {
        el = document.createElement('style')
        el.id = STYLE_ID
        document.head.append(el)
      }
      el.textContent = CSS
      return () => {
        el.remove()
      }
    }

    return {
      apply(ctx) {
        // 插件重载时 effect 会先回收上一份样式，不会叠加多份
        if (typeof ctx.effect === 'function') ctx.effect(mount)
        else mount()
      },
    }
  },
})
