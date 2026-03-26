# Support SOP Playbooks

Breadcrumbs: docs > help > support

## Purpose

These playbooks give support teams a safe order of operations before any manual correction is attempted.

## Triage order

1. Confirm the actor role and route access.
2. Confirm whether the issue is content, state, or permissions.
3. Confirm which explicit seed was intended for the environment.
4. Confirm whether the problem is on a real route, a training overlay, or a narration asset.

## Demo and walkthrough incidents

Common demo issues usually come from one of these sources:

- The showcase seed was never run.
- The user opened a route under the wrong role.
- The training overlay is present but the expected selector is not visible on the current page.
- The narration manifest is present but audio assets were not generated.

## Recovery rules

- Re-run the showcase seed instead of manually editing demo records.
- Rebuild the narration manifest instead of editing the public JSON by hand.
- Use transcript-first playback if audio assets are pending.
