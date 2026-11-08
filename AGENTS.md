# Project instructions: Anatomy Together

These instructions apply to OpenCode coding tasks throughout this repository.
They are the collaborators' standing request to automatically synchronize,
validate, commit, and push each completed task when the safety checks below pass.
Follow higher-priority instructions and any explicit restrictions in the current
user request. Never treat this standing request as permission to publish
unrelated work.

## Repository and shared branch

- Repository: https://github.com/kadioski/nursing-anatomy
- Remote: `origin`
- Shared branch: `main`
- Work on the existing `main` branch for this workflow. If another branch or a
  detached HEAD is checked out, stop and explain; do not switch branches silently.
- Verify that the existing origin fetch and push URLs identify the repository
  above. Equivalent HTTPS or SSH URLs are acceptable. If they differ, stop.
- Never change Git configuration, the remote, tracking configuration, credentials,
  branch protection, or authentication settings automatically.

## 1. Before every coding task

Run these checks before modifying any project files:

1. Inspect `git status --short --branch`,
   `git status --porcelain=v1 --untracked-files=all`, and `git remote -v`.
   Check the full `git status` when needed to identify an unfinished merge,
   rebase, cherry-pick, or other in-progress Git operation.
2. After verifying origin, run `git fetch origin main` to refresh `origin/main`.
   If fetching fails, stop and report the actual error. Do not continue offline
   and describe the checkout as synchronized.
3. If there are any pre-existing staged, unstaged, or untracked changes, merge
   conflicts, or an unfinished Git operation, stop before editing or pulling.
   List the affected files and explain that their owner must resolve, commit, or
   otherwise handle them. Never discard, stash, stage, or commit that work on the
   user's behalf without a specific instruction.
4. With a clean tree on `main`, inspect
   `git rev-list --left-right --count HEAD...origin/main`. The first count is
   local-only commits; the second is remote-only commits:
   - **Both zero:** already synchronized; continue without an unnecessary pull.
   - **Only remote-only commits:** automatically run
     `git pull --ff-only --no-rebase origin main`. Recheck status and ancestry
     after the pull; continue only if the tree is clean and synchronized.
   - **Both nonzero:** branches have diverged. Stop and explain; never merge or
     rebase a pre-existing divergence automatically.
   - **Only local-only commits:** stop and identify the unpublished commits.
     They predate this task, so automatically pushing them could publish unrelated
     work. Obtain the user's direction first.
5. Record the synchronized starting commit with `git rev-parse HEAD`. Use it to
   distinguish this task's changes and commits from pre-existing history.

A failed command is a blocker, not permission to skip a check. If status changes
between checks, reassess before proceeding. When resuming an interrupted task,
review the recorded baseline and work already performed; do not blindly repeat
completed pulls, edits, commits, or pushes, or mistake documented task edits for
pre-existing work. Fetch again before publishing if remote freshness is uncertain.

## 2. While implementing the task

- Make only the changes required by the current user request. Preserve other
  developers' code and files, including changes discovered during the task.
- Track the exact paths and purpose of this task's edits. If unexpected edits
  appear, stop and explain rather than staging them with your work.
- Never delete another developer's work or rewrite Git history. Do not use
  destructive resets, `git clean`, checkout/restore to discard changes, automatic
  stashing, rebasing, commit amending, force-push, or `--force-with-lease`.
- Do not bypass hooks, signing requirements, repository rules, or required checks.
- Never commit secrets, tokens, credentials, `.env` or `.env.*` files,
  `node_modules/`, `dist/`, `build/`, coverage output, or other generated build
  artifacts. Inspect the actual staged content; `.gitignore` alone is not a
  guarantee, especially for already tracked files. Do not print secret values.

## 3. Validate every completed coding task

Run all currently available project checks and the production build before
committing or pushing. The current commands are:

```sh
npm run lint
npm test
npm run build
```

On Windows PowerShell, use `npm.cmd run lint`, `npm.cmd test`, and
`npm.cmd run build` if `npm.ps1` is blocked. Never change execution policy to work
around this. Inspect `package.json` for additional or renamed checks as the
project evolves. Install missing dependencies from the existing lockfile with
`npm ci` when necessary; do not silently regenerate it for an unrelated task.

If any check fails or cannot run, stop the publication workflow, explain the
failure, and preserve the changes. Fix failures caused by the task and rerun the
affected checks and build before publishing. Never claim an unrun check passed.

## 4. Automatically commit only the intended task

When all checks pass:

1. Inspect `git status`, `git diff`, `git diff --cached`, and
   `git log --oneline -10`. Review new files as well as tracked-file diffs.
   Confirm that no unrelated edits or staged files have appeared.
2. Stage only explicit intended paths using `git add -- <path> ...`. Never use
   blanket staging such as `git add .`, `git add -A`, or `git commit -a`.
3. Review `git diff --cached` and run `git diff --cached --check`. Confirm that
   the staging area contains only the intended changes and none of the excluded
   material listed above. If anything unexpected is staged, stop and explain;
   do not unstage someone else's work silently.
4. Automatically create a descriptive commit that matches repository style, for
   example `Add skeletal explorer search and region filters`. Do not create an
   empty commit. If there are no intended changes, there is nothing to commit.
5. If a hook or commit fails, stop publication and explain. If fixing the issue
   is within the task, make the correction, rerun required checks, and create a
   normal commit; do not amend a previous commit or bypass hooks.

## 5. Safely synchronize and automatically push

Before pushing, fetch again with `git fetch origin main`, inspect status, and
compare `HEAD` with `origin/main`. Confirm that all local-only commits were
created for this task from the recorded clean baseline. Never publish unrelated
local commits. The working tree and staging area must be clean at this point.

- **Origin is an ancestor of HEAD:** the task can be pushed normally. Run
  `git push origin HEAD:main` without any force option.
- **HEAD and origin are equal:** there is nothing to push; report that the
  commit is already synchronized.
- **HEAD is an ancestor of origin:** with a clean tree, safely synchronize using
  `git pull --ff-only --no-rebase origin main`. Recheck status, run the available
  tests and production build on the synchronized result, and verify whether any
  push is still needed.
- **Neither is an ancestor of the other:** another developer's commits and the
  local task commits have diverged. Stop before pushing and explain the two
  sides. Keep the local commit intact and ask the user to direct reconciliation.
  Do not automatically merge, rebase, discard work, or force-push.

If a developer pushed during the task, these checks must succeed before any
push. A concurrent remote update commonly causes divergence; stopping in that
case is intentional and takes precedence over automatic publication. If a push
is rejected because the remote changed after the final fetch, or because of
authentication, network, permissions, or branch-protection rules, stop and
report the actual error. Do not loop, force-push, change settings, or claim the
task was uploaded. Preserve any local task commit for later synchronization.

After a successful push, verify `git status --short --branch` and the local and
remote-tracking commit IDs. Report the commit, pushed branch, check results,
and any remaining issue. Do not claim there is an ongoing background sync.

## Scope and limitations

`AGENTS.md` is project guidance read by agents that support it, including
OpenCode. It does not install Git hooks, configure a scheduler, provide GitHub
credentials, or synchronize edits made outside an active agent task. Automatic
pushes need working network access, existing Git authentication, write access,
and repository rules that allow direct pushes to `main`. Higher-priority or
session-specific restrictions may require stopping or asking the user.

Both students must pull this file into their own checkout and run OpenCode in
this project for the shared instructions to apply. These instructions are
version-controlled project policy, not a technical guarantee that every editor
or agent will enforce them. Resolving dirty worktrees, divergence, conflicts,
or failed synchronization requires explicit user direction.
