#!/usr/bin/env python3
"""Heuristic secret checks; report locations/types only, never matched values."""
import argparse
import json
import re
import subprocess
from pathlib import Path

PATTERNS = {
    'GitHub token': re.compile(r'\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b'),
    'AWS access ID': re.compile(r'\b(?:AKIA|ASIA)[A-Z0-9]{16}\b'),
    'API secret token': re.compile(r'\bsk-(?:proj-)?[A-Za-z0-9_-]{24,}\b'),
    'Google API key': re.compile(r'\bAIza[A-Za-z0-9_-]{35}\b'),
    'private key': re.compile(r'-----BEGIN (?:[A-Z0-9]+ )?PRIVATE KEY-----'),
    'credential in URL': re.compile(r'https?://[^\s/:@]+:[^\s/@]{6,}@'),
    'credential assignment': re.compile(r'''(?im)\b[A-Za-z0-9_]*(?:api[_-]?key|access[_-]?token|client[_-]?secret|secret[_-]?(?:access[_-]?)?key|password|passwd)\s*[:=]\s*["']([^"'\r\n]{8,})["']'''),
}
PLACEHOLDERS = re.compile(r'^(?:your[_ -]|example|placeholder|changeme|\$\{|<|\{\{)', re.I)


def findings(data):
    text = data.decode('utf-8', errors='ignore') if isinstance(data, bytes) else data
    results = []
    for kind, pattern in PATTERNS.items():
        for match in pattern.finditer(text):
            if kind == 'credential assignment' and PLACEHOLDERS.search(match.group(1)):
                continue
            results.append((kind, text.count('\n', 0, match.start()) + 1))
    return results


def git(*args):
    return subprocess.check_output(['git', *args])


def scan(history=False):
    results = []
    paths = set(git('ls-files', '-z').decode().split('\0'))
    paths.update(git('ls-files', '--others', '--exclude-standard', '-z').decode().split('\0'))
    count = 0
    for name in sorted(filter(None, paths)):
        path = Path(name)
        if path.is_symlink():
            results.append({'location': name, 'line': 0, 'kind': 'symlink needs manual review; target not read'})
            continue
        if not path.is_file():
            continue
        count += 1
        for kind, line in findings(path.read_bytes()):
            results.append({'location': name, 'line': line, 'kind': kind})
    commits, blobs = [], {}
    if history:
        commits = git('rev-list', '--all').decode().splitlines()
        for commit in commits:
            for entry in git('ls-tree', '-rz', commit).split(b'\0'):
                if not entry:
                    continue
                meta, path = entry.split(b'\t', 1)
                _, object_type, oid = meta.decode().split()
                if object_type == 'blob':
                    blobs.setdefault(oid, (commit, path.decode(errors='replace')))
            for kind, line in findings(git('cat-file', 'commit', commit)):
                results.append({'location': f'commit metadata/message {commit[:12]}', 'line': line, 'kind': kind})
        for oid, (commit, path) in blobs.items():
            for kind, line in findings(git('cat-file', 'blob', oid)):
                results.append({'location': f'{commit[:12]}:{path}', 'line': line, 'kind': kind})
    return {'worktree_files': count, 'commits': len(commits), 'unique_history_blobs': len(blobs), 'findings': results}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--history', action='store_true')
    args = parser.parse_args()
    result = scan(args.history)
    print(json.dumps(result, indent=2, ensure_ascii=True))
    return int(bool(result['findings']))


if __name__ == '__main__':
    raise SystemExit(main())
