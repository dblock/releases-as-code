# Design

This is the design that the [libraries](README.md#libraries) share. Each rule is stated once here. A library documents how to use it and where it differs, and links here for the rest. [FEATURES](FEATURES.md) says which library has which feature. A rule about a feature applies to the libraries that have it.

- [Principles](#principles)
- [Release Order](#release-order)
- [Workflows](#workflows)
- [Configuration](#configuration)
- [Publishing and Credentials](#publishing-and-credentials)
- [Versions](#versions)
- [Changelogs](#changelogs)
- [Dry Run](#dry-run)
- [Preflight](#preflight)
- [Recovery and Reruns](#recovery-and-reruns)
- [Releases Through Tags and Pull Requests](#releases-through-tags-and-pull-requests)
- [Releases From a Pushed Tag](#releases-from-a-pushed-tag)
- [Semantic Releases](#semantic-releases)
- [Git and Tags](#git-and-tags)
- [GitHub Releases](#github-releases)
- [Prerelease Channels](#prerelease-channels)
- [Artifacts](#artifacts)
- [Container Images](#container-images)
- [Attestations](#attestations)
- [Verification](#verification)
- [Hooks and Callbacks](#hooks-and-callbacks)
- [Reviewed Releases](#reviewed-releases)
- [Security Invariants](#security-invariants)
- [Names](#names)
- [Public Parameters](#public-parameters)

## Principles

A release is code. It runs from a reviewed branch of the repository, in CI or on a maintainer's machine, with the same steps.

Publication cannot be undone, and a registry, Git and GitHub cannot be updated in one transaction. So a release checks everything it can first, keeps what it built, publishes in a fixed order, and can be run again after a failure.

A release trusts what exists, not what was recorded. It reads the registry, the Git refs and the hosted release, and makes only what is missing.

Guessing is worse than failing. Unknown settings, ambiguous changelogs, patterns that match nothing and undeclared channel names stop the release before it changes anything.

A library uses the tools and formats of its language and registry. It is not a general release service.

## Release Order

A release runs these steps in order. A failed step stops the later ones. A release [through pull requests](#releases-through-tags-and-pull-requests) pushes only the tag, skips step 12, and opens a pull request for the branch between steps 13 and 14. A [tag-only release](#tag-only-releases) pushes only the tag and skips step 12. With [`tag-updates`](#a-tag-on-the-source-commit) set to `none`, step 3 changes no files and step 4 commits nothing. A release [from a pushed tag](#releases-from-a-pushed-tag) already has its tag. It skips steps 4, 9 and 12, only checks the container registries in step 6, and updates the branch between steps 13 and 14.

1. Capture the source commit, version and date once. The checkout is clean, and at the tip of a [release branch](#release-branches) on the remote. The exceptions are a [rerun from the source commit](#reruns) of a pushed release, a rerun [through a pull request](#until-it-is-merged), a [tag-only release](#tag-only-releases) whose branch moved on, and a release [from a pushed tag](#releases-from-a-pushed-tag).
2. Run [preflight](#preflight).
3. Set the version, references and changelog, and run the project's validation commands.
4. Commit only the files the release changed.
5. [Download](#downloads) other files. Build the packages and assets once, and check them.
6. Create the tag locally. Check the container registries first.
7. [Preserve the artifacts](#preservation), and [attest](#attestations) them and the images.
8. Publish to the registry.
9. Push the commit and tag together.
10. Create the [GitHub Release](#github-releases) and attach the assets.
11. Publish [container images](#container-images) and move [floating tags](#floating-tags).
12. Commit and push the [next development version](#next-development-version).
13. [Verify](#verification) what was released.
14. Run the success callbacks.

This is a typical release, with the step numbers from the list. The boxes named `push`, `pull-request` and `none` are the values of [`branch-updates`](#releases-through-tags-and-pull-requests):

```mermaid
sequenceDiagram
    actor maintainer as Maintainer
    participant github as GitHub
    participant workflow as Release Workflow
    participant registry as Registries
    maintainer->>github: Dispatch from the release branch
    github->>workflow: Start on the release branch
    workflow->>workflow: Steps 1–2: Capture the source and run preflight
    workflow->>workflow: Steps 3–4: Set the version and changelog, validate and commit
    workflow->>workflow: Steps 5–6: Download, build, check and tag locally
    break dry run
        workflow->>github: Upload what was built and stop
    end
    workflow->>github: Step 7: Preserve the artifacts and attest
    workflow->>registry: Step 8: Publish the packages
    alt push
        workflow->>github: Step 9: Push the commit and tag
    else pull-request or none
        workflow->>github: Step 9: Push only the tag
    end
    workflow->>github: Step 10: Create the GitHub Release
    workflow->>registry: Step 11: Publish container images
    workflow->>github: Step 11: Move the floating tags
    opt push
        workflow->>github: Step 12: Push the next development version
    end
    workflow->>workflow: Step 13: Verify
    opt pull-request
        workflow->>github: Open a pull request with both commits
    end
    workflow->>workflow: Step 14: Run the success callbacks
```

Validation runs on the edited files. The project's tests and lint have no time limit other than the job's. A failure before the release commit restores them. New files and other changes stay in the checkout and are listed. npm also keeps a release file that changed after preparation. Ruby restores what `release:prepare` edited, so a custom `prepare-command` that does not run it restores nothing. A custom Rust provider restores nothing unless it implements it. Swift also removes its tag and release commit when a failure comes before the push.

A stable release publishes to the registry before it pushes, so a rejected version is never tagged on the remote. A failure between the two leaves a published version without a tag, which the preserved artifacts and a rerun recover. A [channel build](#prerelease-channels) pushes its tag first. Swift has no registry to upload to, so its tag is the publication. It attests before it creates the tag, and publishes containers after the next version and verification.

## Workflows

A library offers a reusable workflow, a composite action where the platform allows, and a command line. All run the same engine.

The reusable workflow runs in the `release` environment, or in [another one](#release-environment), so required reviewers can gate publication. It declares no permissions of its own. The caller grants `contents: write` to push and release, `id-token: write` for trusted publishing, `actions: read` for artifacts, `attestations: write` for attestations, `packages: write` for `ghcr.io`, and `pull-requests: write` for [releases through pull requests](#releases-through-tags-and-pull-requests).

A release is started by dispatching a release branch, or by [pushing a tag](#releases-from-a-pushed-tag). A channel build may also run from CI after a push to a release branch of the same repository, never from a fork or a pull request. Releases queue one at a time per repository, not per branch, and never cancel a running release. GitHub keeps only one pending run per queue, so a third dispatch replaces the waiting one. Channel builds after CI queue apart from releases.

| Input | Default |
| --- | --- |
| `version` | Empty, the version in the repository, or of the [pushed tag](#releases-from-a-pushed-tag). A [tag-only release](#tag-only-releases) needs one, unless it is semantic. |
| `commit` | Empty, the head of the dispatched branch, or an [earlier commit](#releasing-an-earlier-commit) of it |
| `dry-run` | `false` |
| `environment` | `release` |
| `attestations` | Empty |
| `config` | The configuration file, where there is one |
| `git-user-name`, `git-user-email` | The GitHub Actions bot |
| `runs-on` | `ubuntu-latest`, or `macos-26` for Swift |
| `container` | Empty |
| `system-setup-command` | Empty |

Ruby and Swift have no `config` input. `environment`, `runs-on`, `container` and `system-setup-command` are inputs of the reusable workflow only. Inputs for a language's toolchain and project commands are documented by each library.

### Release Environment

Required reviewers on an environment hold every job that runs in it. The `environment` input chooses the environment of the release job, so a project can require approval for releases, and not for dry runs or channel builds. A caller cannot do this itself, because GitHub does not allow `environment` on a job that calls a reusable workflow.

- The caller chooses. The library does not map kinds of runs to environments.
- An empty value is `release`, so that an empty expression does not skip the approval.
- GitHub creates a missing environment without protection. The library does not check the environment. Its documents say to create and protect it first, and how to read its rules.
- A registry's trusted publisher names an environment. A project that publishes from another one adds a [publisher](#trusted-publishing) for it. The old publisher still publishes without approval. If the project removes it, channel builds that publish from the old environment fail, and a dry run there fails in preflight, or in Rust warns.
- The job waits before its first step, so nothing is built or checked before the approval.
- The branch can move while the job waits. In npm and Swift, a dispatched job checks out the branch after the wait, so it releases the newest commit. In the others, it checks out the dispatched commit, and stops if the release pushes to the branch. A [tag-only release](#tag-only-releases) still releases the dispatched commit. The documents say not to merge while a release waits, or to name the [commit](#releasing-an-earlier-commit) where the release accepts it.

### Releasing an Earlier Commit

The `commit` input releases an earlier commit of the dispatched branch, such as the one that a [dry run](#dry-run) checked, after the branch moved. The reusable workflow checks the commit out. A caller of the composite action checks it out, and passes the same value to the action.

- The value is a full 40-character SHA in lowercase. A branch, a tag or a short SHA is refused, because it could name another commit later.
- The commit must be checked out, and in the history of the commit that was dispatched, `GITHUB_SHA`. This is checked before any step runs code of the project, including setup, configuration and hooks. When the check fails or did not run, no callback runs either.
- The release must be a [tag-only release](#tag-only-releases) or a [channel build](#prerelease-channels). Any other release brings commits to its branch, so it starts at the head of the branch and refuses the input. The error says so.
- Only a dispatch accepts it. A run after CI, or from a push, already names its commit, and refuses the input.
- The release is still made for the dispatched branch, and versions are compared as in any other release from it.
- The configuration and the project come from the given commit, and the workflow files come from the head of the branch.
- Jobs that the caller adds, such as ones that build the release files, check out the same commit. They run before the library's check, so they check the history themselves before they run code of the commit.
- A dry run accepts the input and makes the same checks.
- `GITHUB_SHA` is still the head of the branch, so [provenance](#attestations) names that commit and not the released one. The documents say so.

### Setup Commands

`system-setup-command` installs what a minimal container lacks. It is a JSON list of a program and its arguments, run first, before checkout, without the repository token, the action inputs or the `ACTIONS_*` variables. Ruby takes a shell command instead. It is trusted, since it can change later steps.

## Configuration

A release works with no configuration file where the ecosystem allows. Settings live in a file at the root of the repository: `npr.config.js`, `rgr.json` or the `Rakefile`, `rcr.toml`, `npr.json` or `spr.json`. Unknown keys, wrong types and repeated values are errors. Commands are lists of a program and its arguments, run without a shell.

The main keys are below, and [Names](design/names.md#configuration-files) lists the rest. npm configures with JavaScript objects and writes them in camelCase.

| Key | Default |
| --- | --- |
| `workflow` | `numeric`, the version file or argument, or only the argument when [`branch-updates`](#releases-through-tags-and-pull-requests) is `none`. `semantic` chooses the version from commits. |
| `changelog` | `CHANGELOG.md` |
| `changelog-format` | Detected |
| `next-version` | `patch`, or `disabled` when [`branch-updates`](#releases-through-tags-and-pull-requests) is `none` |
| `tag-updates` | `commit`. `none` puts the [tag on the source commit](#a-tag-on-the-source-commit) |
| `destinations` | The registry and `github` |
| `channels` | None |
| `branches` | The default branch |
| `floating-tags` | None |
| `version-references`, `release-references` | None |
| `sbom` | None |
| `timezone` | `UTC` |

`rgr.json` has no `timezone` key, so set it with the workflow input. A library documents its other keys.

### File Globs

A setting accepts a glob where one entry can sensibly mean several files:

| Setting | What It Searches |
| --- | --- |
| `version-references`, `release-references` | Files that Git tracks, because the release commits them |
| Release assets | Regular files on disk, because they are build output |
| Container images | The names of the retained release assets, without the inventory and the SBOM |
| Downloads | The names of workflow artifacts or release assets |
| Generated files that a package contains | The paths in the package |
| `include` of a [generated SBOM](#generated-sbom) | Regular files on disk |

The helper that tests a release configuration also accepts globs for the files it copies.

Every other path is literal, because a glob would have no clear meaning or would be unsafe:

- It names exactly one file, such as the changelog, the manifest, the version file, the configuration or a finished SBOM.
- It names where something is written, such as the directory of a download.
- It names who or what is trusted, or which packages are released, such as the workflow file of a trusted publisher, a token file or a list of packages. A new file must not extend these by itself.

A glob of generated files exempts files from a check, so it should be as narrow as possible. A file that Git tracks at the same path is compared with Git even when a glob matches it.

A glob in a version or release reference does not match a tracked file that a hook deleted, or a file that a hook added or renamed without staging it. If such a new file holds a version, the hook must set it.

The rules are the same for all of these settings:

- `*` and `?` match within one path segment, and `**` as a whole segment matches any number of them. `[abc]`, `[a-z]`, `[!a]` and `{a,b}` work. There is no other syntax, so a leading `!` or `#` is an ordinary character.
- Matching is case-sensitive, and wildcards match hidden files. Nothing in `.git` matches.
- Paths are relative and separated by `/`. An absolute path, a `..` segment, a backslash and a malformed glob are errors. A glob is malformed when a `[` or `{` is not closed, or when `**` is not a whole segment.
- An entry without glob characters is that exact name. An entry that equals an existing name with glob characters, such as `[id].md`, is that name too.
- A glob that matches nothing stops the release. For generated files in a release of several packages, a match in one of them is enough.
- A symbolic link that matches stops the release, also one that Git tracks, because its target may be outside the project. Links to directories are not followed.
- The order of matches does not depend on the machine, and a file that matches twice counts once.

A glob cannot tell that a file is missing, such as the image of one platform. List files by name when each one is required.

## Publishing and Credentials

### Trusted Publishing

Registries are published with trusted publishing: the job's OIDC token is exchanged for a short-lived registry credential just before publishing. The credential is masked. No long-lived registry secret is required. .NET accepts an API key as a fallback.

The publisher trusts the workflow file that runs the publishing, and the [environment](#release-environment) of the release job, by default `release`. Swift has no registry credential.

A library that publishes to a second registry or destination keeps the same rules: publish only what was checked, and never replace what is there.

### New Packages

Where a registry cannot trust a publisher for a name that does not exist, `reserve` publishes an empty placeholder version `0.0.0` marked as not for use, `trust` adds the publisher, and `bootstrap` does both. They refuse an existing name, check their inputs before publishing, and run on a maintainer's machine with the maintainer's own login. npm and Rust need this.

Where a registry can trust a publisher before the first release, or has no API to manage one, the first release creates the package. A library never publishes a placeholder only to hold a name.

## Versions

The version file or manifest holds the version of the next release. An explicit version overrides it, and a [tag-only release](#tag-only-releases) requires one. A channel name, such as `next`, selects a [channel build](#prerelease-channels). Several packages in one release share one version and one tag.

Swift has no version file. Its version comes from the argument or the changelog heading, and `major`, `minor` and `patch` bump the latest final release. A [tag-only release](#tag-only-releases) takes only an exact version.

The version is valid for its registry and written the way the registry expects. Build metadata is rejected. A new version is higher than every release that [belongs to the current branch](#after-it-is-merged), so a maintenance branch can release an older line. A rerun of the same release is allowed. A channel build is compared only with the stable releases on its branch, up to the tip, so a prerelease does not block it. The exception is a build version [chosen by an earlier job](#prerelease-channels). The tag is `v` followed by the version. Swift puts the configured `tag-prefix` in place of `v`.

The date is captured once, in the configured time zone, which defaults to `UTC`. A release from a pushed tag takes it [from the tag](#failures-and-reruns).

### Prereleases

A release is a prerelease because its version is one, such as `1.2.0-rc.1`, or `1.2.0.rc1` for Ruby. There is no option to set.

A prerelease never replaces what users get by default. Its GitHub Release is marked as a prerelease and never as the latest. It moves no floating tag, takes no container tags, and leaves release references alone. A registry with a movable default, such as npm, publishes it under another name, `next`.

### Next Development Version

After a release, the next version is committed and pushed separately, `patch` by default. The setting also takes `disabled`, and some libraries take `minor`, `major` or a version. It is computed from the released version, so a rerun writes the same value.

After a prerelease, `patch` means the next prerelease. It increments the last number, or appends `.1`.

A channel build has no next development version. Neither has a [tag-only release](#tag-only-releases).

### Version and Release References

A reference is a file and a pattern that captures a version. A release replaces what the pattern captures, in every match. A file that does not exist, or a pattern that matches nothing in it, stops the release.

The file may be a [glob](#file-globs), because many files can hold the same version. A glob changes every matching file that has a match of the pattern. It skips the others, such as a manifest without a version or a file that is not text. When none of the files has a match, the release stops. The output of a release and of a dry run names the files that a glob changed and the ones it skipped. All files are checked before the first one is written.

The changelog and upgrade guides name old versions, so choose a glob and a pattern that leave them alone. A reference whose pattern matches in a file in `.github/workflows` stops the release before publication, because the token of a workflow cannot push a change to it. This includes a file that has the released version already, because the next development version would change it after publication. A [tag-only release](#tag-only-releases) accepts a file that has the released version already.

Version references hold the version of the package itself. They follow the release version, then the next development version. Release references point at what users can install, such as an install command in a README. They are set to stable releases only.

## Changelogs

The changelog formats are Keep a Changelog, with `[Unreleased]`, and Intridea, with `X.Y.Z (Next)`. The format is detected from the file. Empty, unknown or mixed formats stop the release before any edit. npm and a Ruby `Rakefile` select the format by class instead, and also accept custom changelog classes.

A release dates the unreleased section and uses it as the release notes. It then starts the next section. A present changelog must have entries or already have the section of this version, so that a rerun works. A placeholder line is not an entry.

Editing ignores headings inside code blocks and keeps the file's line endings. Releasing a section that is already dated for this version changes nothing.

A project may have no changelog, or turn it off with the `disabled` format, or with `null` in npm and `nil` in a Ruby `Rakefile`. The notes are then the single line `Release X.Y.Z.`. Swift instead requires a changelog with entries, generated notes or the semantic workflow.

### GitHub Release Notes

With the `github-release-notes` format, GitHub generates the notes from merged pull requests since the previous release, and the changelog file is not read or changed.

The notes are generated once, before any edit. Notes without a pull request stop the release, even though GitHub adds a comparison link. The pull request of an [earlier release](#releases-through-tags-and-pull-requests) is left out of the notes and does not count. .NET channel builds accept them. The notes are kept in the annotated tag's message, and a rerun reads them from the tag instead of asking again. A release [from a pushed tag](#failures-and-reruns) keeps them in the GitHub Release instead.

## Dry Run

The `dry-run` input, `false` by default, rehearses a release in the same job, with the same permissions, and in the same environment unless the caller [chooses another](#release-environment). It runs preflight, then prepares the release up to publication, including validation, packaging, downloads, asset checks and the [SBOM](#sbom). It uploads what it built.

It never pushes, publishes, attests, opens a pull request, creates a GitHub Release or runs success callbacks. Its commits and tags are discarded with the runner. Project commands and hooks run as in a release, so they must not publish.

Swift rehearses in a temporary Git worktree and uploads nothing.

A dry run of a setup command only prints what the command would do.

## Preflight

Preflight finds missing permissions before any edit, push or publication. It changes nothing and runs no project command. It checks:

- The checkout and release branch.
- Trusted publishing, by exchanging the job's OIDC token as publication does. The credential is masked and never used. In Rust, a failure only warns in a dry run, because a fork may have no trusted publisher.
- Push access, with `git push --dry-run`, which sends nothing.
- With [pull requests](#releases-through-tags-and-pull-requests), that the pull request of the last release is merged, push access to the `release/` branch, instead of to the branch being released, and that no branch named `release` blocks it. Permission to create pull requests is checked where the token can read it, and otherwise only warned about. The error and the warning also offer `none`.
- With a [tag-only release](#tag-only-releases), that a version is given when one is needed, that the changelog has its dated section when one is used, and push access to the tag, instead of to the branch being released.
- Repository rulesets that would reject the branch, tag or floating tag pushes that the release makes. A rule the token can bypass is fine. Classic branch protection needs admin access to read, so it only warns.
- With a release [from a pushed tag](#releases-from-a-pushed-tag), that a release branch has the tagged commit, and that the branch can be updated as [`branch-updates`](#releases-through-tags-and-pull-requests) says. The tag itself is not pushed.
- With containers, the tags of each registry repository.

A channel checks only what it pushes and publishes. Preflight cannot prove that a registry will accept a package. Every reusable workflow runs preflight as its own step before releasing. When that step fails, the failure callback runs once.

## Recovery and Reruns

### Preservation

In GitHub Actions, the packages, assets and a Git bundle of the release commit and tag are uploaded as a workflow artifact before anything is published. The release downloads the upload again and checks its run, attempt and bytes. A missing or partial upload stops the release. GitHub may not show a new upload at once, so an artifact that is not found is read up to 6 times, 5 seconds apart. Artifacts are kept for 30 days. Swift uploads none, because a rerun rebuilds from the pushed tag.

The artifacts and diagnostics are for people. A release never restores them automatically, never skips a step because a file says it ran, and never picks an older release by itself.

### Reruns

Running a release again reads what exists. It reuses a matching commit, tag, registry version, hosted release and asset, and creates what is missing. A conflict stops it. A rerun never rewinds a branch, moves a release tag or overwrites published content. So project commands and hooks must be safe to run again.

A rerun may also start again from the source commit of a release that was already pushed. It is accepted when a tagged release that [belongs to the branch](#after-it-is-merged) was made from that commit. It moves the checkout forward, finishes that release and makes no second release commit. With a given version in a [tag-only release](#tag-only-releases), and after a release [from a pushed tag](#releases-from-a-pushed-tag), the tagged release must also have that version. Rust still refuses this when the release needed no release commit, except in a tag-only release.

An upload is never retried automatically. A timeout may follow acceptance, so only a registry lookup decides. A version that the registry already has is accepted only when its contents match.

A release [through a pull request](#releases-through-tags-and-pull-requests), a [tag-only release](#tag-only-releases) and a release [from a pushed tag](#releases-from-a-pushed-tag) continue when the release branch moves. Otherwise, if the branch moves before publication, the release stops. If it moves after publication, the maintainer finishes the release by hand from the preserved artifacts, unless the remote already contains the release commit.

Swift keeps no state and finishes a release from its pushed tag, rebuilding assets from the tagged commit. A failure before the push undoes the local tag, and the release commit if one was made.

## Releases Through Tags and Pull Requests

Some projects do not allow direct pushes to a release branch. `branch-updates` says what a release does to that branch:

- `push`, the default, pushes the release commit and the next development version directly.
- `pull-request` never pushes to the branch, and opens a pull request with those commits after the release.
- `none` never changes the branch and opens no pull request. This is a [tag-only release](#tag-only-releases).

With `pull-request`:

1. The release makes the release commit and the tag as usual, but pushes only the tag. It publishes from the tagged commit.
2. After [verification](#verification) and before the success callbacks, it opens one pull request, `Release X.Y.Z`, to the branch that the release ran from. It holds the release commit and the commit with the next development version. When there is neither commit, no pull request is opened.

The pull request comes from the branch `release/` and the release tag, such as `release/v1.2.0`. This is not a [release branch](#release-branches), and no release runs from it. It is never forced. When the pull request conflicts with later changes, a maintainer resolves the conflict.

```mermaid
sequenceDiagram
    actor maintainer as Maintainer
    participant github as GitHub
    participant workflow as Release Workflow
    participant registry as Registry
    maintainer->>github: Dispatch from the release branch
    github->>workflow: Start on the release branch
    workflow->>workflow: Prepare, commit, build and tag locally
    workflow->>registry: Publish the packages
    workflow->>github: Push only the tag v1.2.0
    workflow->>github: Create the GitHub Release
    workflow->>workflow: Verify
    workflow->>github: Push release/v1.2.0 and open the pull request
    Note over github,workflow: It holds the release and next version commits
    maintainer->>github: Review and merge the pull request
    Note over maintainer,github: The next release waits for this merge
```

### Tag-Only Releases

With `branch-updates` set to `none`, a release pushes only its tag. It needs no permission to push to the branch or to open pull requests.

A release needs an exact version, such as an input of the workflow, and fails before it edits anything without one. It releases that version whatever the version file on the branch says, and never takes a version from that file or from the changelog heading. `major`, `minor` and `patch` are refused, because running the release again would select another version. The version is still checked like [any new version](#versions). A [semantic release](#semantic-releases) needs none, because it chooses the version from commits. Neither does a [channel build](#prerelease-channels).

The version, references and other prepared files are committed on top of the source commit, and only the tag points to that commit. When nothing changes, the tag points to the source commit itself. [`tag-updates`](#a-tag-on-the-source-commit) set to `none` requires that nothing changes.

The changelog is the exception, because the branch would keep the released entries as unreleased and the next release would publish them again. The release stops before it edits anything when the changelog has no dated section for the version. The section is dated in an ordinary pull request first, or the notes are [generated](#github-release-notes) without a changelog file, or the changelog is `disabled`. A semantic release whose notes come from commits is not stopped, because it takes nothing from the changelog.

`next-version` is `disabled` by default with `none`, and any other value is refused. The branch keeps its version until an ordinary pull request changes it. A channel build takes its next version from the branch when that is higher than the highest stable release that [belongs to the branch](#after-it-is-merged). Otherwise, or when the branch names no version, it uses the next patch after that release. Before the first stable release, it uses the version on the branch. So the version file can hold a placeholder, such as `0.0.0`. A new channel build that takes its version from the branch or the next patch is refused when its commit does not have the source commit of that highest stable release in its history, because its version would sort above that release without having its changes.

The release branch may move before or during the release, because nothing is pushed to it. A release and its reruns only need a source commit in the history of the branch. The version is compared with the releases that belong to the branch up to its tip, so an older commit cannot release a lower version. It can release a higher one.

Several versions can be released from the same commit, such as `1.2.0-rc.1` and then `1.2.0`. Only a release of the same version is a [rerun](#reruns).

### A Tag on the Source Commit

`tag-updates` says whether a release may commit its changes to the tag:

- `commit`, the default, commits what the release prepared, as described above.
- `none` commits nothing, so the tag points to the source commit, which is a commit of the release branch.

`none` needs `branch-updates` set to `none`, because the other settings bring a release commit to the branch. A semantic release that writes its notes to the changelog is refused. It needs the changelog `disabled` or [generated notes](#github-release-notes). If a reference, the changelog, a command or a hook changes a tracked file or adds one that Git does not ignore, the release stops before it builds.

The version file, where there is one, keeps its own version, which can be a placeholder. The [package, artifact check and validation commands](design/names.md#environment-variables) get the released version in an environment variable. The names of the files, the SBOM and the GitHub Release have it too. A build from the tag without the variable shows the version in the file.

A registry package must have the released version, or the release stops before it pushes or publishes anything. npm and crates.io packages take it from the version file, so that file must already have it. A [channel](#prerelease-channels) that publishes such a package always stops, because the file never has the version of a build.

The tag of a [channel build](#prerelease-channels) is on the tested commit, and another run on that commit finds the build. A release [from a pushed tag](#releases-from-a-pushed-tag) commits nothing to its tag, so `tag-updates` does not apply to it.

### Choosing the Setting

The library recommends the setting, and never changes it by itself. [Preflight](#preflight) reads the rules of the release branch. When the setting is `push`, and a rule refuses a direct push that the release token cannot bypass, preflight fails. If a pull request would satisfy the rule, such as required pull requests or status checks, the error says to use `pull-request`, and names the [permission and the repository setting](#permissions) that it needs. If another rule would refuse the pull request too, the error names that rule instead. Either way, the error also offers `none`, which needs neither. A bypass that only applies to pull requests does not allow a direct push.

The release token cannot read classic branch protection, so preflight warns and gives the same advice. A dry run cannot confirm it either, and a refused push would fail after publication.

Commands that set up trusted publishing, in the libraries that have them, print the same advice when the setting does not fit the rules. They also read classic branch protection when the person is an administrator. They run as a person and not as the workflow, so they cannot tell whether the release token bypasses a rule. The first dry run confirms it for rulesets. When the rules cannot be read, they say so and do not fail.

### Until It Is Merged

The release branch still has the old version and changelog until the pull request is merged. A [channel build](#prerelease-channels) that takes its version from the branch stops while the pull request is open. A new release stops until the pull request of the last release from the same branch is merged, also when that pull request is missing or was closed. Otherwise it could publish the same changelog entries again. The error names the pull request, or says how to open it. A pull request that was merged into a branch with another name also counts when its merge commit is in the history of this branch, such as after a rename. A last release whose tagged commit is already in the history of the branch needs none, except [from a pushed tag](#updating-the-branch-after-the-tag).

The release branch may move after the source commit is captured, since nothing is pushed to it. A rerun is accepted while its source commit is in the history of the branch, even before the tag is pushed.

A changelog entry merged during the release can end up in the released section without a conflict. The release warns, in its log and in the pull request, when the changelog on the branch changed after the source commit. The maintainer then moves the entry before merging.

### After It Is Merged

A squash or rebase merge leaves the tagged commit outside the history of the branch, and so does a [tag-only release](#tag-only-releases). A stable release or prerelease belongs to a branch when the history has its tagged commit. A release made with `pull-request` or `none` also belongs when the history has the source commit that its release commit was made from. The release commit says so in a `Branch-Updates` trailer with the setting, so this holds after the setting changes. A [channel build](#prerelease-channels) never belongs to a branch, even when its tag is on a commit of the branch. A maintenance branch is cut from a release tag, or before the source commit of the next line's release, so that it does not take over that release.

This decides which releases a new version is compared with, where the notes and the commits of a [semantic release](#semantic-releases) start, and which [reruns](#reruns) are accepted. A semantic release leaves out the commits of release pull requests.

### Finishing a Release

If the pull request cannot be opened, the run fails after publication and names the setting to change. A rerun finishes what is missing from the tagged commit. It leaves a pull request from the same branch alone, whether it is open, merged or closed. Otherwise it pushes the branch if it is missing, and opens the pull request. It reuses a branch with the release commit and a next version commit with the same changes, and stops if the branch has anything else.

Only a pull request from a branch of the same repository counts, never one from a fork.

### Permissions

With `pull-request`, the caller also grants `pull-requests: write`, and the repository allows GitHub Actions to create pull requests. The tag, the branch and the pull request are made with the job's token, so they need no other secret. GitHub holds the CI of that pull request until someone approves its runs.

## Releases From a Pushed Tag

A project can start a release by pushing a tag. The tag decides the version, so `v1.2.3` releases `1.2.3`, whatever the version file at that commit says. A project opts in by running its release workflow on `push` of `v*.*.*` tags. The library has no setting for it.

The version is checked like [any new version](#versions). A build of a declared [channel](#prerelease-channels) and a [floating tag](#floating-tags) are skipped. Any other tag that is not a valid version fails. The tags that a release pushes with the job's token start no workflow.

The tagged commit must be in the history of a [release branch](#release-branches). When several have it, the release belongs to the default branch if it is one of them, and otherwise stops.

1. The release sets the version, references and changelog in its own checkout, and publishes from that. It does not commit these edits, so the packages name the tagged commit as their source. It logs the files that differ from that commit. The tag is never moved, and the source at the tag keeps its old version.
2. After [verification](#verification), it updates the release branch as [`branch-updates`](#releases-through-tags-and-pull-requests) says. With `push`, it commits and pushes the update and the next development version. With `pull-request`, it opens one pull request with both. With `none`, it does nothing, so the changelog must already have a dated section, as in a [tag-only release](#tag-only-releases).

```mermaid
sequenceDiagram
    actor maintainer as Maintainer
    participant github as GitHub
    participant workflow as Release Workflow
    participant registry as Registry
    maintainer->>github: Push the tag v1.2.3
    github->>workflow: Start on the tag
    workflow->>workflow: Set the version 1.2.3 without a commit, validate and build
    workflow->>registry: Publish the packages
    workflow->>github: Create the GitHub Release
    workflow->>workflow: Verify
    alt push
        workflow->>github: Push the version, changelog and next version to the branch
    else pull-request
        workflow->>github: Open a pull request with the same changes
    else none
        Note over workflow,github: The branch does not change
    end
```

### Updating the Branch After the Tag

The branch may have moved past the tag, so the update is made on the tip of the branch:

- The changelog gets a dated section with the released entries, and they are removed from the unreleased section. Entries added after the tag stay unreleased. So does a released entry that was edited after the tag, because it no longer matches. The release warns in its log and in the pull request, and names the entry to remove before the next release.
- The version, version references and next development version are set, and the hooks that edit files run again. When the branch already has a higher version, only the changelog and the release references are updated, and the hooks do not run. No version is ever lowered.

A project without a changelog, or with [generated notes](#github-release-notes), only gets the version changes. When nothing changes, there is no commit and no pull request.

When the update fails, the package is already published. The run fails and says what is missing, and a rerun makes only the missing update. A `release/` branch that has the update for this version is used as it is. Until the update is on the branch, a new release from that branch stops when the changelog lacks the section of the last release, because it would publish the same entries again. A last release whose tagged commit already had its section needs no update.

### Failures and Reruns

The tag is public before anything is checked, so a release can fail and leave a tag without a release. A dry run of the same version from the branch finds most problems before the tag is pushed.

- When the cause is outside the code, run the workflow again, or dispatch it on the tag. Either finishes the same release.
- When the code has to change, push a new version. A pushed tag counts as a release only once its version is in the registry, or has a GitHub Release where there is no registry. Until then, later releases ignore it when they compare versions, look for a missing update and choose where the notes start.

The date is the one in an annotated tag, and the date of the tagged commit for a lightweight tag. A rerun on another day then builds the same files. Generated notes are read from the GitHub Release once it exists, because the message of the tag belongs to the person who pushed it. A GitHub Release that a person already created for the tag keeps its notes.

Push one release tag at a time. GitHub starts nothing when more than three tags are pushed at once, and a waiting release is cancelled when another one queues. A cancelled release is run again from its tag.

In such a project, a maintainer releases by pushing the tag, and not by running the release on their machine. That would push the tag as the maintainer, and start a second release.

### Who Can Release

Anyone who can push a matching tag can start a release, and the workflow file is the one at the tagged commit. A project limits this with a tag ruleset for `v*.*.*`, and with the [environment](#release-environment) of the release job, which must allow these tags and can require a reviewer. The check that a release branch has the commit does not replace them, because it is part of the workflow at that commit. A project with such a ruleset releases only from pushed tags, unless the job's token can bypass it.

## Semantic Releases

A semantic release is opt-in. It chooses the version from [Conventional Commits](https://www.conventionalcommits.org/) since the highest stable release that [belongs to the branch](#after-it-is-merged). A shallow clone fails.

A breaking change selects a major version, even from `0.x`. A feature selects a minor version. A fix, a performance change or a revert selects a patch. A revert cancels its original. Without any of these, the release stops before any edit, unless a version is given.

With [tag-only releases](#tag-only-releases), a run without a given version from the source commit of a stable release finishes that release, the highest one when there are several. It does not choose another version.

The first release is `1.0.0`. An explicit version must be stable and higher than the previous release.

Semantic releases are stable and run from the default branch only. They reject prereleases and [maintenance branches](#release-branches), since commit history could select a version that belongs to another line.

The version is decided once, and later steps reuse the decision. The notes are generated from the same commits. .NET takes only the version from the commits, and its notes from the changelog or GitHub.

The next development version after a semantic release is off by default.

## Git and Tags

A release tag is never moved or deleted. The only tags that move are [floating tags](#floating-tags), and the only tags deleted are old [channel builds](#prerelease-channels) with `keep`.

Pushes are atomic and never forced. A remote that already contains the release is left as it is.

Release and version commits use a configurable Git identity, by default the GitHub Actions bot. Git is run with argument lists, not through a shell.

### Release Branches

Releases run from the default branch, which is discovered and never assumed to be the current one. `branches` lists exact names that replace it. The commit and next version go to the branch the release ran from, directly or [through a pull request](#releases-through-tags-and-pull-requests). A [tag-only release](#tag-only-releases) pushes neither to the branch. A release from a listed branch other than the default is not marked latest.

### Floating Tags

Floating tags are opt-in: `major` moves `vX` and `minor` moves `vX.Y`. They move after the release tag is pushed and the GitHub Release exists.

Only stable releases move them, and only forward, so a patch of an older line leaves `vX` alone. The push expects the values that were read. A floating tag on a commit without a release tag of its line stops the release before anything is published.

## GitHub Releases

The GitHub Release is created after the tag is on the remote, and never creates a tag. Its tag and title are the release tag. Its notes are the released changelog section or the generated notes. GitHub may not see a pushed tag right away, so a library waits for the tag or retries the creation, up to 6 times, 5 seconds apart, or names the release commit when it creates the release.

A rerun finds the release by its tag, reuses what matches and uploads what is missing. It corrects a wrong prerelease or latest flag. It keeps the notes of a release that exists, even when a person edited them.

A GitHub-only release publishes no package to a registry. Everything else is the same, and trusted publishing is skipped.

## Prerelease Channels

A channel publishes a build of every tested commit, such as `1.3.0-next.14`, without a release. Channels are declared in the configuration as a map of names to settings, and the release version selects one by name. A name has lowercase letters, digits and hyphens, starts with a letter, and is not a version word such as `major`.

- The version is `<next version>-<channel>.<n>`, so a build sorts before the release it previews. The next version is the one [on the branch](#versions). With [tag-only releases](#tag-only-releases), it can come from the last stable release instead. Ruby publishes the gem as `1.3.0.pre.next.14`.
- `<n>` is one more than the highest tag of this channel and base version on the remote, starting at 1. Numbers are never reused.
- The version change is committed only to the tag, or not at all with [`tag-updates`](#a-tag-on-the-source-commit) set to `none`. Only the tag is pushed. No branch, changelog or next version changes.
- The tag is pushed before publishing to a registry, because the tag reserves the number.
- The GitHub Release is a prerelease and never the latest.
- The destinations default to GitHub alone, because registry versions are permanent.
- The tested commit is in the history of a release branch and may be behind its tip.
- After CI, the build is made for the branch that CI ran on.
- A rerun on a commit that already has a build of the channel finishes that build and keeps its version, even after a newer stable release.
- An earlier job may choose the build's version and pass it on as an exact version. That is still a build of the channel, with the destinations and settings of the channel, and not an ordinary prerelease. With tag-only releases, it stays accepted when a stable release is published in between.
- Builds of a channel run one at a time.

`keep` limits how many builds stay on GitHub. After a build, older GitHub prereleases of the channel are deleted with their tags, the release first. The current build, stable releases, drafts and other channels stay. Registry versions are never removed. npm and Rust also keep the highest build of each version, and Ruby of each unreleased version, which numbers the next one. .NET keeps the tags of a channel that publishes to nuget.org, because the packages point at them. It removes the tag of a draft, though the draft stays.

## Artifacts

The packages are built once, checked, and published exactly as checked. Publication never rebuilds them into different bytes. Ruby builds again in the publication process and checks the files against the attested digests.

Builds are reproducible where the tools allow it, with every build and package command getting `SOURCE_DATE_EPOCH`, set to the time of the source commit.

Before publication, a release checks each package. Files that are not build output must match Git at the release commit, unless they were downloaded, or the project lists them as generated and Git does not track them. The exact archive is installed or exercised in a temporary consumer where the ecosystem allows it.

### Release Assets

A release may attach files that the project builds. Three settings work together: the command that builds them, the globs that select them, and the command that checks them.

- The assets are selected by [globs](#file-globs). Duplicate names and names GitHub would change are rejected.
- The files are copied unchanged, with an inventory `<name>-<version>.assets.json` that lists the version, the commit, and each file's name, size and SHA-256. The inventory is attached too.
- The check command runs on the copies, not on the build output.
- The commands leave the checkout unchanged.
- A published asset is never replaced. One with the same name and SHA-256 is reused, and one with other bytes stops the release.

Package archives attached to a GitHub Release may be replaced when the registry is the record of their contents.

### SBOM

A release may have one software bill of materials (SBOM), named by the `sbom` key. It describes the packages, images and other assets of the release. The key is a path, or an object that asks the library to [generate](#generated-sbom) the SBOM. The project builds the file at a path, with a hook, the package command or an earlier job, and the library never edits it.

- It is SPDX 2 JSON, or CycloneDX JSON with a `serialNumber`, of at most 16 MiB. These are the limits of GitHub's attestations. A file that is missing, larger or in another format stops the release before anything is published. A channel build that publishes no files needs no SBOM and attaches none.
- It is a release asset, attached to the GitHub Release with or without an [attestation](#attestations). It is attached once when an asset glob also selects it. A release with an inventory lists it there. The `sbom` key needs the GitHub destination. Without that destination, the release stops before it changes anything.
- Like any asset, a rebuilt SBOM with other bytes stops a rerun once the first is attached. So a project that builds its own uses a fixed serial number and `SOURCE_DATE_EPOCH`, or [downloads](#downloads) one that an earlier job built.
- When an image has a base with operating system packages, the SBOM must list those too. A library cannot tell that they are missing from an SBOM that the project builds, so its documentation says so.

#### Generated SBOM

`{ generate = "cyclonedx" }`, in the syntax of the configuration file, is all that a project needs to publish an SBOM of its package. The library runs an existing generator of its ecosystem, so the project scripts nothing. Swift also needs `assets`, and a runner with Swift 6.4 or later, which `macos-26` does not have.

| Library | Generator | Versions Come From |
| --- | --- | --- |
| npm | `npm sbom` | `package-lock.json` |
| Ruby | `bundler-sbom`, a dependency of the library | `Gemfile.lock` |
| Rust | `cargo-cyclonedx`, built into the library | `Cargo.lock` |
| .NET | The `CycloneDX` tool, which npr installs in a temporary directory | The NuGet restore |
| Swift | `swift package generate-sbom`, from Swift 6.4 | `Package.resolved` |

- A generator that is a dependency or that the library installs has an exact version. One that comes with the ecosystem's own tools has theirs. When the generator is missing, or a lockfile that the table names is not in the checkout, the release stops before anything is published and says what to do. The lockfile need not be committed, because the release job may write it. With [`tag-updates`](#a-tag-on-the-source-commit) set to `none`, Git must ignore a lockfile that the job writes.
- The document is CycloneDX JSON, and its CycloneDX version depends on the generator. `cyclonedx` is the only format. Its asset is always `sbom.cdx.json`, because a release has one SBOM. Another asset with that name stops the release.
- The main component is the released package, with its name, release version and, if it is published to a registry, package URL. In a release of several packages it is the main package of the configuration, or the first one listed, and not the first one published. The others are components.
- A package URL names a package in a registry. So a package of the repository that is never published there, such as a Rust crate with `publish = false`, has a name and version but no package URL. Otherwise a scanner could match another package with that name.
- It lists the direct and indirect dependencies of the package, at the versions that the release resolved. Someone who installs the package may get other versions that its ranges allow, and the documentation says so. It leaves out dependencies used only for development or tests, and packages of the repository that the released ones do not depend on. It keeps those needed to build the package on a user's machine, such as Rust build dependencies. A generator may also list optional dependencies.
- The same commit, lockfile and generator give the same bytes. The library replaces what the generator takes from the clock, chance or the machine. The time is `SOURCE_DATE_EPOCH`, the serial number is a UUID computed from the rest of the document, and there are no local paths. Without a committed lockfile a rerun may find newer dependencies, and an update of the runner may change the generator. The bytes then differ, and the rerun stops as for any other asset. So the documentation recommends committing the lockfile.
- The SBOM is public, so the library removes user names, passwords and tokens from the URLs of dependencies. Error messages leave them out too. In a file that `include` lists, it removes user names and passwords, but may keep a token elsewhere in a URL, so the documentation says to check the file.
- Generating leaves the checkout unchanged. There is no separate command for it.
- For a release with images, the library lists each image in the same document, and the operating system packages that it reads from the apk or dpkg database in the image files. An `os-release` file or package database over 64 MiB, or more than 256 MiB of them in one image, stops the release. The library needs no scanner and no Docker. An operating system whose packages it cannot read stops the release, because a partial list looks complete. A `FROM scratch` image is listed without packages.
- For a release of its own assets, it lists the package that the configuration names and its dependencies.
- `include` lists CycloneDX files of the project, for what the library cannot find itself, such as npm packages that a `Dockerfile` copies into an image. The library adds their components and dependencies, and puts the file name in front of each reference, so files cannot conflict. It leaves out their metadata and annotations, which change with each run of a tool. It also leaves out evidence, signatures, and the package URL of an npm package that the file marks as private. A file with anything else that it would have to leave out stops the release before anything is published.
- A library without support for images or its own assets makes asking for such an SBOM an error, before the release changes anything. That project needs the path of an SBOM that it builds. Swift differs, because its release files are normally built from the package. There it is an error only with images, and the documentation says that the SBOM lists only Swift packages and not what other files contain.

### Downloads

A release may include files that other jobs, earlier releases or the web provide. The sources are artifacts of the current workflow run, assets of releases of the same repository, and HTTPS URLs pinned by SHA-256. A release never searches other runs or picks the latest build, and never downloads its own recovery artifacts.

Files go into empty directories that Git ignores. Two downloads with the same path fail, and an archive entry cannot leave its directory. A rerun in the same attempt reuses the files. A new attempt downloads again. .NET and Swift download again on every run.

## Container Images

A release may push images that the project built to OCI registries. The images are release assets, one `docker save` or OCI layout file per platform, and are never rebuilt. The library speaks the registry protocol itself, so no Docker is needed.

- The files of one repository make one multi-platform index. Two files for one platform fail.
- The registries are checked read-only before the tag. The images are published after the GitHub Release.
- A stable version is tagged `X.Y.Z`, `X.Y` and `latest`. A prerelease or channel build takes no tags and publishes no image.
- A version tag is never replaced. It is reused when it holds the same image, and stops the release when it holds another.
- `X.Y` and `latest` never move to an older version.
- The GitHub token goes only to `ghcr.io`. Every other registry takes its login from named environment variables. When one is not set, the release stops before it publishes anything and names the variable. Verification needs no login for a public image.
- Credentials go only to the registry and its HTTPS token service. Redirects are not followed and requests are not retried.
- Registries are independent. Each is tried, and every failure is reported. A rerun writes only what a registry lacks, which needs the same image bytes.

## Attestations

`attestations` is a list of kinds. It is empty by default, so it needs no new permission until asked for.

| Kind | What It Signs |
| --- | --- |
| `build-provenance` | The workflow that released the files and images, and the commit it ran on, which is not the released one with the [`commit` input](#releasing-an-earlier-commit) |
| `sbom` | The release's [SBOM](#sbom), for the same files and images |

The kinds are independent, so `sbom` alone signs no provenance. Asking for `sbom` without an `sbom` key in the configuration stops the release before it changes anything.

Every published file is attested, including release assets and their inventory. So is every [container image](#container-images) the release publishes, by the digest it will have in the registry. That is the digest of the index, so the manifest of a single platform has no attestation of its own. Images need no setting of their own.

Everything is attested before anything is published or pushed, so a failed attestation publishes nothing. Each attempt signs a new attestation. Attestations are stored on GitHub, not in a container registry.

An attestation matches the exact bytes that the release prepared. nuget.org adds a signature to every package, so a `.nupkg` downloaded from there does not match. The one attached to the GitHub Release is not changed this way.

Provenance names the workflow that released a file. When another job built the file, it does not say how that job built it.

### Signers

The reusable workflow signs as the library's `release.yml`, and the composite action as the workflow that runs it. That workflow may be a shared one in another repository. Either way, the attestation belongs to the repository where the release ran.

## Verification

Verification checks the released version and the preserved bytes, never the current manifest or `HEAD`, which have moved on.

Lookups are retried a bounded number of times, and only while a version is absent. A version that is still not visible is reported as `not-visible`, or as a warning in Ruby, not as a failed release, and nothing is published again. Authentication, transport and checksum errors fail.

`verify` is read-only.

With `--attestations`, `verify` also requires an attestation of each kind it names, for every published file and image. An image is checked by the digest that its version tag has in the registry, which must be the digest of the preserved image. `verify` asks the container registry only for read access, so a public image needs no login and a private one does. A release still asks it for push access before it publishes anything. A missing attestation fails, and the error names the file or image. An older release that published images without attesting them fails too.

For `sbom`, the attestation must be in the format of the release's SBOM and have the same contents, so that an SBOM of another release does not pass. One matching attestation is enough, because a rerun can leave another SBOM signed for the same file. The comparison is of JSON values and not bytes, because signing rewrites the JSON. For example, `10.0` becomes `10`.

A library that verifies one package at a time, such as Rust, checks the files of that package. When only `build-provenance` is named, it may leave out the SBOM file, so that a package can be checked without it.

The [signer](#signers) must be a workflow of the project's repository or the library's `release.yml`. A shared workflow in any other repository is refused, even when it runs the library's composite action.

Ruby and Swift document the `gh attestation verify` commands instead. Swift also checks each attestation during the release, before the tag, with an image's computed digest. There the caller names the repository that signed, and any workflow in it is trusted.

## Hooks and Callbacks

Projects change a release with code hooks before and after each step, or with commands. The project's entry point for hooks is trusted code with release authority.

Hooks before and after preparation, and before the next version, may edit files, which go into that step's commit. With [`tag-updates`](#a-tag-on-the-source-commit) set to `none`, they may not. Other hooks leave files unchanged. A hook or a command must not make a commit or switch branches. The release stops when one does.

The success callback runs once, after the whole release, and never for a prepare, preflight or dry run. The failure callback runs once when a release fails. A failing callback never replaces the release's own error and never turns a failed run into a success.

## Reviewed Releases

A reviewed release publishes a commit that is already merged and carries a trusted signed tag on the remote. It never edits, commits, tags, pushes or bumps. It keeps every publication check. It releases only from listed branches and rejects channels. Only Ruby has it.

## Security Invariants

These hold in every library.

- Never publish anything that was not checked, and never publish a release from a dirty or stale checkout.
- Never overwrite a published version, release tag, release asset or image version tag.
- Never retry a publication automatically.
- Send a credential only to the service it is for, never to a redirect, a signed storage URL or a download URL.
- Never print or persist a credential. Saved state holds no credentials.
- Preflight and dry runs never push or publish.
- Project commands, hooks and configuration code are trusted and run with release permissions, so they run only from a release branch, or from a [pushed tag](#releases-from-a-pushed-tag) on a commit in its history. A pull request never dispatches a publishing workflow.
- Tests of a release never contact a real registry, GitHub or container registry.

## Names

Public names and release order match across libraries, unless a language or registry requires a difference. The library's design document records the reason. [Names](design/names.md) lists the commands, inputs, configuration keys, environment variables, hook steps and types, and how each is spelled. Ruby exposes its steps as Rake tasks. Ruby and Swift have no `verify` command, and Swift has no `prepare` command.

## Public Parameters

Public parameters take values that say what they mean, not true/false switches. This covers workflow and action inputs, configuration keys, command line flags and documented outputs. `dry-run` is the exception and stays a boolean. A boolean already released stays until a breaking release replaces it. Never add a new one.
