# Names

These are the public names of the libraries. A library that uses another name renames it in a breaking release, without an alias, a fallback or a message about the old name. A rename does not change what a release does.

A name that only one library has is not listed. That library documents it.

## Spelling

| Surface | Spelling |
| --- | --- |
| Workflow and action inputs, outputs and secrets | `kebab-case` |
| Command line commands and flags | `kebab-case` |
| JSON and TOML configuration keys and values, including `spr.json` | `kebab-case` |
| JavaScript configuration and API | The key in `camelCase`, such as `tagPrefix`. Values stay as written here. |
| Ruby keywords, symbols and hook steps | The name in `snake_case`, such as `:floating_tags`. Rake tasks are in the `release:` namespace. |
| Swift, C#, Rust and JavaScript identifiers | The language's convention, such as `.floatingTags` or `FloatingTags` |
| Environment variables | `UPPER_SNAKE_CASE`, with the prefix `NPR_` (npm and .NET), `RGR_`, `RCR_` or `SPR_` |

## Workflows and Actions

| Name | Meaning |
| --- | --- |
| `release.yml` | The reusable workflow, which runs in the `release` environment by default |
| `version` | An exact version or a channel. Swift also takes `major`, `minor` and `patch`, except in a [tag-only release](../DESIGN.md#tag-only-releases). |
| `config` | The configuration file |
| `root` | The directory that holds the package |
| `commit` | The full SHA of an [earlier commit](../DESIGN.md#releasing-an-earlier-commit) of the dispatched branch to release |
| `dry-run`, `attestations`, `timezone` | As described in the [design](../DESIGN.md) |
| `environment` | The GitHub [environment](../DESIGN.md#release-environment) of the release job, by default `release` |
| `git-user-name`, `git-user-email` | Default to `github-actions[bot]` and `41898282+github-actions[bot]@users.noreply.github.com` |
| `runs-on`, `container`, `system-setup-command` | Where the job runs and what it installs first |
| `tool-repository`, `tool-ref` | Where the release tool is built from |
| `setup-command`, `build-command`, `validate-command`, `prepare-command`, `prepare-artifacts-command`, `test-command`, `publish-command`, `bump-command`, `success-command`, `failure-command` | Project commands. Every input that takes a command ends in `-command`. |
| `container-username`, `container-token`, `nuget-api-key` | Secrets |
| `version`, `tag`, `verification`, `pull-request` | Outputs. `pull-request` is the URL of the pull request that the release opened. |

A toolchain input is named after its tool: `node-version`, `npm-version`, `ruby-version`, `dotnet-version` and Rust's `toolchain`, which is what `rust-toolchain.toml` calls it.

## Command Line

The commands are `prepare`, `release`, `preflight`, `verify`, `reserve`, `trust` and `bootstrap`.

| Flag | Meaning |
| --- | --- |
| `--release-version` | An exact version or a channel. `--version` prints the version of the tool. Swift takes the version as an argument. |
| `--root` | The directory that holds the package |
| `--config` | The configuration file |
| `--artifact-directory` | Where the preserved artifacts are |
| `--attestations` | The attestation kinds, `build-provenance` and `sbom` |
| `--phase` | The part of a release to run, such as `preflight` |
| `--dry-run` | Change nothing |
| `--name`, `--license` | The package to reserve, and its license |
| `--repo`, `--file`, `--env` | The repository, workflow file and environment to trust, by default `release.yml` and `release` |
| `--token-file` | A file that holds a registry token |

## Configuration Files

The files are `npr.config.js`, `rgr.json`, `rcr.toml`, `npr.json` and `spr.json`, each in the format of its ecosystem. The npm and .NET tools are both `npr`, and their files differ.

| Key | Values and Entries |
| --- | --- |
| `workflow` | `numeric`, `semantic` |
| `changelog`, `placeholder` | |
| `changelog-format` | `automatic`, `keep-a-changelog`, `intridea`, `github-release-notes`, `disabled` |
| `branch-updates` | `push`, `pull-request`, `none` |
| `tag-updates` | `commit`, `none` |
| `next-version` | `patch`, `minor`, `major`, `disabled` or an exact version, as far as the library supports them |
| `destinations` | `npm`, `rubygems`, `nuget`, `crates-io`, `swift-package-index`, `github`, `container` |
| `channels` | Each has `destinations` and `keep` |
| `default-branch`, `branches`, `remote` | |
| `floating-tags` | `major`, `minor` |
| `tag-prefix` | |
| `version-references`, `release-references` | `file`, `pattern` |
| `version-file`, `generated-files`, `github-repository` | |
| `validation` | The commands that validate a release |
| `package-command`, `artifact-check-command`, `success-command`, `failure-command` | |
| `runner` | The command that runs the release with the project's hooks |
| `assets` | |
| `sbom` | The path of the SBOM file, or `{ generate = "cyclonedx" }` |
| `download` | `artifact`, or `release` and `asset`, or `url`, `sha256` and `name`, each with `into` |
| `containers` | `registry`, `repository`, `images`, `auth` (`github-token` or `variables`), `username-variable`, `token-variable` |
| `timezone` | |
| `verification-attempts`, `verification-delay-seconds` | |
| `git-user-name`, `git-user-email` | |

A keyword or option that takes an object instead of a command or a value is named after its role: `publisher` publishes to the registry, and `host` makes the GitHub Release. Ruby's `validate`, `success` and `failure` take code rather than commands, so they have no `_command` suffix.

## Environment Variables

The names below follow the library's prefix, such as `RCR_STATUS`.

| Name | Given To |
| --- | --- |
| `STATUS` (`success` or `failure`), `RELEASE_VERSION`, `NEXT_VERSION`, `CHANNEL`, `TAG`, `RELEASE_COMMIT`, `VERIFICATION` (`verified`, `not-visible` or `pending`), `ERROR` | The success and failure commands |
| `ASSET_DIRECTORY`, `RELEASE_VERSION`, `RELEASE_COMMIT` | The package and artifact check commands |
| `RELEASE_VERSION` | The `validation` commands, when they validate the release and not the next development version |

Command arguments may hold `{artifact-directory}`, `{release-version}` and `{release-commit}`. Registry credentials keep the variable names of their ecosystem, such as `CARGO_REGISTRY_TOKEN` and `NUGET_API_KEY`.

## Hooks

The steps are `capture`, `analyze`, `prepare`, `validate`, `authenticate`, `commit`, `build`, `tag`, `preserve`, `publish`, `push`, `host`, `floating-tags`, `next`, `commit-next`, `push-next` and `verify`. A library has the steps that its release performs, in its own [order](../DESIGN.md#release-order). Code hooks for the end of a release are `success` and `failure`, spelled `onSuccess` or `OnSuccess` where they are methods.

## Types

| Name | Meaning |
| --- | --- |
| `Configuration` | The settings of a release |
| `LifecycleHooks` | The hooks of a release |
| `ReleaseStep` | A step that hooks surround |
| `ReleaseHookContext` | What a hook gets |
| `Destination`, `Channel`, `Reference`, `NextVersion`, `FloatingTag`, `ChangelogFormat` | The values of the matching keys |
| `ContainerTarget`, `ContainerAuth`, `ContainerPublisher` | A `containers` entry, its login and what publishes to it |
| `Download`, `ArtifactDownload`, `ReleaseAssetDownload`, `UrlDownload` | The `download` entries. Swift writes `URLDownload`. |
| `ReleaseHost`, `GitHubReleaseNotes` | What makes the GitHub Release and generates its notes |
| `ReleaseTestProject`, `SimulatedRegistry`, `SimulatedReleaseHost` | Testing helpers |

Ruby namespaces its classes, such as `Download::Url`.
