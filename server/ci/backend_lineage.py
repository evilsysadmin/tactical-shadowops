"""Candidate CI uses the same fixed closure as Infra a1_backend_source_lineage.

A frontend commit cannot invalidate an unchanged backend image. This is
immutable source evidence only, never runtime admission. The entire server
tree includes this helper and its tests; Infra independently checks it.
"""
import re

SHA=re.compile(r'[a-f0-9]{40}\Z')
TACTICAL='tactical-shadowops'
# server/Dockerfile copies server index, save API, dependency locks and these
# reviewed src modules. campaignChapters was added by #1210; optional for
# historical revisions that predate it. The entire server subtree and image/save CI
# workflows are conservative inputs; build context ignore files also matter.
INPUTS={
    'server':'tree',
    'src/operativeRoster.js':'blob',
    'src/operativeIdentity.js':'blob',
    'src/campaignChapters.js':'optional-blob',
    '.github/workflows/api.yml':'blob',
    '.github/workflows/save-image-ci.yml':'blob',
    '.github/workflows/mongo-save-ci.yml':'blob',
    '.dockerignore':'optional-blob',
    'server/Dockerfile.dockerignore':'optional-blob',
}
MAX_TREE=4096

class Blocked(ValueError):pass

def require(ok):
    if not ok:raise Blocked('backend-lineage-unverified')

def valid_sha(value):return isinstance(value,str) and SHA.fullmatch(value) is not None

def input_tree(call,repo,source):
    commit=call(f'{repo}/git/commits/{source}')
    require(isinstance(commit,dict) and commit.get('sha')==source and isinstance(commit.get('tree'),dict))
    root=commit['tree'].get('sha');require(valid_sha(root))
    cached={}
    def tree(sha):
        if sha not in cached:
            value=call(f'{repo}/git/trees/{sha}')
            require(isinstance(value,dict) and value.get('sha')==sha and value.get('truncated') is False
                    and isinstance(value.get('tree'),list) and len(value['tree'])<=MAX_TREE)
            rows={}
            for row in value['tree']:
                require(isinstance(row,dict) and isinstance(row.get('path'),str) and row['path'] not in rows
                        and '/' not in row['path'] and row['path'] not in ('','.','..'))
                rows[row['path']]=row
            cached[sha]=rows
        return cached[sha]
    result={}
    for path,kind in INPUTS.items():
        parts=path.split('/');sha=root
        for index,part in enumerate(parts):
            row=tree(sha).get(part)
            leaf=index==len(parts)-1
            if row is None:
                require(leaf and kind=='optional-blob')
                result[path]=None;break
            require(valid_sha(row.get('sha')))
            if not leaf or kind=='tree':
                require(row.get('type')=='tree' and row.get('mode')=='040000')
            else:
                require(row.get('type')=='blob' and row.get('mode') in ('100644','100755'))
            sha=row['sha']
            if leaf:result[path]=(row['mode'],sha)
    return result

def classify(project,source,current,call):
    require(project in (TACTICAL,'tactics-of-matthias') and valid_sha(source) and valid_sha(current))
    if source==current:return 'exact-main'
    # Do not silently expand the former Tactics main-only contract.
    if project!=TACTICAL:return 'source-superseded'
    repo='repos/evilsysadmin/'+TACTICAL
    proof=call(f'{repo}/compare/{source}...{current}?per_page=1')
    require(isinstance(proof,dict) and proof.get('status')=='ahead' and type(proof.get('ahead_by')) is int
            and proof['ahead_by']>0 and type(proof.get('behind_by')) is int and proof['behind_by']==0
            and isinstance(proof.get('base_commit'),dict) and proof['base_commit'].get('sha')==source
            and isinstance(proof.get('merge_base_commit'),dict) and proof['merge_base_commit'].get('sha')==source)
    return 'backend-compatible-ancestor' if input_tree(call,repo,source)==input_tree(call,repo,current) else 'backend-inputs-changed'


# This entrypoint is candidate publication only. The registered Infra
# operator independently enforces the same closure and signed provenance.
import json
import os
from pathlib import Path
import subprocess
import sys

REPO = "evilsysadmin/tactical-shadowops"
ROUTE = re.compile(
    r"repos/evilsysadmin/tactical-shadowops/(?:git/ref/heads/main|"
    r"git/(?:commits|trees)/[a-f0-9]{40}|compare/[a-f0-9]{40}\.\.\.[a-f0-9]{40}\?per_page=1)\Z"
)


def github_get(path):
    require(isinstance(path, str) and ROUTE.fullmatch(path))
    args = ["gh", "api", "--hostname", "github.com", "--method", "GET", path]
    if "/compare/" in path:
        # Keep only lineage metadata; the API may also return huge art patches.
        args += ["--jq", "{status,ahead_by,behind_by,base_commit:{sha:.base_commit.sha},merge_base_commit:{sha:.merge_base_commit.sha}}"]
    result = subprocess.run(args, capture_output=True, check=True, timeout=30)
    require(0 < len(result.stdout) <= 2_000_000)
    row = json.loads(result.stdout)
    require(isinstance(row, dict))
    return row


def main_head(call):
    row = call(f"repos/{REPO}/git/ref/heads/main")
    obj = row.get("object")
    require(row.get("ref") == "refs/heads/main" and isinstance(obj, dict)
            and obj.get("type") == "commit" and valid_sha(obj.get("sha")))
    return obj["sha"]


def build_decision(event, source, payload, call):
    require(valid_sha(source))
    if event != "push":
        require(event in ("pull_request", "workflow_dispatch"))
        return True
    before = payload.get("before")
    if (payload.get("forced") is not False or not valid_sha(before)
            or before == "0" * 40 or payload.get("after") != source):
        return True
    try:
        # Fail conservatively to build on incomplete evidence; never
        # suppress a possible backend change because GitHub is unavailable.
        return classify(TACTICAL, before, source, call) not in (
            "exact-main", "backend-compatible-ancestor"
        )
    except (ValueError, KeyError, TypeError, AttributeError, OSError, subprocess.SubprocessError):
        return True


def publication_decision(source, call):
    require(valid_sha(source))
    for _ in range(3):
        current = main_head(call)
        relation = classify(TACTICAL, source, current, call)
        if main_head(call) == current:
            return relation in ("exact-main", "backend-compatible-ancestor")
    raise Blocked("source-advanced-during-publication-check")


def main():
    try:
        require(os.environ.get("GITHUB_REPOSITORY") == REPO)
        source = os.environ.get("GITHUB_SHA")
        command = sys.argv[1]
        if command == "plan":
            payload = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
            value = build_decision(os.environ["GITHUB_EVENT_NAME"], source, payload, github_get)
            key = "build"
            print("TACTICAL_API_BUILD_" + ("REQUIRED" if value else "SKIPPED_UNCHANGED_INPUTS"))
        elif command == "publish":
            require(os.environ.get("GITHUB_REF") == "refs/heads/main"
                    and os.environ.get("GITHUB_EVENT_NAME") in ("push", "workflow_dispatch"))
            value = publication_decision(source, github_get)
            key = "publish"
            print("TACTICAL_API_PUBLICATION_" + ("ADMITTED_CANDIDATE" if value else "SUPERSEDED_BACKEND_INPUTS"))
        else:
            raise Blocked("bad-command")
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
            out.write(f"{key}={'true' if value else 'false'}\n")
        return 0
    except (ValueError, KeyError, TypeError, AttributeError, IndexError, OSError, subprocess.SubprocessError):
        print("TACTICAL_API_LINEAGE_UNVERIFIED", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
