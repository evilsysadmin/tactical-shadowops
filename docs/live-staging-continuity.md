# Live staging session continuity acceptance

This is an operator-only read-only HTTP observer, not a deployment tool or an
automated login. Use a disposable dedicated synthetic staging account with a
known subject UUID; never use a personal account or a persistent browser
profile. It starts an isolated Chromium context and never saves cookies,
credentials, storage state, screenshots, response bodies, or headers.

From the source checkout after installing the existing npm dependencies and
Playwright Chromium, run:

```bash
read -r -s -p 'Dedicated synthetic subject UUID: ' TACTICAL_SYNTHETIC_SUBJECT
echo
export TACTICAL_SYNTHETIC_SUBJECT
TACTICAL_SYNTHETIC_ONLY=yes TACTICAL_PROBE_SECONDS=600 node scripts/live-staging-continuity.mjs
unset TACTICAL_SYNTHETIC_SUBJECT
```

Sign in in the new browser using only the dedicated synthetic account and deploy
a disposable mission. The probe verifies the expected subject and waits for
a healthy baseline. After the baseline event, start a normal protected
Infra reconciliation from a separate terminal, not a forced release.

Keep the browser open, foreground and on the mission; do not reload or accept
the new-version prompt. The observer samples same-origin session and release
endpoints every five seconds (plus request duration), observes actual renewal
traffic, and records only timestamp, endpoint class, status, bounded UI states,
SHA and boolean subject continuity. It requires a changed release, at least
90 seconds following that change, successful post-release renewal and a
healthy, same-document mission at every sampled point. A subject mismatch
terminates the probe immediately. A sampled 401 may coincide with normal
renewal; inspect the endpoint sequence rather than treating it as proof of
revocation. A failed or inconclusive probe must not be reported as a pass.

Correlate the baseline and final SHA with the Infra publisher receipt
TACTICAL_STAGING_PUBLISHED_SHA_VERIFIED and timestamps, including the binding
phase. This is sampled acceptance, not proof of zero downtime between samples,
nor a replacement for guest-denial, save-persistence or deployment checks.
A run without a changed release is inconclusive. The script refuses CI and
does not provision synthetic credentials, log in programmatically, or dispatch
a release. No synthetic identity is claimed to have been provisioned.
