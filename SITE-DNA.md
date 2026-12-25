# SITE-DNA.md — Obsidian Deal Intelligence（黑曜石机场优惠情报中心）

## 1. 品牌气质与视觉识别

- **定位感受**：专业金融/云基础设施级的「优惠情报终端」，而非廉价优惠券聚合站或机械模板博客。
- **核心隐喻**：黑曜石哑光表面 × 香槟金金属微光 × 3D 浮雕实体优惠券 × 冰川蓝情报数据流 × 翡翠绿核验徽章。
- **差异化模块编排**：首页 11 大模块严格避免单一重复卡片网格——首屏采用非对称情报舱 + 3D 倾斜金属优惠券实体；今日优惠采用双列/三列带锯齿切口券面；排行榜采用分段奖台式阶梯榜单；限时优惠采用时间轴状态带；新人专区采用聚光灯双栏；年付专区采用对比矩阵与折算条形图。

## 2. Design Tokens（CSS Variables）

| Token | 色值 | 用途与对比度规则 |
|---|---|---|
| `--bg-obsidian` | `#090B10` | 全局黑曜石深底 |
| `--bg-surface-1` | `#10141F` | 一级情报面板 / 玻璃底座 |
| `--bg-surface-2` | `#161C2C` | 二级悬浮卡片 / 表格表头 |
| `--bg-surface-3` | `#1E263A` | 交互高亮态 / 代码券槽 |
| `--gold-primary` | `#E3BE76` | 香槟金主强调、3D折扣数字、金属高光 |
| `--gold-bright` | `#F5D99B` | 金属反光高光位 |
| `--gold-muted` | `rgba(227, 190, 118, 0.14)` | 柔和金色光晕与标签底色 |
| `--ice-blue` | `#6CC4FF` | 冰川蓝信息色、链接、数据口径标注 |
| `--emerald` | `#34D399` | 翡翠绿有效状态（仅限 ACTIVE） |
| `--amber` | `#F59E0B` | 待核验状态（PENDING） |
| `--slate-muted` | `#94A3B8` | 未核实/已过期中性态（UNVERIFIED / EXPIRED） |
| `--rose-alert` | `#FB7185` | 已撤销或排除限制警示（克制使用，禁止廉价红色爆炸标签） |
| `--text-primary` | `#E8EDF5` | 银灰白正文（与 `#090B10` 对比度 > 15:1） |
| `--text-secondary` | `#A7B4C9` | 次级说明、日期、来源（对比度 > 8:1） |
| `--border-subtle` | `rgba(232, 237, 245, 0.08)` | 柔化微边框，取代生硬方框与强分割线 |
| `--border-gold` | `rgba(227, 190, 118, 0.28)` | 金属反光边缘 |

## 3. 标志性设计元素

1. **3D 实体优惠券（`.coupon-ticket-3d`）**：左右半圆裁切券槽、虚线撕裂线、香槟金金属光泽渐变、轻微透视倾斜与克制悬浮阴影，支持 `prefers-reduced-motion` 自动降级。
2. **立体折扣数字（`.discount-figure`）**：等宽 `tabular-nums` + 金属线性渐变文字 + 细腻投影，清晰区分「优惠码折扣」与「长周期套餐自有折扣」。
3. **柔和玻璃情报卡（`.glass-panel`）**：`backdrop-filter: blur(14px)` + 1px 顶部高光渐变描边 + 20px 圆角，彻底摒弃尖锐直角与密集网格线。
4. **状态双编码**：所有状态徽章（有效 / 待核验 / 未核实 / 已过期 / 已撤销）同时提供颜色、中文文本与图标符号，不单独依赖颜色传达状态。

## 4. 严禁风格清单

- 禁止红色爆炸促销标签、闪烁角标、假倒计时、虚假库存与伪造在线人数。
- 禁止大量 1px 硬实线表格框与纯白廉价广告横幅。
- 禁止移动端 360px/390px 出现任何横向溢出（宽表格统一包裹 `.table-scroll` 独立滚动容器）。
- 禁止全站所有模块复刻同一种 3 列文章卡布局。

## 5. 排版与字体策略

- 系统优先高性能中文字体栈：`Inter, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif`。
- 优惠码与数据指标等宽字体栈：`"JetBrains Mono", "Cascadia Mono", ui-monospace, SFMono-Regular, Consolas, monospace`，启用 `font-variant-numeric: tabular-nums`。
- 零强制外部阻塞字体请求，优先保障 Core Web Vitals（LCP / CLS / INP）。
