#!/usr/bin/env python3
"""Fail when something private reaches this public repository.

Checks tracked files and any text passed on stdin (PR title and body, commit
messages). Private words are stored as truncated hashes, so none is listed here.
To add one: print(hashlib.sha256(b"word").hexdigest()[:16]).
"""
import hashlib, re, subprocess, sys, unicodedata

DENIED = {
    "549c476c1ded10c8",
    "080fcaaf44b93f09",
    "300cd459e06b1e5b",
    "4313cf4548f4bd2a",
    "8a40ab5ef0a6e760",
    "8a5ab128ba3c80dd",
    "8df56e3913251633",
    "8ffc3b710dd076a2",
    "c2019a34914fe9a9",
    "d250d693c7a1b046",
    "df24c9e2e6f6cccb",
}
PATTERNS = {
    "session or project link": r"claude\.ai/code/(session|project)",
    "internal identifier": r"\b(cmsg|chan|session)_[0-9A-Za-z]{12,}",
    "home folder path": r"/Users/[A-Za-z]|/home/(?!(?:user|dev)/)[a-z]+/",
    # Invented addresses are fine; company names are caught by the word list.
    "personal e-mail address": r"(?i)[\w.+-]+@(gmail|googlemail|outlook|hotmail|yahoo|icloud|protonmail|proton|laposte|wanadoo|orange|free)\.(com|fr|net|me)\b",
}


def problems(name, text):
    # The repository owner's public login is part of every URL, not a leak.
    text = re.sub(r"<!--.*?-->", " ", text, flags=re.S)
    text = re.sub(r"(?i)\bronan-k\b", " ", text)
    for number, line in enumerate(text.splitlines(), 1):
        for label, pattern in PATTERNS.items():
            if re.search(pattern, line):
                yield f"{name}:{number}: {label}"
        plain = unicodedata.normalize("NFKD", line).encode("ascii", "ignore").decode().lower()
        for word in re.findall(r"[a-z]+", plain):
            if hashlib.sha256(word.encode()).hexdigest()[:16] in DENIED:
                yield f"{name}:{number}: private word"


def main():
    found = []
    files = subprocess.run(["git", "ls-files", "-z"], capture_output=True, check=True).stdout
    for path in files.decode().split("\0"):
        if not path:
            continue
        found += problems("path " + path, path)
        try:
            with open(path, encoding="utf-8") as handle:
                found += problems(path, handle.read())
        except (UnicodeDecodeError, OSError):
            continue
    if "--stdin" in sys.argv:
        found += problems("PR text or commit message", sys.stdin.read())
    print("\n".join(found) or "agnostic: ok")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
