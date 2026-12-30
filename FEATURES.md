# Features

What each library does, and which has which feature. The map reflects each default branch on 2026-12-30, and the features agreed for all libraries.

## Shared Behavior

See [DESIGN](DESIGN.md) for how a library that has one of these features behaves.

## Feature Map

| Status | What It Means |
|---|---|
| Yes | Released |
| Unreleased | Merged, but not in a release yet |
| Not Yet | Not implemented yet |
| No | Not planned |
| N/A | Does not apply to the language or registry |

Numbers refer to the [notes](#notes).

| Feature | npm | Ruby | Rust | .NET | Swift |
|---|---|---|---|---|---|
| Reusable Workflow | Yes | Yes | Yes | Yes | Yes |
| Command Line | Yes | Yes<sup>1</sup> | Yes | Yes | Yes |
| Configuration File | Yes | Yes | Yes | Yes | Yes |
| Trusted Publishing | Yes | Yes | Yes | Yes | N/A |
| New Package Setup Commands | Yes | Yes<sup>2</sup> | Yes | No | N/A<sup>3</sup> |
| Changelog: Keep a Changelog | Yes | Yes | Yes | Yes | Yes |
| Changelog: Intridea | Yes | Yes | Yes | Yes | Yes |
| GitHub Release Notes Format | Yes | Yes | Yes | Yes | Yes |
| Dry Run | Yes | Yes | Yes | Yes | Yes |
| Release Environment Input | Unreleased | Unreleased | Unreleased | Unreleased | Unreleased |
| Release of an Earlier Commit | Not Yet | Not Yet | Not Yet | Not Yet | Not Yet |
| Preflight Command | Yes | Yes | Yes | Yes | Yes |
| Safe Rerun After Failure | Yes | Yes | Yes | Yes | Yes |
| Next Development Version | Yes | Yes | Yes | Yes | Yes |
| Disable Next Development Version | Yes | Yes | Yes | Yes | Yes |
| Version References | Yes | Yes | Yes | Yes | Yes |
| Globs in Version References | Yes | Yes | Yes | Unreleased | Unreleased |
| Several Packages, One Version | Yes | Yes | Yes | Yes | N/A |
| Releases Through Tags and Pull Requests | Unreleased | Unreleased | Yes | Unreleased | Unreleased |
| Tag-Only Releases | Unreleased | Unreleased | Yes | Unreleased | Unreleased |
| Tag on the Source Commit | Unreleased | Unreleased | Yes | Unreleased | Unreleased |
| Releases From a Pushed Tag | Not Yet | Not Yet | Not Yet | Not Yet | Not Yet |
| Semantic Versioning From Commits | Yes | Yes | Yes | Yes | Yes |
| GitHub-Only Release | Yes | Yes | Yes | Yes | Yes |
| Floating Git Tags (`v1`, `v1.2`) | Yes | Yes | Yes | Yes | Yes |
| Prereleases | Yes | Yes | Yes | Yes | Yes |
| Pre-Release Channels | Yes | Yes | Yes | Yes | Yes |
| Channel Build Version From an Earlier Job | Unreleased | Unreleased | Yes | Unreleased | Unreleased |
| Maintenance Branches | Yes | Yes | Yes | Yes | Yes |
| GitHub Release Assets | Yes | Yes | Yes | Yes | Yes |
| Downloads Before Packaging | Yes | Yes | Yes | Yes | Yes |
| Container Image Publishing | Yes | Yes | Yes | Yes | Yes |
| Build Provenance Attestations | Yes | Yes | Yes | Yes | Yes |
| Container Image Attestations | Unreleased | Unreleased | Yes | Unreleased | Unreleased |
| SBOM Release Asset and Attestations | Unreleased | Unreleased | Yes | Unreleased | Unreleased |
| Generated SBOM | Unreleased | Unreleased | Yes | Unreleased | Unreleased |
| Generated SBOM of Container Images | Unreleased | Unreleased | Yes | Unreleased | Unreleased |
| Own Files in a Generated SBOM | Unreleased | Unreleased | Yes | Unreleased | Unreleased |
| Verify After Release | Yes | Yes | Yes | Yes | Yes |
| Shell Command Hooks | Yes | Yes | Yes | Yes | Yes |
| Lifecycle Hooks in Code | Yes | Yes | Yes | Yes | Yes |
| Project Code Entry Point | Yes | Yes | Yes | Yes | Yes |
| Markdown Section Editing | Yes | Yes | Yes | Yes | Yes |
| Testing Helpers for Consumers | Yes | Yes | Yes | Yes | Yes |
| Composite Action | Yes | Yes | Yes | Yes | Yes |
| Runner, Container and System Setup | Yes | Yes | Yes | Yes | Yes |
| Custom Git Identity | Yes | Yes | Yes | Yes | Yes |
| Time Zone | Yes | Yes | Yes | Yes | Yes |

## Notes

1. Rake tasks, with no executable.
2. Only `release:trust:add` and `release:trust:list`, since RubyGems can trust a publisher before the first release.
3. `spr index` asks the Swift Package Index to list a new package.
