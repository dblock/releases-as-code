# Features

What each library does, and which has which feature. The map reflects each default branch on 2026-12-22.

## Shared Behavior

See [DESIGN](DESIGN.md) for how a library that has one of these features behaves.

## Feature Map

Unreleased means merged but not yet in a release. Numbers refer to the [notes](#notes).

| Feature | npm | Ruby | Rust | .NET | Swift |
|---|---|---|---|---|---|
| Reusable Workflow | Yes | Yes | Yes | Yes | Yes |
| Composite Action | Yes | Yes | Yes | Yes | Unreleased |
| Command Line | Yes | Yes<sup>1</sup> | Yes | Yes | Yes |
| Configuration File | Yes | Unreleased | Yes | Yes | Yes |
| Dry Run | Unreleased | Unreleased | Yes | Unreleased | Unreleased |
| Preflight Command | Yes | Yes | Yes | Yes | Unreleased |
| Verify After Release | Yes | Yes | Yes | Yes | Unreleased |
| Trusted Publishing | Yes | Yes | Yes | Yes | N/A |
| New Package Setup Commands | Yes | Unreleased<sup>2</sup> | Unreleased | No | N/A<sup>3</sup> |
| GitHub-Only Release | Yes | Unreleased | Yes | Unreleased | Yes |
| Changelog: Keep a Changelog | Yes | Yes | Yes | Yes | Unreleased |
| Changelog: Intridea | Yes | Yes | Yes | Yes | Yes |
| GitHub Release Notes Format | Yes | Yes | Yes | Yes | Yes |
| Semantic Versioning From Commits | Yes | Yes | Yes | Yes | Yes |
| Next Development Version | Yes | Yes | Yes | Yes | Yes |
| Disable Next Development Version | Yes | Unreleased | Yes | Yes | Unreleased |
| Version References | Yes | Yes | Yes | Yes | Yes |
| Markdown Section Editing | Yes | Yes | Yes | Unreleased | Unreleased |
| Lifecycle Hooks in Code | Yes | Yes | Yes | Yes | Unreleased |
| Shell Command Hooks | Unreleased | Yes | Yes | Yes | Yes |
| Project Code Entry Point | Yes | Yes | Yes | Yes | Yes |
| Testing Helpers for Consumers | Yes | Yes | Yes | Yes | Unreleased |
| Prereleases | Yes | Yes | Yes | Yes | Yes |
| Pre-Release Channels | Yes | Yes | Yes | Yes | Yes |
| Maintenance Branches | Yes | Yes | Yes | Yes | Yes |
| Several Packages, One Version | Unreleased | Yes | Yes | Yes | N/A |
| GitHub Release Assets | Yes | Yes | Yes | Yes | Yes |
| Downloads Before Packaging | Yes | Yes | Yes | Yes | Yes |
| Container Image Publishing | Unreleased | Unreleased | Yes | Unreleased | Unreleased |
| Build Provenance Attestations | Yes | Yes | Yes | Yes | Yes |
| Floating Git Tags (`v1`, `v1.2`) | Yes | Unreleased | Unreleased | Unreleased | Unreleased |
| Safe Rerun After Failure | Yes | Yes | Yes | Yes | Unreleased |
| Time Zone | Yes | Yes | Yes | Yes | Unreleased |
| Custom Git Identity | Unreleased | Yes | Yes | Unreleased | Unreleased |
| Runner, Container and System Setup | Yes | Yes | Yes | Yes | Yes |

## Notes

1. Rake tasks, with no executable.
2. Only `release:trust:add` and `release:trust:list`, since RubyGems can trust a publisher before the first release.
3. `spr index` asks the Swift Package Index to list a new package.
