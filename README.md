# Codex PPT Studio

把老师的通知或工作汇报要求直接贴给 Codex。默认交付可编辑 PowerPoint、带放映提示和分工的逐页 Word 讲稿，以及方便继续修改的源文件。

## 第一次用

1. 在 GitHub 点 **Code → Download ZIP**，解压。也可以运行 `gh repo clone XLT-6/codex-ppt-studio`。私有仓库需要先取得访问权限。
2. 在 Codex 打开包含 **AGENTS.md** 的整个文件夹，新建对话。保留隐藏目录 `.agents`。无需安装其他 Skill 或手动点名技能。
3. 粘贴原始要求，附上手头的课件、评分表或可公开资料。首次允许 Codex 在项目里准备 Python 环境。成品在 `outputs/` 下。

例如，直接发下面这段就能开始。

> 《集成电路工艺原理》分组展示。介绍硅片制造的原理、应用、主要设备及生产国、国内外发展现状和挑战。听众是学过这门课的同学和老师，四人讲，20 分钟以内。

只给作业要求也能用。人数、时限和听众有明确规定时一起发，少返工。只想改一页或先讨论，直接说清范围。

## 里面有什么

- [项目入口](AGENTS.md) 和 [PPT Master](.agents/skills/ppt-master/SKILL.md) 负责选题、查证、规划、制作、修改和导出。保留上游 [MIT 许可](.agents/skills/ppt-master/LICENSE)、署名和随附第三方声明。
- [视觉规划](.agents/skills/ppt-master/references/ppt-creative.md) 从讲解目的选择构图、背景、分层和动画。可在本地浏览器打开 [工艺动画示例](.agents/skills/ppt-master/examples/wafer/index.html)，也可查看 [切片](.agents/skills/ppt-master/examples/wafer/cutV.mp4) 和 [平坦化](.agents/skills/ppt-master/examples/wafer/planeV.mp4)。
- [批量生图](.agents/skills/batch-imagegen/SKILL.md) 负责系列素材的风格和验收。内置生图、联网检索和 PowerPoint 实机放映取决于当前环境。缺少能力时需说明替代方式与未实测项。
- [现场讲稿](.agents/skills/ppt-master/references/live-talk.md) 将每页初始画面、按键和口播逐行对应。默认本地完成。有授权且有渠道才交给 Gemini 或 DeepSeek 润色。已有认可稿时默认改动上限 25%，用户指定更严时从其要求。
- 不附带私人课件、同学名单、账号或模型密钥。资料放在本地 inputs/，请勿将个人文件提交到仓库。

## 可选安装与自检

直接打开仓库的方式最稳。想在其他项目使用，可运行 `python install.py` 复制两个技能到当前用户的 `~/.agents/skills/`，然后新开会话。遇到同名不同内容会停止。其他目录不会继承本仓库 AGENTS.md，若未自动触发，点名 `$ppt-master`。更新时可直接打开新版仓库。

建议 Python 3.11 或 3.12，安装依赖需要网络。Windows 在仓库根目录运行

```powershell
py -3.11 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe tools\smoke.py
```

macOS / Linux 用 `python3 -m venv .venv`，后两行的解释器换成 `.venv/bin/python`，路径用正斜杠。自检会在临时目录生成一页原生 PPT 和 Word，检查 SVG、备注、动画点击、讲稿文字与计时，完成即清理。它不测试模型审美或投影设备，正式演示前请在目标电脑试放。
