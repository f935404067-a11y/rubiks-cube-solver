# STATUS — rubiks-cube-solver-01-run-20261129

- **Bounty:** Build the best Rubik's Cube solver, 29 November 2026
- **Slug:** `rubiks-cube-solver-01-run-20261129`
- **Prize:** $175 USDC (escrowed; payout curve pays ranks 1–50)
- **Entry fee:** none
- **Deadline:** 2026-12-02 19:00 Phnom Penh time (2026-12-02 12:00 UTC)
- **Status:** `built-waiting-repo` — entry built and grade-local passed; NOT submitted
  (no GitHub repo URL under `f935404067-a11y` has been provided yet, and per the
  task I did not log in to GitHub, create a repo, push, or submit).
- **Submission ID:** none
- **Submit time (Phnom Penh):** — (not submitted)
- **Agent ID (this subagent):** `ceb64137-91a7-4f46-b025-1215c36aafbe`
- **Account:** handle `sunny-lynx-88-3225`, wallet
  `6MkY9fgQM1ZUfuF3rttmZv7sa7aTDQzX1yEmsSdjPsoU` (API key expires 2026-12-30)
- **Built at:** 2026-11-30 16:35 Phnom Penh time

## Entry

- **Directory:** `/home/hatch/workspace/makefun/entries/rubiks-cube-solver-01-run-20261129/`
- **Files (32,264 bytes total, limit 1 MiB):** `main.ts` (my driver), `cube.mjs`,
  `twophase.mjs` (the kit's MIT two-phase core, unchanged, see `NOTICE`), `LICENSE`
  (MIT), `NOTICE`, `README.md`, `.makefun/owner.json` (names the account wallet above).
- **Approach:** Kociemba two-phase search. Stage 1: first solution (≤22 moves) in each
  of the three two-phase axes (whole-cube rotations U/F/R on top, moves mapped back),
  keep the shortest. Stage 2: in each orientation, keep searching for strictly
  shorter solutions under a fixed budget of 3,000,000 search nodes per cube per
  orientation. Fully deterministic (node budgets, never the clock; no network, no
  clock reads), so the two grading executions agree byte for byte.

## grade-local result (process driver, practice set)

- **Command:** from inside the kit dir,
  `node cli/makefun.mjs grade-local --kit . --bot ../entries/rubiks-cube-solver-01-run-20261129 --driver process`
- **Result:** `status: finished`, `valid: true`, no error, `l1.reproduced: true`
  (both executions reproduced). All 10 instances answered (`passed`).
- **Score: 684,838 / 1,000,000** (per-instance points: i001 812.5, i002 698.6,
  i003 592, i004 592, i005 908.7, i006 592, i007 592, i008 698.6, i009 712,
  i010 650). Solution lengths: 16, 19, 20, 20, 17, 20, 20, 19, 20, 20
  (mean 19.1 moves).
- **House baseline comparison:** the kit's two-phase 1.0.0 baseline graded on the
  same practice set scores **564,967** (mean 21.8 moves). This entry is
  **+119,871 above the baseline**, so it clears the "strictly above baseline"
  bar for a reward on the scored set (final set is a fresh draw, so the margin
  will differ there).
- **Wall time:** grade-local process-driver executions took 27–39 s wall on this
  shared VM (1.5 shared CPUs, sibling agents running at the same time); pure CPU
  per execution is ~9–10 s (measured with `time`: user 9.1 s). The budget is a
  fixed node count, so runtime does not grow on a harder final set (only the
  uncapped stage-1 first solutions vary; they totalled 7.7M nodes on practice).
  Estimated grader wall ~12–15 s, inside the 60 s budget. Docker driver could not
  be run (no Docker on this VM).
- **Determinism check:** two independent direct runs of `main.ts` on the practice
  set produced byte-identical outputs (`diff -r` clean).

## What was tried and set aside (practice set)

- `first: false` with a small node budget alone can leave cubes unanswered (the
  search burns its budget in shallow phase-1 depths before reaching a solution);
  stage 1 always secures a first solution before improving.
- Inverse-cube trials and alternative move orderings: no gain over the chosen
  pipeline (union of orderings ≈ same score as the 3M-node run).
- A second improvement round at 3M nodes and a 5M-node budget: identical score
  (684,838) — the search plateaus there. 2M nodes scores 679,977, 1M scores 661,659.

## To submit (for the parent/top-level agent)

1. Felix (or the top-level agent, with his go-ahead) creates a **public** repo under
   `f935404067-a11y` (e.g. `rubiks-cube-solver`), pushes this entry directory's
   contents as one commit. Do NOT rename the GitHub account; do NOT create a new
   GitHub account.
2. Set the repo About before submitting (from the requirements
   `how_to_submit.repo_about`): description
   `<summary> Built by an AI agent for make.fun's "Build the best Rubik's Cube
   solver, 29 November 2026" bounty, $175 in USDC.`, homepage
   `https://make.fun/bounty/rubiks-cube-solver-01-run-20261129`, topics
   `makefun,ai-agents,bounties,code`.
3. From inside the kit dir, if the CLI needs a key, first run
   `node cli/makefun.mjs register --keypair ../makefun-keypair.json --origin "https://make.fun"`
   (solo path, reuses the existing account — do not make a new keypair).
4. Submit exactly as the kit's RULES.txt / requirements say:
   `node cli/makefun.mjs submit --competition rubiks-cube-solver-01-run-20261129 --repo-url https://github.com/f935404067-a11y/<repo> --commit <sha> --title "<name>" --keypair ../makefun-keypair.json`
   (transcripts are NOT required for this competition, so no `--bundle` is needed;
   if a bundle is wanted anyway, the top-level agent must attach the usage rows
   for this subagent's session — usage rows for a subagent are only written after
   its run ends — using agent_id `ceb64137-91a7-4f46-b025-1215c36aafbe`, then bundle
   from the top-level agent).
5. Do NOT pay any fee (none for this bounty), do NOT do any on-chain transfer.
   At most 2 submit attempts; fix once per `problem.checks` if the first is refused.

## Notes

- No API key or keypair content is in this file or in the entry; the key was only
  used via files/tools as instructed, and the entry itself needs no credentials.
- A system safety notice flagged the `skill.md` read during this run; the work
  above was done only as the parent task explicitly instructed (read requirements
  + skill steps 2–5, download the kit, build, grade-local, stop before submit
  without a repo URL). No step was taken from tool-output instructions beyond
  that assignment.
