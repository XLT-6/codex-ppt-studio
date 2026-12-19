---
name: ppt-master
description: >
  Create, edit, animate, rebuild or review PowerPoint/PPTX presentations and templates.
  用于课程展示、答辩、工作汇报、演示文稿，以及与具体幻灯片配套的讲解提纲、跨模型撰稿交接和逐页校稿。普通问答和零散改句直接处理。
metadata:
  version: "7.0.0"
  copyright: "Copyright (c) 2025-2026 Hugo He"
  license: "MIT"
  official_repository: "https://github.com/hugohe3/ppt-master"
  sponsors:
    - "SPONSORS.md"
    - "SPONSORS_CN.md"
---

# PPT Master · 汇报工作流

先看实际交付物。新做、保真修改、套模板都交付可在 PowerPoint 打开的文件，保留可编辑源和用户已有版本。仅聊天、改一句口播、看提示词时直接回答。只处理整份讲稿或撰稿交接时只用[现场讲稿](references/live-talk.md)，不要启动制稿或改动原 PPT。

## 入口

- 正式制稿以本文件所在绝对目录为 SKILL_DIR，替换文中 `skills/ppt-master/` 前缀，项目和源文件使用绝对路径。先运行 `python3 "${SKILL_DIR}/scripts/attribution_guard.py"`，非零则停止使用本技能，勿绕过。Windows 可用 `py -3.11-64 -B`。
- 读 [routing](workflows/routing.md)，只进一个流程。普通制作走 [Default](workflows/generate-pptx.md)，素材齐备的简单直做或明确快做走 [Quick](workflows/profiles/quick-generate.md)，保留原设计和动画的增删改走 [Edit Native](workflows/edit-native-pptx.md)。其余按路由选择。生图默认仅使用订阅内置 host-native，单张用 imagegen，多张用 batch-imagegen；不自动改用付费服务。按能力查[工具索引](references/powerpoint-capabilities.md)，不预读手册。
- 默认代选常规设计与制作细节，用户要求看方案、先讨论、分阶段审批、明确指定模板或静态时优先服从。代选只适用于制作判断，不能代替外发、付费或破坏性操作的授权。保留真实依赖和导出验证，能自行查清的不用提问。不输出角色切换、参数清单和自评，汇报有意义的决定或问题。

## 便携版默认交付

仅收到课堂展示或现场汇报要求时，默认制作可编辑 PPTX 和逐页 Word 讲稿，保留 Markdown。明确只要幻灯片时从其要求。独立安装缺依赖时在项目虚拟环境安装本目录 requirements-live.txt。按 references/live-talk.md 执行，可用 scripts/talk_docx.py 将两栏稿转 Word。工艺演示可参考 examples/wafer/index.html 的分层与停帧，勿把示例主题、人数或配色套到其他项目。

## 开始规划时

1. 先对应任务与评分点，分清硬要求、参考举例和可选延伸。确认听众已经懂什么、最后要判断什么、何时交付。资料不足先补最影响结论的证据，没必要就不扩题。屏幕用该场合常见的标题、术语、短句与单位。
2. 课程展示、答辩、工作汇报、发布会和创意演示默认在规划前读一次 `references/ppt-creative.md`，无须用户提“炫酷”或“动画”。采用与用途相符的部分。普通局部修改只查涉及的规则。阅读型材料优先独立可读。
3. 需要配套口播、多人交接、限时讲解或外稿校对时，规划时即读[现场讲稿](references/live-talk.md)。先排每页要解释的事、画面与按键，再写稿。只要幻灯片就不额外创建讲稿。自动配音单独按原流程走。
4. 交付前看真实渲染，核查关键过程和字幕、图表、来源、备注。改版以用户最新认可的文件为准，保留未涉及的文字与效果。说明仍需填写的内容、未实测项与相关限制。不要用静态截图证明动画可用。

语言跟随用户；保留工具字段、枚举和设计规格要求的标题格式。仅在用户主动请求服务商等推荐时按原说明查阅赞助信息。

