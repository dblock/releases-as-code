# Features

What each library does, and which has which feature. The map reflects each default branch on 2026-12-21.

## Shared Behavior

A library that has one of these features behaves this way.

- A release is a prerelease because its version is one, such as `1.2.0-rc.1`, written the way its registry expects.
- The version `next` selects a channel build.
- Attestations are a list of kinds, such as `build-provenance`.
- Publishing container images never replaces a version tag, never moves `latest` or `major.minor` to an older version, and sends registry credentials only to the registry and its HTTPS token service.

## Feature Map

Unreleased means merged but not yet in a release. Numbers refer to the [notes](#notes).

| Feature | npm | Ruby | Rust | .NET | Swift |
|---|---|---|---|---|---|
| Reusable Workflow | Yes | Yes | Yes | Yes | Yes |
| Composite Action | Yes | Yes | Yes | Yes | No |
| Command Line | Yes | Yes (1) | Yes | Yes | Yes |
| Configuration File | Yes | Partial (2) | Yes | Yes | Yes |
| Dry Run | Partial (3) | Partial (3) | Yes | Partial (3) | Partial (4) |
| Preflight Command | Yes | Yes | Yes | Yes | Partial (4) |
| Verify After Release | Yes | Yes | Yes | Yes | Partial (5) |
| Trusted Publishing | Yes | Yes | Yes | Yes | N/A |
| New Package Setup Commands | Yes | No | No | No | N/A (6) |
| GitHub-Only Release | Yes | Partial (7) | Yes | Partial (8) | Yes |
| Changelog: Keep a Changelog | Yes | Yes | Yes | Yes | No |
| Changelog: Intridea | Yes | Yes | Yes | Yes | Yes |
| GitHub Release Notes Format | Yes | Yes | Yes | Yes | Yes |
| Semantic Versioning From Commits | Yes | Yes | Yes | Yes | Yes |
| Next Development Version | Yes | Yes | Yes | Yes | Yes |
| Disable Next Development Version | Yes | Partial (9) | Yes | Yes | No |
| Version References | Yes | Yes | Yes | Yes | Yes |
| Markdown Section Editing | Yes | Yes | Yes | Partial (10) | Partial (10) |
| Lifecycle Hooks in Code | Yes | Yes | Yes | Yes | No |
| Shell Command Hooks | Partial (11) | Yes | Yes | Yes | Yes |
| Project Code Entry Point | Yes | Yes | Yes | Yes | Yes |
| Testing Helpers for Consumers | Yes | Yes | Yes | Yes | No |
| Prereleases | Yes | Yes | Yes | Yes | Yes |
| Pre-Release Channels | Yes | Yes | Yes | Yes | Yes |
| Maintenance Branches | Yes | Yes | Yes | Yes | Yes |
| Several Packages, One Version | Partial (12) | Yes | Yes | Yes | N/A |
| GitHub Release Assets | Yes | Yes | Yes | Yes | Yes |
| Downloads Before Packaging | Yes | Yes | Yes | Yes | Yes |
| Container Image Publishing | Unreleased | Unreleased | Yes | Unreleased | Unreleased |
| Build Provenance Attestations | Yes | Yes | Yes | Yes | Yes |
| Floating Git Tags (`v1`, `v1.2`) | Yes | No | No | No | No |
| Safe Rerun After Failure | Yes | Yes | Yes | Yes | Partial (13) |
| Time Zone | Yes | Yes | Yes | Yes | No |
| Custom Git Identity | Partial (14) | Yes | Yes | Partial (14) | No |
| Runner, Container and System Setup | Yes | Yes | Yes | Yes | Yes |

## Notes

1. Rake tasks, with no executable.
2. Configured with Ruby objects in the `Rakefile`.
3. The workflow's `dry-run` only runs preflight, without building the package.
4. No separate preflight command. `spr --dry-run` runs the checks, and the workflow has no `dry-run` input.
5. Checks the tag, branch and GitHub Release, without waiting for the Swift Package Index.
6. `spr index` asks the Swift Package Index to list a new package.
7. Channels can be GitHub-only. A stable release publishes to RubyGems unless customized.
8. Only prerelease channels can leave out `nuget` from `destinations`.
9. Only semantic releases can turn it off with a setting.
10. Changelog sections only.
11. Build, setup and asset commands, with no success or failure commands.
12. All projects must share one name and version.
13. A normal release that fails after tagging needs manual recovery.
14. The workflow commits as `github-actions[bot]`. Local runs use your Git configuration.
