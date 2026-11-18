"""Scaffold an explainer project from the skill template.

usage: python3 new_project.py <project_dir> [--title "Video title"]
"""

import json
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path

TEMPLATE = Path(__file__).resolve().parent.parent / "template"

args = sys.argv[1:]
if not args:
    sys.exit("usage: new_project.py <project_dir> [--title TITLE]")
project = Path(args[0]).expanduser().resolve()
title = args[args.index("--title") + 1] if "--title" in args else project.name.replace("-", " ").title()
if (project / "scene.js").exists():
    sys.exit(f"new_project: {project} already has a scene.js; refusing to overwrite")
shutil.copytree(TEMPLATE, project, dirs_exist_ok=True)
cfg = json.loads((project / "video.json").read_text())
cfg["title"] = title
(project / "video.json").write_text(json.dumps(cfg, indent=2) + "\n")
(project / "meta.json").write_text(json.dumps({"id": project.name, "name": title, "createdAt": datetime.now(timezone.utc).isoformat()}, indent=2) + "\n")
print(project)
