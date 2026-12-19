# 批次操作

使用 Python 3.9 或更高版本、Pillow 和已使用 ChatGPT 登录的官方 Codex CLI。下例中的 `generate.py` 和 `batch.py` 分别是本技能 `scripts/` 下的脚本，实际调用时传入完整路径。脚本只在指定批次目录写清单及运行记录，生成原图保留在 Codex 自己的生图目录。用 UTF-8 写 JSON 和提示词。

## 计划

`batch.json` 中的 `slots` 顺序就是文件编号，长度等于用户要求的数量。文件名用小写英文、数字和连字符。

```json
{
  "brief": "方形产品照，暖白背景",
  "max_attempts": 3,
  "checks": {"aspect": [1, 1]},
  "slots": [
    {
      "slug": "ceramic-mug",
      "prompt": "单个陶瓷马克杯，暖白背景，左侧柔光，方形产品照。",
      "visual_checks": ["只有一个马克杯", "暖白背景", "无文字"]
    }
  ]
}
```

`checks` 可以共用，也能在每项覆盖。支持 `format`（`PNG`、`JPEG`、`WEBP`）、`exact_size`、`min_size`（[宽, 高]）、`aspect`（[宽, 高]，相对误差 3%）及 `transparent`。透明要求会传给内置工具并检查实际 Alpha，视觉仍需核对边缘和背景。当前文件验收支持静态图。可在单项添加 `references` 数组，使用本地图片的绝对路径，提示词明确每张参考的作用。

## 生成和补跑

```powershell
python -B generate.py "输出目录"
python -B generate.py "输出目录" --concurrency 10
python -B generate.py "输出目录" --concurrency 5 --jobs "特定编号或补跑的计划.json"
```

每次命令执行一组。默认选择清单里的待处理编号，补跑或显式编号用 `--jobs`。其内容是数组，例如 `[{"slot":2,"prompt":"修正后的完整提示词"}]`。省略单项提示词或参考图时继承清单。并发量用参数调节，每组交给脚本的编号数应不超过并发度。当前组结束后处理返回结果，再启动下一组。

工作进程采用官方 `codex exec --json --ephemeral`，使用只读工作目录和单次内置生图调用。启动前检查 ChatGPT 登录，剔除 API Key 及其他覆盖认证来源或 API 地址的变量，沿用订阅认证。脚本通过各工作进程的结构化事件和独立生图目录找原图，父流程统一负责视觉验收和写清单。默认单次工作进程的截止时间为 480 秒。复杂画面可调整。用当前任务持续等待已发出的调用。

生成阶段在 `.generation/wave-*.jsonl` 记录编号、提示词、候选原图、工作进程起止和可获得的生图事件时间。续做前先查看这些记录，验收已返回、但还没有对应结果记录的候选。进程中断且记录只剩开始事件时，先检查该进程的原始输出目录，再判断是否补跑。用实际生图开始与结束事件衡量重叠，进程生命期只作辅助证据。

## 验收和续做

```powershell
python -B batch.py status "输出目录"
python -B batch.py record "输出目录" 1 accepted --source "原图路径" --note "单杯、颜色、构图和无文字均通过"
python -B batch.py record "输出目录" 2 rejected --source "候选原图路径" --note "把手数量与要求不符"
python -B batch.py record "输出目录" 2 accepted --source "重试原图路径" --prompt-file "实际重试提示词.txt" --note "重新检查把手、颜色和构图通过"
```

- 每次真实生图调用记一条结果。提示词与清单一致时可省略 `--prompt-file`。修改过的完整提示词用该参数写入清单。
- `accepted` 在技术判定通过后复制原始文件并更新清单。技术失败记为 `rejected` 并返回 2。路径、磁盘和无效计划等本地错误返回 1，优先修复并复用现有候选。
- 对临时服务错误记为 `transient`，对额度或登录阻塞记为 `blocked`，对不可恢复的单项失败记为 `terminal`。用 `--note` 写实际原因。
- 单个父流程串行记录同一批次。若复制已完成而清单尚未更新，再用同一候选执行 `record` 可复用字节一致的成品。最终再次运行 `status`，`complete: true` 表示全部通过且哈希对应当前文件。

## 参考

- 每张单独调用订阅内置生图，再把原图复制到交付目录。 [OpenAI 官方 imagegen 技能](https://github.com/openai/skills/blob/main/skills/.system/imagegen/SKILL.md)
- Codex 提供可编排的结构化事件和临时工作进程。 [OpenAI Codex 非交互模式](https://learn.chatgpt.com/docs/non-interactive-mode)
- 现有 Codex 内置生图调用没有模型参数，同轮的非并行工具调用由独占锁调度。 [Images 2.6 发布页](https://openai.com/index/introducing-images-2-6/) · [生图参数源码](https://github.com/openai/codex/blob/main/codex-rs/ext/image-generation/src/tool.rs) · [工具调度源码](https://github.com/openai/codex/blob/main/codex-rs/core/src/tools/parallel.rs)
- 调度借鉴 OpenAI 开源 Codex 的有界任务并发，编号和提示词记录借鉴 ComfyUI，独立工作进程模式也有开源实践。 [OpenAI Codex 并发样例](https://github.com/openai/codex/blob/main/codex-rs/skills/src/assets/samples/imagegen/scripts/image_gen.py) · [ComfyUI Save Image](https://docs.comfy.org/built-in-nodes/SaveImage) · [codex-imagegen](https://github.com/pkozubski/codex-imagegen)

## 可选自动调度

清单顶层可写 "style": "统一的色板与光线"。在后续 slot 写 "reference_slots": [1, 2]，编号从 1 开始。先传 references 指定的本地图片，再按数组顺序传入已验收编号的原图。禁止循环引用。缺少前置终稿时 status 显示 waiting_for。固定清单编号、style 和引用关系，换参考图另开批次。一次性变更的引用以 .generation 为准。

- generate.py 批次目录 --dry-run 只显示本轮可调度编号、提示和参考图，不调用生图。空列表仍须查 status。
- 默认每次一组。较多独立任务可用 --concurrency 3 --queue 9，以最多三路滚动处理九个已就绪任务，首个工作进程未返回候选时暂停新提交并收齐在途结果。依赖项在前置图 record 通过后的下一次调度才会运行。退出 2 先查日志。重试或明确恢复用 --jobs。临时错误单独计数，累计三次暂停。
- Windows 使用 py -3.11-64 -B review.py 批次目录 | Set-Content -Encoding utf8 总览.html，保存在本地查看，不对外发送含本地路径的总览。透明素材至少 0.1% 近透明像素，仍需目视检查实际背景。当前仅验收静态素材。
