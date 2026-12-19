"""Run one bounded wave of subscription-backed Codex image generations."""

import argparse
import concurrent.futures
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from datetime import datetime, timezone
from pathlib import Path
from uuid import UUID, uuid4

from batch import load_plan, status


def timestamp():
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds")


def subscription_environment():
    env = os.environ.copy()
    excluded = {
        "OPENAI_API_KEY", "CODEX_API_KEY", "CODEX_ACCESS_TOKEN",
        "OPENAI_BASE_URL", "CODEX_BASE_URL", "CHATGPT_BASE_URL",
        "OPENAI_IDENTITY_TOKEN_FILE", "OPENAI_FEDERATION_RULE_ID",
    }
    return {key: value for key, value in env.items() if key.upper() not in excluded}


def auth_check(codex, env):
    result = subprocess.run(
        [codex, "login", "status"], env=env, capture_output=True,
        encoding="utf-8", errors="replace", timeout=30,
    )
    if result.returncode or "logged in using chatgpt" not in (
        result.stdout + result.stderr
    ).lower():
        raise ValueError("Sign in to Codex with ChatGPT before running this batch.")


def built_in_prompt(job):
    alpha = "true" if job["transparent"] else "false"
    return (
        "Use only Codex's built-in image_gen.imagegen tool. Make one call for "
        f"one image, with transparent_background={alpha}. Use the attached images as "
        "described in the brief, if there are any. Use the brief below as the image "
        "prompt. If the call fails, report the tool error without retrying. Keep the "
        "tool's original automatically saved file. Do not run commands, call an API "
        "directly, create other files, or generate another variant. Reply with the "
        "saved path if successful.\n\n"
        f"{job.get('style', '')}\n"
        f"IMAGE BRIEF\n{job['prompt']}"
    )


def original_path(codex_home, thread_id, reported_paths):
    if not thread_id:
        return None
    thread_id = str(UUID(thread_id))
    root = codex_home / "generated_images" / thread_id
    formats = {".png", ".jpeg", ".jpg", ".webp"}
    if not root.is_dir():
        return None
    valid = [path.resolve() for path in root.iterdir() if path.is_file()
             and path.suffix.lower() in formats and path.resolve().parent == root.resolve()]
    reported = set(path.resolve() for path in reported_paths)
    matches = [path for path in valid if path in reported]
    if len(matches) == 1:
        return matches[0]
    return valid[0] if len(valid) == 1 else None


