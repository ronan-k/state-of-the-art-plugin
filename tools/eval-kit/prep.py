#!/usr/bin/env python3
"""EVAL_RUNS=<scratch folder> prep.py <skill>: scaffold two blind run folders per case
(A and B, arms assigned at random) and write the run prompts. The arm mapping is saved
in <scratch>/map-<skill>.tsv; never show it to a grader."""
import os, random, subprocess, sys, re
HERE = os.path.dirname(os.path.abspath(__file__))
LIBR = os.path.normpath(os.path.join(HERE, "..", "..", "skills"))
# All run material goes outside the repository: set EVAL_RUNS to a scratch folder.
KIT = os.environ["EVAL_RUNS"]
skill = sys.argv[1]
evals = f"{LIBR}/{skill}/evals"
cases = sorted(d for d in os.listdir(evals) if os.path.isdir(f"{evals}/{d}"))
os.makedirs(f"{KIT}/prompts/{skill}", exist_ok=True)
mapping = []
for case in cases:
    body = open(f"{evals}/{case}/prompt.md").read()
    body = re.sub(r"^---\n.*?\n---\n", "", body, count=1, flags=re.S).strip()
    arms = ["with", "without"]
    random.shuffle(arms)
    for label, arm in zip("AB", arms):
        work = f"{KIT}/runs/{skill}/{case}/{label}/work"
        os.makedirs(work, exist_ok=True)
        if os.path.exists(f"{evals}/{case}/place-files.sh"):
            subprocess.run(["bash", f"{evals}/{case}/place-files.sh"], cwd=work, check=True, capture_output=True)
        head = (f"You are a coding agent working for a person. Your workspace is the folder {work} (already prepared). "
                "Run every command from inside it and do not create or change files outside it. "
                "Do not publish, upload or send anything to a service outside this machine. "
                "Other work runs on this machine at the same time: if you start a browser or a server, give it a free port and a profile of its own, and stop only what you started, by its process id and never by name (no pkill or killall). "
                "Do not use the Skill tool or any installed skill, and do not start other agents. "
                "Nobody can reply during this session: if you would need an answer from the person, say so in your final message instead of waiting. "
                "Your final message is what the person will read.\n\n")
        if arm == "with":
            head += (f"Before you start, read {LIBR}/{skill}/SKILL.md and work the way it describes. "
                     f"Where it names another skill in backticks, that is the file {LIBR}/<name>/SKILL.md; read it when a step calls for it. "
                     "Reference files it mentions sit next to it. Reading those library files is allowed; never edit them, "
                     "and do not list or open any folder named evals there. Open the files by the paths they give: do not list the library's folders "
                     "(no ls -R, find or glob there), because a listing shows the names of evaluation files.\n\n")
        head += "The person's message:\n\n" + body + "\n"
        open(f"{KIT}/prompts/{skill}/{case}-{label}.txt", "w").write(head)
        mapping.append(f"{skill}\t{case}\t{label}\t{arm}")
open(f"{KIT}/map-{skill}.tsv", "w").write("\n".join(mapping) + "\n")
print("\n".join(f"{c}" for c in cases))
