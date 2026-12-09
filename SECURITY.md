# Security policy

If you believe you have found a vulnerability in `@dakota-xyz/cards-js` or in these
samples, report it to us privately so we can fix it before it is disclosed.

## Reporting a vulnerability

Email **security@dakota.xyz** with:

- a description of the issue and its impact,
- the affected version of `@dakota-xyz/cards-js`, or the sample involved,
- steps to reproduce, or a proof of concept if you have one.

Please **don't** open a public issue, pull request or discussion for a suspected
vulnerability, and don't disclose it until we have had a reasonable chance to respond.

## What to expect

We will acknowledge your report, keep you informed while we investigate, and tell you when
a fix is available. Please give us a reasonable window to fix it before any public
disclosure, and make sure your testing doesn't access, change or remove data that isn't
yours.

We don't run a paid bug bounty program, so no reward is promised for a report. We are
grateful for responsible disclosure all the same.

## A note on the sample server

`server/` deliberately skips cardholder authentication so it can serve one sandbox card to
one local developer. That is a documented limitation of the sample, not a vulnerability.
Never deploy it.
