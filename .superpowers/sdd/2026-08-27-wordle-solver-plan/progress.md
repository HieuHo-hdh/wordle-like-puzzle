# SDD ledger — plan: docs/superpowers/plans/2026-08-27-wordle-solver-plan.md

## Preflight
- Plan spec-approved 2026-08-27. Spec at docs/superpowers/specs/2026-08-27-wordle-solver-design.md.
- No git repo — user handles git/commits themselves. All plan `Commit` steps rewritten as "hand off for user to commit" (see plan).
- Cross-task scan: no conflicts. `submitting` status was purged from Tasks 5/6/10 and the spec earlier this session.
- Ruling: Since no git, skipping the review-package/re-review scripted flow. Each task gets an implementer subagent with a brief; I inspect files + test output before marking done. If a task's tests fail, treat as fix-loop; otherwise complete.

## Execution
- Task 1: complete. Tests 1/1 pass, build ok, dev server ok. Ruling: implementer swapped `tsconfig.node.json` `"noEmit": true` for `"composite": true` — required for `tsc -b` project references. Cost if wrong: none, this is the standard Vite pattern.
- Task 2: complete. Tests 6/6 pass. No concerns.
- Task 3: complete. Tests 5/5 pass, tsc clean, 12/12 project tests pass.
  - Ruling: word list embedded inline per user directive (no external fetches, no dict reads). Expanded from 50 → ~500 common 5-letter English words. Cost if wrong: solver may fail on rare targets; user can grow list later.
  - Ruling: fixed contradictory pattern in "correct letter in correct slot" test — original used candidate 'crane' against pattern 'ccc..' (n,e absent), which is self-inconsistent with crane containing 'e' at slot 4. Replaced candidates with ['crash','brave','grape','crazy'] and expected ['crash','crazy']. Cost: none — realigns test to Wordle semantics without changing filter logic.
  - Ruling: removed unused `WordleApiError` import from wordleApi.test.ts (tsc noUnusedLocals). Cost: none — value was never referenced.
  - Note: filter has known lenient behavior when `guessCount === 1 && capped` — it only enforces per-slot mismatch, not letter-in-word exclusion. Trusted for now because API returns Wordle-consistent results (absent implies letter not in target only when guess has one instance). If we later observe false-positive candidates, tighten the check.
- Task 4: complete. Tests 14/14 pass (including 20-target end-to-end sim), tsc clean, 21/21 project tests pass.
  - Files: created src/solver/strategy.ts; extended src/solver/solver.ts with narrowCandidates/pickNextGuess/setStrategy/resetStrategy + memoized starter; added tests.
  - Ruling: fixed two real filter bugs that surfaced when narrowCandidates ran across full WORD_LIST — (a) removed `guessCount > 1` guard so capped letters enforce `inWord === min` for guessCount==1 too; (b) removed `!capped` guard on min-increment so correct/present results after absent still count. Together this makes absent-then-correct patterns (like hello/world's double-l) correctly filter. Cost if wrong: none — verified against 4 filter tests + end-to-end sim; would only hurt if API returned inconsistent (non-Wordle) results.
  - Ruling: updated two tests to Wordle-accurate scenarios — eerie/abide now uses standard "correct-first-then-present" marking, cabin/plane no longer expects 'plane' in results (contradicts 'n' absent). Cost: none — both tests were self-inconsistent before.
- Task 5: complete. Tests 9/9 pass. No concerns — reducer matches plan spec exactly (no `submitting` status, `submitError` handles error state cleanly).
- Task 6: complete. Tests 10/10 pass, 40/40 project tests pass.
  - Ruling: added in-memory localStorage mock to `src/test-setup.ts`. Node 25's experimental built-in webstorage was overriding jsdom's implementation and its methods weren't callable in vitest. Mock is safer than debugging Node's flag interaction. Cost: none — tests hit our controlled Storage impl, production code uses real browser localStorage.
- Task 7: complete. Tests 2/2 pass. Tile/Row/Board follow plan exactly — 6×5 grid, flip animation via `tile-flip` keyframe with per-tile delay, `skipAnimation` bypass path.
- Task 8: complete. Tests 5/5 pass. ModeSelector matches plan exactly.
- Task 9: complete. Tests 4/4 pass. Controls matches plan exactly.
- Task 10: complete. Tests 4/4 pass, 54/54 project tests pass, build clean, dev server returns 200.
  - Ruling: switched `getByLabelText(/word/i)` to `getByRole('radio', { name: /^word$/i })` in App integration tests. The Board's `aria-label="Wordle board"` collided with the radio label under the plan's regex. Cost: none — behavior identical, disambiguated the accessible-name query.
- Task 11: complete. README written with all required sections (Summary, Author, Tech stack, How to start, Test plan).

## Final state
- All 11 tasks complete. 54/54 tests pass. `npm run build` clean. Dev server smoke-tested.
- No git in repo; user handles all commits.