def generate(codex, env, codex_home, job, workdir, timeout, log_event):
    row = {**job, "process_started_utc": timestamp()}
    started = time.monotonic()
    command = [
        codex, "exec", "--json", "--ephemeral", "--ignore-user-config",
        "--skip-git-repo-check", "--sandbox", "read-only", "--cd", str(workdir),
        "--enable", "image_generation", "--color", "never",
        "-c", 'model_reasoning_effort="low"',
    ]
    for reference in job.get("references", []):
        command += ["--image", reference]
    errors = []
    reported_paths = []
    saw_started = set()
    saw_completed = set()
    message = ""
    with tempfile.TemporaryFile() as stderr:
        with subprocess.Popen(
            [*command, "-"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=stderr,
            env=env, text=True, encoding="utf-8", errors="replace",
        ) as child:
            deadline = threading.Timer(timeout, child.kill)
            deadline.start()
            try:
                try:
                    child.stdin.write(built_in_prompt(job))
                    child.stdin.close()
                except BrokenPipeError:
                    pass
                for line in child.stdout:
                    try:
                        event = json.loads(line)
                    except json.JSONDecodeError:
                        continue
                    kind = event["type"]
                    if kind == "thread.started":
                        row["worker_thread"] = event["thread_id"]
                        log_event({"record_type": "worker_thread", **row})
                    item = event.get("item", {})
                    if kind in ("item.started", "item.completed"):
                        item_type = item.get("type", "")
                        if item_type.replace("_", "").lower() in ("imagegeneration", "imagegenerationcall"):
                            item_id = item.get("id", "")
                            if kind == "item.started":
                                saw_started.add(item_id)
                                row.setdefault("image_started_utc", timestamp())
                            else:
                                saw_completed.add(item_id)
                                row["image_completed_utc"] = timestamp()
                                saved = item.get("saved_path") or item.get("savedPath")
                                if isinstance(saved, str):
                                    reported_paths.append(Path(saved))
                                if item.get("failure"):
                                    errors.append(json.dumps(item["failure"], ensure_ascii=False))
                        if item_type == "agent_message" and kind == "item.completed":
                            message = item.get("text", "")[:500]
                    if kind in ("error", "turn.failed"):
                        error = event.get("message") or event.get("error")
                        if isinstance(error, dict):
                            error = error.get("message")
                        if isinstance(error, str):
                            errors.append(error[:600])
                code = child.wait()
            except BaseException:
                child.kill()
                raise
            finally:
                deadline.cancel()
        end_of_stderr = stderr.seek(0, os.SEEK_END)
        stderr.seek(max(0, end_of_stderr - 1800))
        stderr_tail = stderr.read().decode("utf-8", errors="replace").strip()

    row["process_finished_utc"] = timestamp()
    row["elapsed_seconds"] = round(time.monotonic() - started, 3)
    path = original_path(codex_home, row.get("worker_thread"), reported_paths)
    if path and max(len(saw_started), len(saw_completed)) <= 1:
        row["candidate"] = str(path)
        row["file_written_utc"] = datetime.fromtimestamp(
            path.stat().st_mtime, tz=timezone.utc
        ).isoformat(timespec="milliseconds")
        return row
    detail = " | ".join(errors[-2:]) or message or stderr_tail or f"Codex exited with {code}"
    if "api key" in detail.lower() and not saw_started:
        row["error"] = "Codex did not provide built-in image generation for this worker."
    elif max(len(saw_started), len(saw_completed)) > 1:
        row["error"] = "Worker made multiple image calls. Inspect the reported worker directory."
    else:
        row["error"] = detail.strip()[:600]
    return row


def build_jobs(args, plan, snapshot):
    if args.jobs:
        requested = json.loads(args.jobs.read_text(encoding="utf-8-sig"))
        if not isinstance(requested, list) or not requested:
            raise ValueError("--jobs must contain a nonempty array")
    else:
        requested = [
            {"slot": row["slot"]} for row in snapshot["slots"] if row["state"] == "pending"
        ][:args.queue or args.concurrency]
    if len(requested) > (args.queue or args.concurrency):
        raise ValueError("The wave contains more jobs than allowed")
    jobs = []
    seen = set()
    for entry in requested:
        index = entry.get("slot") if isinstance(entry, dict) else None
        if type(index) is not int or not 1 <= index <= len(plan["slots"]) or index in seen:
            raise ValueError("Each job needs a unique valid slot number")
        seen.add(index)
        state = snapshot["slots"][index - 1]["state"]
        if state not in ("pending", "retry", "blocked"):
            raise ValueError(f"Slot {index} cannot be generated from state {state}")
        slot = plan["slots"][index - 1]
        deps = slot.get("reference_slots", [])
        if any(snapshot["slots"][i-1]["state"] != "accepted" for i in deps):
            raise ValueError(f"Slot {index} needs approved references first")
        prompt = entry.get("prompt", slot["prompt"])
        if not isinstance(prompt, str) or not prompt.strip():
            raise ValueError(f"Slot {index} requires a complete image prompt")
        references = entry.get("references", slot.get("references", []))
        if not isinstance(references, list) or any(
            not isinstance(path, str) or not Path(path).is_absolute() or not Path(path).is_file()
            for path in references
        ):
            raise ValueError(f"Slot {index} references must be existing absolute file paths")
        references = references + [str((args.directory / plan["slots"][i-1]["final"]["file"]).resolve()) for i in deps]
        checks = plan.get("checks", {}) | slot.get("checks", {})
        jobs.append({
            "slot": index, "style": plan.get("style", ""), "prompt": prompt, "references": references,
            "transparent": checks.get("transparent", False),
            "previous_events": len(slot.get("attempts", [])),
        })
    return jobs


def awaiting_review(traces, codex_home, jobs):
    expected = {(job["slot"], job["previous_events"]) for job in jobs}
    found = set()
    for wave in traces.glob("wave-*.jsonl"):
        with wave.open(encoding="utf-8") as handle:
            for line in handle:
                try:
                    row = json.loads(line)
                except json.JSONDecodeError:
                    continue  # An interrupted write can leave a partial last line.
                key = row.get("slot"), row.get("previous_events")
                if key not in expected or key in found:
                    continue
                candidate = row.get("candidate")
                if candidate and Path(candidate).is_file():
                    found.add(key)
                elif row.get("record_type") == "worker_thread":
                    if original_path(codex_home, row["worker_thread"], []):
                        found.add(key)
    return sorted(index for index, _ in found)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--concurrency", type=int, default=5)
    parser.add_argument("--jobs", type=Path, help="JSON array of slot, optional prompt, optional references")
    parser.add_argument("--timeout", type=int, default=480, help="Seconds allowed per worker")
    parser.add_argument("--dry-run", action="store_true", help="List scheduled jobs without starting workers")
    parser.add_argument("--queue", type=int, help="Total ready jobs to run in rolling mode, pausing on any failure")
    args = parser.parse_args()
    if args.queue is not None and args.queue < 1:
        parser.error("queue must be positive")
    try:
        if min(args.concurrency, args.timeout) < 1:
            raise ValueError("Concurrency and timeout must be positive")
        _, plan, limit = load_plan(args.directory)
        jobs = build_jobs(args, plan, status(args.directory, plan, limit))
        if args.dry_run:
            print(json.dumps(jobs, ensure_ascii=False, indent=2))
            return 0
        if not jobs:
            print("No pending slots. Use --jobs for reviewed retry or resumed slots.")
            return 0
        codex = shutil.which("codex")
        if not codex:
            raise ValueError("Codex CLI is missing from PATH")
        env = subscription_environment()
        auth_check(codex, env)
        codex_home = Path(env.get("CODEX_HOME") or Path.home() / ".codex").resolve()
        traces = args.directory / ".generation"
        pending_review = awaiting_review(traces, codex_home, jobs)
        if pending_review:
            raise ValueError(f"Inspect existing candidates before regenerating slots {pending_review}")
        traces.mkdir(exist_ok=True)
        wave = traces / f"wave-{uuid4().hex}.jsonl"
        with tempfile.TemporaryDirectory(prefix="codex-imagegen-") as scratch:
            with wave.open("x", encoding="utf-8", buffering=1) as evidence:
                header = {"type": "wave", "scheduled_utc": timestamp(), "concurrency": args.concurrency,
                          "slots": [job["slot"] for job in jobs]}
                evidence.write(json.dumps(header, ensure_ascii=False) + "\n")
                print(json.dumps({**header, "trace": str(wave.resolve())}, ensure_ascii=False), flush=True)
                lock = threading.Lock()

                def log_event(row):
                    with lock:
                        evidence.write(json.dumps(row, ensure_ascii=False) + "\n")

                with concurrent.futures.ThreadPoolExecutor(max_workers=args.concurrency) as executor:
                    pending = iter(jobs)
                    futures = {}
                    stopped = False
                    while True:
                        while not stopped and len(futures) < args.concurrency:
                            job = next(pending, None)
                            if job is None:
                                break
                            future = executor.submit(generate, codex, env, codex_home, job,
                                                     Path(scratch), args.timeout, log_event)
                            futures[future] = job
                        if not futures:
                            break
                        done, _ = concurrent.futures.wait(futures, return_when=concurrent.futures.FIRST_COMPLETED)
                        for future in done:
                            job = futures.pop(future)
                            try:
                                row = future.result()
                            except (OSError, ValueError, subprocess.SubprocessError) as error:
                                row = {**job, "error": str(error)}
                            if not row.get("candidate"):
                                stopped = True
                            log_event({"record_type": "result", **row})
                            print(json.dumps(row, ensure_ascii=False), flush=True)
                    if stopped:
                        print("Submission paused. Review wave results before resuming.", file=sys.stderr)
                        return 2
        return 0
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        print(error, file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    raise SystemExit(main())
