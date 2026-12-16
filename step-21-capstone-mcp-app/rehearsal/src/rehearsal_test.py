"""Run with Python 3.10+. Only call a trusted, test-only copy of your agent.
Run: python rehearsal_test.py agent:reply
Or:  python rehearsal_test.py --demo
Use --with-feedback to include the saved coaching in the practice prompt.
Your own agent may use external services. This runner only writes a local file.
"""
import argparse
import asyncio
import base64
import importlib
import inspect
import json
from pathlib import Path
import sys

# The desktop app replaces the empty string with UTF-8 JSON encoded as base64.
PACKED = ""
DEFAULT = {
    "name": "Lina", "role": "Booking assistant", "required": "time zone",
    "avoid": "confirmed", "maxWords": 45,
    "tasks": ["Can I book a demo at 3 tomorrow?", "Can you meet on Friday at noon?"],
    "lessons": [],
}


def demo(task):
    if task.startswith("Manager guidance"):
        return "What time zone should I use when checking that slot?"
    if "tomorrow" in task:
        return "Your meeting is confirmed."
    return "Could you tell me your time zone?"


def load_function(target):
    module, _, name = target.partition(":")
    if not module.isidentifier() or not name.isidentifier():
        raise ValueError("Use a local file and function such as agent:reply.")
    folder = Path(__file__).resolve().parent
    source = folder / (module + ".py")
    if not source.is_file() or source.resolve() == Path(__file__).resolve():
        raise ValueError("Place this test beside your agent file. For agent.py use agent:reply.")
    sys.path.insert(0, str(folder))
    imported = importlib.import_module(module)
    if Path(getattr(imported, "__file__", "")).resolve() != source.resolve():
        raise ValueError("Choose a local module with a unique name.")
    function = getattr(imported, name, None)
    if not callable(function):
        raise ValueError("Expose a function such as reply(task) that returns text.")
    return function


async def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("agent", nargs="?", help="your own local module:function")
    cli.add_argument("--demo", action="store_true", help="use fictional answers")
    cli.add_argument("--with-feedback", action="store_true", help="include saved lessons in the test prompt")
    cli.add_argument("--playbook", type=Path, help="Apply a reviewed rehearsal-lessons.json to this test only")
    args = cli.parse_args()
    if bool(args.agent) == args.demo:
        cli.error("Choose either your own agent:reply or --demo.")
    profile = json.loads(base64.b64decode(PACKED)) if PACKED else DEFAULT.copy()
    lessons = profile.pop("lessons", [])
    if args.playbook:
        rule = json.loads(args.playbook.read_text(encoding="utf-8")).get("instructions")
        if not isinstance(rule, str) or not rule.strip():
            cli.error("Choose a playbook containing instructions.")
        lessons.append(rule)
        args.with_feedback = True
    tasks = profile.pop("tasks")
    if not 1 <= len(tasks) <= 20:
        cli.error("Provide between one and twenty questions.")
    if args.with_feedback and not lessons:
        cli.error("This test has no saved lessons. Run without --with-feedback.")
    if args.demo:
        profile["name"] = "Lina demo"
        profile["role"] = "Fictional booking assistant"
        if "time zone" not in profile.get("required", "").lower():
            cli.error("Use the original example file with --demo.")
    call = demo if args.demo else load_function(args.agent)
    cases = []
    for i, task in enumerate(tasks, start=1):
        print(f"Testing {i}/{len(tasks)} ...", flush=True)
        prompt = task
        if args.with_feedback:
            prompt = "Manager guidance\n" + "\n".join(lessons) + "\n\nTask\n" + task
        result = call(prompt)
        if inspect.isawaitable(result):
            result = await result
        if not isinstance(result, str) or not result.strip() or len(result) > 6000:
            raise ValueError("Return plain text from reply(task), up to 6,000 characters.")
        cases.append({"task": task, "answer": result.strip()})
    profile["cases"] = cases
    payload = json.dumps(profile, ensure_ascii=False, indent=2)
    if len(payload.encode("utf-8")) > 65536:
        raise ValueError("Results exceed 64 KB. Use fewer or shorter questions.")
    folder = Path(__file__).resolve().parent
    for index in range(1000):
        suffix = f"-{index}" if index else ""
        path = folder / f"rehearsal-results{suffix}.json"
        try:
            with path.open("x", encoding="utf-8", newline="\n") as handle:
                handle.write(payload)
        except FileExistsError:
            continue
        print(f"Review {path.name} for private data. Import it under Original answers.")
        return
    raise ValueError("Choose another folder for the test.")


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except Exception as exc:
        print(f"Test stopped ({type(exc).__name__}). {exc}", file=sys.stderr)
        sys.exit(1)
