#!/usr/bin/env bash
set -euo pipefail
repo="repos/$GITHUB_REPOSITORY"
if ! gh api "$repo/rules/branches/main" | jq -e 'any(.[]; .type == "pull_request" and .parameters.required_approving_review_count >= 1)' >/dev/null; then
  echo 'Enable a main branch ruleset that requires an approving PR review.' >&2
  exit 1
fi
if ! gh api "$repo/environments/serve-testflight" | jq -e '
  .can_admins_bypass == false and
  .deployment_branch_policy.custom_branch_policies == true and
  any(.protection_rules[]; .type == "required_reviewers" and (.reviewers | length) > 0)
' >/dev/null; then
  echo 'Configure required reviewers, disable administrator bypass and select deployment refs in serve-testflight.' >&2
  exit 1
fi
