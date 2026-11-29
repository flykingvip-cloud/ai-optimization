# V21 P1 Team B Staging Drill Report

**Task:** AUTH-V21-P1-NEXT-HMAC-STAGING-01  
**Executor:** box work for agent "ai optimization" (Linux box, `gh` as flykingvip-cloud)  
**Time zone:** Asia/Shanghai (CST, UTC+8)  
**Window:** 2026-11-29 20:25:40 CST through 2026-11-29 20:35:18 CST  
**Authorization kept:** no PR merge, no ready-mark, no push, no main edit, no production access, no STAGING_SSH, no `/root/.openbot`, no `openbot-gateway-rc`, no Team A/B or 1+3发布 messaging, no live secret material in this report.

**Overall status: BLOCKED**  
READY FOR OWNER REVIEW is not claimed. This is not merge approval, not production deploy approval, and not production acceptance. Local HMAC contract evidence for Draft PR #401 is complete and is submitted for Owner review only.

---

## 1. Execution time and executor

| Item | Value |
|---|---|
| Executor | box work for agent "ai optimization" |
| Start (live re-fetch / clones) | 2026-11-29 20:25:40 CST |
| Focused vitest on PR #401 head | 2026-11-29 20:30:05–20:30:36 CST (exit 0) |
| HMAC production-path harness (PR #401) | 2026-11-29 20:33:22 CST |
| HMAC production-path harness (origin/main residual) | 2026-11-29 20:33:30 CST |
| Report clock | 2026-11-29 20:35:18 CST |
| Workspace | `/workspace/v21-p1-hmac-staging-01/` (fresh isolated clones/worktrees; existing `/workspace/repos/*` and prior staging trees were not smashed) |

---

## 2. All actual commit SHAs (re-fetched this run)

Recorded input baselines were re-checked against live `origin`. **They are not all still current.**

### knowledge-sdk (`flykingvip-cloud/knowledge-sdk`)

| Object | SHA | Notes |
|---|---|---|
| `origin/main` now | `e84809a373e6c025db198978de4e052342a00796` | Unchanged from recorded baseline. Merge of PR #2. Commit date 2026-11-29 19:17:45 +0800. |
| Official frozen baseline `knowledge-sdk@main@2028de56` | `2028de561b461f8164714121e060067b374207a8` | Object exists. Ancestor of current main. **behind 6 / ahead 0** vs `origin/main`. Commit date 2026-11-29 07:14:27 +0800 (merge of PR #1). |

Commits on `origin/main` not in `2028de56` (6):

- `5163a3e199e141f25bb87c76947b6421a8343555` 2026-11-29 17:27:07 +0800 — fix(v21): accept schema versions 5/6/7 in /v1/ready (AUTH-V21-10A)
- `af5ea230a1f4cfa2eab255abc36c9485b020c674` 2026-11-29 17:27:10 +0800 — feat(v21): mount official /v2/favorites and standard CLI flags (AUTH-V21-10A)
- `692d907bf6c8070bce597df277e713bda19e2fa8` 2026-11-29 17:33:30 +0800 — fix(v21): authorize AUTH-V21-10A edits in the Wave-V21 boundary gate
- `d30c86615d8f3e57472317929235f0d61a5f81fc` 2026-11-29 17:44:09 +0800 — fix(v21): keep argparse parser in scope for knowledge-sdk-server errors
- `644699f15911d09a34914b97239b4e2e27cfde42` 2026-11-29 18:45:46 +0800 — feat(v21): mount official spaces members list and kbs:bind (AUTH-V21-10A2)
- `e84809a373e6c025db198978de4e052342a00796` 2026-11-29 19:17:45 +0800 — Merge pull request #2

### openbot-vp (`flykingvip-cloud/openbot-vp`, private)

| Object | SHA | Notes |
|---|---|---|
| `origin/main` now | `4a983a812a2b27b161afe32a8add4a41ce045ebc` | **Changed since the recorded baseline `dace9fd`.** Merge of PR #402 at 2026-11-29 20:18:20 +0800, title: "Merge pull request #402 from flykingvip-cloud/codex/openbot-t5-feedsummary-count-readgate". |
| Recorded #398 merge / PR #401 base | `dace9fd9e45dd74360ec2fe5889bcc13e2b2fc0b` | Still the merge commit of PR #398. Still the base SHA of Draft PR #401. No longer `origin/main`. |
| Official frozen OpenBot worktree | `c3ad32fba805b38e875c4d0357e9badf0312194c` | Object exists. Ancestor of current main. **ahead 0 / behind 28** vs `origin/main`. Commit date 2026-11-29 11:20:20 +0800 (merge of PR #378). Predates 10B (`dace9fd`). |
| PR #401 head | `5be7d7c0dbc135d3b8d51cf19c21021be7b4791d` | Unchanged. Single commit on top of `dace9fd`. Date 2026-11-29 19:37:11 +0800. |

Commits on current `origin/main` not in PR #401's base `dace9fd` (2):

- `dbc39504341ebb935979368f14ae78a6354c7175` 2026-11-29 20:01:26 +0800 — feat(knowledge): recompute feedSummary counts through canReadKnowledgeBase
- `4a983a812a2b27b161afe32a8add4a41ce045ebc` 2026-11-29 20:18:20 +0800 — Merge pull request #402

Files in that gap (HMAC-named files: none): `src/gateway/knowledge/router.ts`, `src/gateway/server-methods/policy-pre02-read-gate.test.ts` (264 insertions / 28 deletions).

`origin/main` is **not** an ancestor of PR #401 head. merge-base(PR #401 head, `origin/main`) = `dace9fd9…`. PR #401 is therefore **not based on current main**.

Those earlier merges of #2 and #398 are not authorization for this task. This run did not merge, rebase, push, or mark #401 ready.

---

## 3. PR #401 verification (live, this run)

API and `gh pr view` at 2026-11-29 ~20:26 CST:

| Field | Live value |
|---|---|
| URL | https://github.com/flykingvip-cloud/openbot-vp/pull/401 |
| Title | fix(gateway): sign V21 HMAC over pathname and query |
| state | `open` |
| draft | `true` (`isDraft: true`) |
| merged | `false` |
| mergeable (REST) | `true` |
| mergeable_state | `unstable` |
| `gh` mergeable / mergeStateStatus | `UNKNOWN` / `UNKNOWN` (GraphQL view; REST is authoritative for mergeable_state) |
| base | `main` @ `dace9fd9e45dd74360ec2fe5889bcc13e2b2fc0b` |
| head ref | `codex/openbot/v21-wave10-hmac-pathname-query` |
| head SHA | `5be7d7c0dbc135d3b8d51cf19c21021be7b4791d` |
| updatedAt | 2026-11-29T11:37:24Z = **2026-11-29 19:37:24 CST** |
| author | flykingvip-cloud |
| changed files | 2 |
| additions / deletions | +42 / −2 |

Files:

1. `src/knowledge/v21-wave0/space-favorites-v7-gateway-http.ts` (+21 / −1) — adds exported `officialV21HmacTarget(path, query)` and changes `signRequest` target from `path` to `officialV21HmacTarget(path, target.query)`.
2. `src/gateway/server-methods/space-favorites-v7-gateway-dispatch.test.ts` (+21 / −1) — test helper `teamASignatureTarget` = `pathname + search`; updates expected HMAC; adds a non-empty query assertion on `favorites.list`.

**Scope judgment:** the diff stays inside HMAC-fix scope (canonical target includes query; tests updated to match Team A). No other production behavior, routing, flag defaults, or protocol field changes were in the diff. Full diff is saved at `evidence/pr401-full.diff` (86 lines).

**Caveat (not a reason to merge, and not a rewrite of the PR):** after this run's live fetch, current `origin/main` moved to `4a983a81` (PR #402). #401 is still a clean 1-commit delta on `dace9fd`, but it is behind current main. This agent did not rebase or update the PR.

### Focused local tests (re-run this run; not remote CI)

- CWD: `/workspace/v21-p1-hmac-staging-01/worktrees/openbot-vp-pr401`
- HEAD: `5be7d7c0dbc135d3b8d51cf19c21021be7b4791d`
- Command: `./node_modules/.bin/vitest run --config vitest.gateway.config.ts src/gateway/server-methods/space-favorites-v7-gateway-dispatch.test.ts`
- Start/end: 2026-11-29 20:30:05–20:30:36 CST
- Result: **14 passed / 14** (exit 0). Duration 30.24s (transform 21.35s, import 29.72s, tests 64ms).
- Raw output: `evidence/local-tests/vitest-space-favorites-v7-gateway-dispatch-pr401.txt`

This is a local focused re-run. It is **not** a remote CI pass.

---

## 4. HMAC canonical string contrast

### Implementations (actual source on named SHAs)

**Team B signer (openbot-vp)**

- File: `src/knowledge/v21-wave0/space-favorites-v7-gateway-http.ts`
- On PR #401 head `5be7d7c0`: `officialV21HmacTarget` (exported, lines 343–348) and unexported `signRequest` (lines 350–370). Dispatch at lines 666–672 signs `officialV21HmacTarget(path, target.query)`.
- On current `origin/main` `4a983a81` (and on `dace9fd`): **no** `officialV21HmacTarget`. `signRequest({ method, target: path, ... })` — pathname only. Residual confirmed this run.
- Canonical formula in `signRequest` (same on main and #401; only `target` differs):

```
canonical = [method, target, actorHeader, timestamp, nonce, sha256(body).hex].join("\n")
HMAC-SHA256(secret, canonical) → hex digest
```

- `method` is the route method (`GET`/`POST`/`PUT`/`DELETE`); not re-uppercased on the signer (already uppercase).
- Body is the UTF-8 string that will be sent (`""` for GET/DELETE/empty PUT; `JSON.stringify(...)` otherwise). JS `createHash("sha256").update(parts.body)` hashes that UTF-8 string.
- Query generation for `favorites.list`: `URLSearchParams` over fixed key order `space_id`, `space_type`, `include_unavailable` (`TEAM_A_FAVORITES_LIST_QUERY_KEYS`). `search.set` (no repeated keys). Serialized as `?` + `URLSearchParams.toString()`, or `""` if empty. Spaces become `+`; literal `+` becomes `%2B`.
- Path params: `encodeURIComponent`.
- Fetch URL is `new URL(`${path}${target.query}`, base)` — the same path+query string that #401 now signs.
- Dual flags (re-verified in source): both `OPENBOT_KNOWLEDGE_SDK_V2_ENABLED === "true"` **and** `SPACE_FAVORITES_V7_ADAPTER_ENABLED === "true"` (literal). Defaults remain off (`SPACE_FAVORITES_V7_ADAPTER_ENABLED_DEFAULT = false`, `SPACE_FAVORITES_V7_GATEWAY_BRIDGE_ENABLED_DEFAULT = false`). Production `NODE_ENV === "production"` fail-closes before HTTP.

**Team A verifier (knowledge-sdk `origin/main` `e84809a`)**

- File: `src/knowledge_sdk/server/v2_auth.py` function `authenticate()` (line 35).
- Target construction (line 43), exact source:

```
target = request.scope.get('raw_path', request.url.path.encode()).decode('ascii') + ('?' + request.url.query if request.url.query else '')
```

- Canonical builder: `knowledge_sdk.server.auth._message` (line 145):

```
parts = [method.upper(), path, payload, stamp, nonce, hashlib.sha256(body).hexdigest()]
return "\n".join(parts).encode()   # UTF-8
HMAC-SHA256(secret.encode(), message)
```

- Compared with `hmac.compare_digest` against `x-kb-signature`.
- Timestamp window: `abs(time.time() - int(stamp)) > 300` → `SIGNATURE_INVALID` (401).
- Nonce length: must be 16–128 inclusive; else `SIGNATURE_INVALID`.
- Replay: `replay_store.check_and_record[_for_org](nonce, 601)` ; failure → `REPLAY_DETECTED` (401).
- Empty query: no trailing `?`.
- Verifier does **not** sort, drop, or re-encode the query; it signs the received query string as `request.url.query`.

**Other paths:** official V21 space/favorites HMAC is only minted in this dispatcher (`X-KB-Signature` at the dispatch site above). Other `createHmac` call sites (session cookies, data-governance, payments, hook auth, etc.) are unrelated to this Team A v2 HMAC. No proxy/middleware in this official dispatch path rewrites the signed target; the signed string is built from the same `path` + `target.query` that is passed to `fetch`. Node `URL.pathname` for the cases in this run did not decode the already-percent-encoded path or alter `+` / `%2B` in the query relative to the raw HTTP request line observed on a loopback server.

### Canonical contrast — same request (PR #401 vs Team A)

Case `favorites.list.standard_query` (production `dispatchSpaceFavoritesV7HttpAction` on `5be7d7c0`, verified with production `_message` / `authenticate` on `e84809a`). Wire URL: `/v2/favorites?space_id=space-team-1&space_type=department&include_unavailable=false`. Empty body (SHA-256 of empty string: `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`).

Both sides produced the identical six-line canonical string (actor is the base64url IdentityContext header, not a secret):

```
GET
/v2/favorites?space_id=space-team-1&space_type=department&include_unavailable=false
eyJyZXF1ZXN0X2lkIjoicmVxLWhtYWMtaGFybmVzcy0xIiwidGVuYW50X2lkIjoidGVuYW50LXdhdmUxMCIsImFjdG9yIjp7Imlzc3VlciI6Imh0dHBzOi8vb3BlbmJvdC5sb2NhbCIsInN1YmplY3RfaWQiOiJ1c2VyLW93bmVyIiwiYWN0b3JfdHlwZSI6Imh1bWFuIiwicm9sZXMiOlsibWVtYmVyIl0sImRlcGFydG1lbnRfaWRzIjpbImRlcHQtMSJdLCJhbmNlc3Rvcl9kZXBhcnRtZW50X2lkcyI6W10sIm9yZ19yb2xlcyI6W10sImNsZWFyYW5jZV9sZXZlbCI6IiIsImNsZWFyYW5jZV90YWdzIjpbXSwicG9saWN5X2dlbmVyYXRpb24iOjEsInNlc3Npb25faWQiOiJzZXNzLTEifSwiYWdlbnQiOnsiYWdlbnRfaWQiOiJhZ2VudC13YXZlMTAiLCJwcm9maWxlX2dlbmVyYXRpb24iOjEsInRhc2tfaWQiOiIifSwicHVycG9zZSI6InJlYWQifQ
1795955602
aabbccddeeff00112233445566778899
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
```

`canonicals_match: true` for all 17 dispatched official-action cases on #401.

### Residual on current main (unfixed)

Same `favorites.list.standard_query` issued by production dispatch on `origin/main` `4a983a81` (wire URL still has the query; signer still uses pathname only):

- Team A canonical target line: `/v2/favorites?space_id=space-team-1&space_type=department&include_unavailable=false`
- Team B (main) signed target line: `/v2/favorites`

That is the only canonical difference; everything else in the six-line message matched. `authenticate()` returned `401 SIGNATURE_INVALID`.

Empty-query requests (`favorites.list.no_query`, `spaces.list`, `spaces.get`, PUT/DELETE without query, etc.) still match on main, because both sides sign the pathname only when no query is present.

---

## 5. HMAC digest contrast

Throwaway test key only (length ≥ 32). No live staging/production HMAC key was read or used. Digests below are from that throwaway key and are reproducible from the saved capture JSON + production modules; they are not production secrets.

| Case | Tree | Team A digest (`_message` + HMAC-SHA256) | Team B captured `X-KB-Signature` (production `signRequest` via dispatch) | Match |
|---|---|---|---|---|
| `favorites.list.standard_query` | PR #401 `5be7d7c0` | `7c581d53f5d97c1f8059b571061228db7173bb3b34388589a0362c5b31cb5edb` | same | YES |
| `favorites.list.no_query` | PR #401 `5be7d7c0` | `05bc05924e3ad6d62d6bc8e74c7ad834543ceec5d81f77acd92e54ea4124088e` | same | YES |
| `spaces.create.json_body` | PR #401 `5be7d7c0` | `fcc529f3fbbf851d1a24622b2a9454255bc33061da8d84844927920f0229c981` | same | YES |
| `favorites.list.query_space_in_value` (`team+space`) | PR #401 `5be7d7c0` | `6d7b6933e0046be6370a669d6751cf2afddbeb56a0714a510defcc44b390b898` | same | YES |
| `favorites.list.standard_query` | origin/main `4a983a81` | `f6a269a2606bfdc337f916f6b147fb86470634230c07c1ae6bed7000eeee1885` | `b2c8814055cc85826ff1af4f92acce8b0175d27d2832cc0cddc50748c1a25c9f` | **NO** |

All 17 official-action dispatch cases on #401: digests match. On main, the 6 non-empty-query `favorites.list` cases mismatch; the 11 no-query cases match.

Full tables: `evidence/hmac/case-tables.md`. Raw captures/verifications: `evidence/hmac/team-b-capture-pr401.json`, `evidence/hmac/team-a-verify-pr401.json`, `evidence/hmac/team-b-capture-main.json`, `evidence/hmac/team-a-verify-main.json`.

---

## 6. HMAC positive, negative, and boundary results

Harness (local only, not committed to any repo):

- `/workspace/v21-p1-hmac-staging-01/harness/capture-team-b-dispatch.mts` — imports production `dispatchSpaceFavoritesV7HttpAction` and (on #401) `officialV21HmacTarget`; issues real HTTP to a loopback server; captures the request line, headers, and body.
- `/workspace/v21-p1-hmac-staging-01/harness/verify-team-a-authenticate.py` — imports production `authenticate` and `_message` from knowledge-sdk `e84809a`.

### Positive (PR #401 vs Team A) — all 17 issued cases PASS

`spaces.list`, `spaces.get` (plain, unicode `space_id`, slash+space `space_id`), `spaces.members.list`, `spaces.kbs.bind`, `spaces.create`, `favorites.list` (no query and 6 query encodings), `favorites.add` (empty body and JSON `version_id`), `favorites.remove`.

For each: canonical match, digest match, and `authenticate()` (clock frozen at the signed timestamp, `InMemoryReplayStore`, issuer `https://openbot.local`) returned success.

### After query change — must fail (PASS / fail-closed)

For every issued case, verifier saw a mutated query (`&evil=1` or `evil=1`). `authenticate()` returned **401 `SIGNATURE_INVALID`** in all 17. `query_change_all_fail_closed: true`.

### After pathname change — must fail (PASS / fail-closed)

Mutated path (`…/tampered`). All 17: **401 `SIGNATURE_INVALID`**. `pathname_change_all_fail_closed: true`.

### Encoding / contract boundary (dispatch-generated wire)

| Case | Wire request line | Result on #401 vs Team A |
|---|---|---|
| space in query value | `/v2/favorites?space_id=team+space&space_type=department` (`URLSearchParams` uses `+`) | match + authenticate OK |
| literal `+` in value | `/v2/favorites?space_id=space%2Bplus` | match + authenticate OK |
| unicode query | `/v2/favorites?space_id=%E7%A9%BA%E9%97%B4%E4%B8%80&space_type=%E9%83%A8%E9%97%A8` | match + authenticate OK |
| `&` and `=` and space | `/v2/favorites?space_id=a%26b%3Dc&space_type=x+y&include_unavailable=true` | match + authenticate OK |
| empty query value | `/v2/favorites?space_id=space-team-1&space_type=` (empty `space_type` is emitted, not skipped) | match + authenticate OK |
| unicode path | `/v2/spaces/%E7%A9%BA%E9%97%B4%E4%B8%80` | match + authenticate OK |
| slash + space in path | `/v2/spaces/space%2Fwith%20slash` | match + authenticate OK |
| empty vs absent query | `/v2/favorites` with no `?` | match + authenticate OK; no trailing `?` |

**Query parameter order:** Team B emits keys in the fixed official list order `space_id`, `space_type`, `include_unavailable` (not alphabetical). Team A does not canonicalize/reorder. Consistency holds because dispatch signs the exact query string it sends. A different client that sent the same keys in a different order would be verified against that different received string. Official dispatch does not emit repeated keys (`URLSearchParams.set`).

**`officialV21HmacTarget` matrix (function-level, not dispatch):** 15/16 rows matched the Team A formula. The only mismatch is calling `officialV21HmacTarget("/v2/favorites", "?")` which returns `/v2/favorites?`, while Team A with empty `request.url.query` returns `/v2/favorites` (no trailing `?`). Official dispatch never emits a bare `?` (`buildFavoritesListQuery` returns `""` or `?`+non-empty serialization). Recorded as a residual edge, not a dispatched-path failure.

### Replay / time window (protocol has both)

- Timestamp skew > 300s: all 17 → **401 `SIGNATURE_INVALID`**.
- Same request presented twice to the same `InMemoryReplayStore` (TTL 601s as in `authenticate`): first OK, second **401 `REPLAY_DETECTED`** — all 17 on #401 (`replay_first_ok_second_denied: true`).

### Other negative tests (fail-closed)

| Test | Result (all 17 on #401) |
|---|---|
| Missing signature (empty `x-kb-signature`) | 401 `SIGNATURE_INVALID` |
| Bad signature (`00` × 32) | 401 `SIGNATURE_INVALID` |
| Illegal nonce too short (`short`) | 401 `SIGNATURE_INVALID` |
| Illegal nonce too long (129 chars) | 401 `SIGNATURE_INVALID` |

### Local focused unit tests

14/14 on #401 head, this run, as in §3. Not a remote CI pass.

---

## 7. 18210 / 18220 health (raw results)

**NOT RUN.**

Phase 1 stop / Phase 2 pause applied (see §16). This run did not probe `127.0.0.1:18210` or `127.0.0.1:18220` on the box or on any user machine, did not request machine-targeted approval, did not set `STAGING_SSH`, and did not contact production hosts.

---

## 8. Postgres 55432 / Qdrant 16333 health

**NOT RUN**, same reason as §7. No probes were issued.

---

## 9. B1 / B2 / B3 per-item command, input, output, verdict

| Stage | Verdict | Reason |
|---|---|---|
| B1 (both switches unset or literal `false`; Legacy 100%; 8 official actions fail-closed, zero I/O) | **NOT RUN** | Phase 1 CI stop + official frozen-baseline inconsistency pause. |
| B2 (only instance `openbot-v21-p1-staging`, both switches literal `"true"`) | **NOT RUN** | B1 not run; staging not entered. |
| B3 (same instance switches set back to literal `"false"`) | **NOT RUN** | B2 not run. |

No B1/B2/B3 commands were executed. No instance config was changed. No global defaults were changed.

Dual flag names re-verified in source (not applied): `OPENBOT_KNOWLEDGE_SDK_V2_ENABLED` and `SPACE_FAVORITES_V7_ADAPTER_ENABLED`, both must be the literal string `"true"`; defaults remain off.

---

## 10. Eight official actions — itemized

Staging B1/B2/B3: **NOT RUN**.

HMAC production-path dispatch+authenticate (loopback, not official staging 18210/18220) on PR #401 head, all eight official routes reached `httpIssued: true` and Team A `authenticate()` succeeded:

| Action | Method / path observed | HMAC vs Team A (#401) |
|---|---|---|
| `spaces.list` | GET `/v2/spaces` | PASS |
| `spaces.get` | GET `/v2/spaces/{space_id}` (including encoded unicode and slash/space ids) | PASS |
| `spaces.create` | POST `/v2/spaces` (JSON body) | PASS |
| `spaces.members.list` | GET `/v2/spaces/{space_id}/members` | PASS |
| `spaces.kbs.bind` | POST `/v2/spaces/{space_id}/kbs:bind` | PASS |
| `favorites.list` | GET `/v2/favorites` (no query and with official query keys) | PASS on #401; **FAIL on origin/main when query is non-empty** |
| `favorites.add` | PUT `/v2/favorites/{asset_id}` (empty body and `{version_id}`) | PASS |
| `favorites.remove` | DELETE `/v2/favorites/{asset_id}` | PASS |

This is not staging integration acceptance and not production acceptance.

---

## 11. Seven `X-V21-*` tracing headers — itemized

**NOT RUN** in official staging (no end-to-end 18210/18220 trace).

Source (still valid for later B2, not executed): official names in `OFFICIAL_X_V21_TRACE_HEADER_NAMES` / `X_V21_HEADER_NAMES` are `X-V21-Tenant-Id`, `X-V21-User-Id`, `X-V21-Agent-Id`, `X-V21-Trace-Id`, `X-V21-Run-Id`, `X-V21-Plan-Id`, `X-V21-Policy-Generation`. Dispatch copies them onto the outbound SDK request after signing. No staging header-passthrough evidence was collected this run.

---

## 12. ACL, permission intersection, PRE-02

**NOT RUN** in official staging.

Source was read only: `evaluatePre02CallerAuth`, `evaluateUserAgentIntersection`, `evaluateEnterpriseAdminAntiSideChannel` in `space-favorites-v7-gateway-http.ts`. The HMAC harness used legal PRE-02 / intersection inputs so that dispatch would actually issue HTTP; that is not a staging ACL/PRE-02 acceptance result.

---

## 13. P50 / P95 / P99

**NOT RUN.** No official staging request-path timing was measured. No estimates, simulations, or historical numbers are filled in.

---

## 14. Business error rate

**NOT RUN** for official staging B2 (denominator would be staging official-path requests). No number is claimed.

The HMAC loopback harness is not a business-error-rate measurement.

---

## 15. B3 rollback and dirty-write evidence

**NOT RUN.** No switches were flipped on any instance. No dirty-write observation was performed.

---

## 16. Failed items, skipped / not-run items, environment limits, risks

### Phase 1 stop / Phase 2 pause (why staging was not started)

Two independent gates stopped Phase 2 and B1–B3. Neither was used as a license to rewrite frozen baselines, substitute latest main, start 18220 from an improvised SHA, or merge #401.

#### 16.1 Remote CI on `5be7d7c0` — jobs never started (this run, independently observed)

26 check runs on head SHA `5be7d7c0dbc135d3b8d51cf19c21021be7b4791d`: **11 failure + 15 skipped**. 7 workflow runs, all `conclusion=failure`, wall time about 2–4 seconds (example: CI Gate run `46258162654`, started 2026-11-29T11:37:27Z = **2026-11-29 19:37:27 CST**, updated 19:37:31 CST).

Job `steps` arrays were empty. Failed jobs have an empty `runner` field (labels such as `ubuntu-24.04` are present; no runner name). Skipped jobs often have `runner=None`.

Job logs via `GET .../actions/jobs/{id}/logs`: **HTTP 404 "The specified blob does not exist."** for all 26 jobs.

Run-level log zips via `GET .../actions/runs/{id}/logs`: HTTP 200, **22-byte empty zip** (`namelist: []`) for all 7 runs.

**Check-run annotations (fetched this run, full message, all 11 failures identical):**

> The job was not started because recent account payments have failed or your spending limit needs to be increased. Please check the 'Billing & plans' section in your settings

Classification (honest):

- This is **not** a product-test green.
- This is **not** a diagnosed product-test red (no job executed, no product test log exists).
- The failure cause is **independently observed** from GitHub's own annotations in this run (account payments / spending limit). It is not invented, and it is not inferred only from "fast fail + 404".
- Because product tests never ran on remote CI, this remains a **Phase 1 stop condition for HMAC-dependent official staging**, even though local 14/14 and the local production-path HMAC contract passed.
- Workflows involved: `CI` (`.github/workflows/ci.yml`), `CI Gate` (`ci-gate.yml`), `Labeler` (`labeler.yml`, `pull_request_target`), `Memory Workspace Freeze` (`memory-workspace-freeze.yml`, both `pull_request` and `push`), `Install Smoke` (`install-smoke.yml`), `Workflow Sanity` (`workflow-sanity.yml`).

Raw evidence: `evidence/pr401-check-runs.json`, `evidence/pr401-workflow-runs.json`, `evidence/pr401-all-annotations.json`, `evidence/ci-log-fetch-summary.json`, `evidence/ci-logs/`, `evidence/ci-runs/`, `evidence/ci-run-logs/`.

#### 16.2 Official frozen baselines are inconsistent with the merged/candidate code this drill would need

Verified objects exist and match the named SHAs, but they are **not** the code that contains 10A/10A2, 10B/10B2, or the HMAC candidate:

- `openbot-vp@c3ad32fb` predates 10B (`dace9fd`) and is 28 commits behind current main `4a983a81`.
- `knowledge-sdk@main@2028de56` predates the 10A `/v1/ready` schema 5/6/7 fix and 10A2 routes, and is 6 commits behind `e84809a`.
- Current openbot-vp `origin/main` `4a983a81` still has the HMAC residual (pathname-only).
- The HMAC fix exists only on unmerged Draft PR #401 (`5be7d7c0`), which is based on `dace9fd`, not on current main.

The order forbids rewriting the frozen baseline and forbids silently substituting latest main or #401 as if it were the frozen baseline. This is a **Phase 2 pause**, reported to Owner.

### Suggested Owner decision scope (no action taken)

1. Repair GitHub Actions billing / spending limit so CI can actually start; re-run checks on the SHA the Owner wants reviewed. Do not treat the current 11 failures as product-test failures, and do not treat them as a pass.
2. Decide whether official staging should be re-anchored (requires a **new explicit Owner order** naming new frozen SHAs). This agent will not invent a new baseline.
3. If #401 is still the desired HMAC fix, decide whether it must be rebased onto current main (`4a983a81` / #402) before any merge review. This agent did not rebase and is not authorized to merge (`pr_401_merge_authorized=false`).
4. After a green (actually executed) remote CI on the intended SHA, and after a baseline decision, a later order can resume 18210-first health checks and B1→B2→B3 on the official isolated staging definition. Until then, staging integration is not passed.

### Risks / residual notes

- Bare `officialV21HmacTarget(path, "?")` vs Team A empty-query rule (trailing `?`) — not emitted by official dispatch.
- Team A does not sort query parameters; clients other than this dispatcher must sign the exact bytes they send.
- PR #401 is behind current main; a naive merge without rebase would omit #402's `feedSummary` / `canReadKnowledgeBase` work. Not merged.
- Local 14/14 is not remote CI.
- Delivery acceptance of 10A/10B is not integration acceptance.

### What this run did not fail

The local HMAC contract between PR #401 head and knowledge-sdk `origin/main` did not fail any required dispatched-path positive, query-change, pathname-change, encoding, replay, timestamp, nonce, or missing/bad-signature test.

---

## 17. Evidence file SHA256

See `SHA256SUMS.txt` in the same directory (generated from the evidence tree after this report was written; the report hash is included there). Primary paths:

- `/workspace/v21-p1-hmac-staging-01/V21_P1_TEAM_B_STAGING_DRILL_REPORT.md` (this file)
- `/workspace/v21-p1-hmac-staging-01/SHA256SUMS.txt`
- `/workspace/v21-p1-hmac-staging-01/evidence/` (PR metadata, full diff, CI JSON, job/run log fetch records, local vitest output, HMAC capture/verify JSON, case tables)
- `/workspace/v21-p1-hmac-staging-01/harness/` (local-only capture and verify scripts; not committed to any git remote)

---

## A/B/C/D status block

### A. HMAC

- **Contract (PR #401 head `5be7d7c0` signer vs knowledge-sdk `origin/main` `e84809a` verifier, production paths): PASS**
- **Current openbot-vp `origin/main` `4a983a81` residual (pathname-only): FAIL on every non-empty-query `favorites.list`; PASS when query is absent**
- Signer: `src/knowledge/v21-wave0/space-favorites-v7-gateway-http.ts` — `#401` `officialV21HmacTarget` + `signRequest`; main still `target: path`
- Verifier: `src/knowledge_sdk/server/v2_auth.py` `authenticate()` + `src/knowledge_sdk/server/auth.py` `_message()`
- Canonical contrast: identical six-line strings on #401 for all 17 dispatch cases; main differs only on the target line when a query is present (see §4)
- Digest contrast: all 17 match on #401; 6 query cases mismatch on main (see §5)
- Boundary / negative: query and pathname tamper, missing/bad signature, bad timestamp, illegal nonce → 401 `SIGNATURE_INVALID`; replay second call → 401 `REPLAY_DETECTED` (see §6)
- Remote CI on `5be7d7c0`: 26 checks = 11 failure + 15 skipped; ~2–4s; job logs 404; run log zips empty (22 bytes); annotations (this run): jobs **not started** because recent account payments have failed or the spending limit needs to be increased. **Not a product-test pass. Not a product-test fail.**

### B. Staging

- 18210: **NOT RUN**
- 18220: **NOT RUN**
- B1: **NOT RUN**
- B2: **NOT RUN**
- B3: **NOT RUN**

### C. Evidence

- `/workspace/v21-p1-hmac-staging-01/V21_P1_TEAM_B_STAGING_DRILL_REPORT.md`
- `/workspace/v21-p1-hmac-staging-01/SHA256SUMS.txt`
- Raw logs and test results under `/workspace/v21-p1-hmac-staging-01/evidence/`
- Unpassed / unrun: remote CI never executed (billing annotation); official staging and B1–B3 not started; frozen baselines inconsistent (see §16)

### D. Final conclusion

**BLOCKED**

READY FOR OWNER REVIEW is not claimed. This is not PR #401 merge approval, not production deployment approval, and not production acceptance. Owner retains the decision. `pr_401_merge_authorized=false` and the other red-line flags remain in force.
