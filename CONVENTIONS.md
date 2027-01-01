# Conventions

These rules apply to every library listed in the [README](README.md#libraries). If you are an agent working in one of them, follow these rules along with the repository's own instructions. Build, test and safety rules stay in each repository.

## Design Rules

[DESIGN](DESIGN.md) is the design that the libraries share. Follow it, including its rules for [public parameters](DESIGN.md#public-parameters).

- A change to common behavior updates [DESIGN](DESIGN.md). Offer a PR here along with it.
- A library's documents say how to use it and where it differs from the common design, with the reason. They link to [DESIGN](DESIGN.md) for common behavior instead of repeating it.
- A library does not describe itself by reference to another library, such as "like ruby-gem-release". Link to the common design instead.

## Feature Parity

When you add, change or remove a feature, or fix a bug the others may share:

1. Check each other library's default branch and open PRs and issues to see whether it already has the change.
2. Before finishing, show the user a short list saying for each library whether it has the change, needs it, or why it does not apply. Ask which ones to update.
3. Do not change another library without the user's approval. Each approved change gets its own PR in that repository. Offer to open an issue for each one that is deferred.
4. Match names, configuration keys, defaults and behavior, using each language's conventions. Say where they have to differ.
5. Include the same list in the PR description under `### Sibling Parity`.

## Feature Map

[FEATURES](FEATURES.md) maps which library has which feature. Read it before changing a feature. A change that adds, changes or removes a feature in any library is not finished until the map is updated, so offer a PR here along with it. Add a row for a new feature, with a value for every library. Rows here, and sections in [DESIGN](DESIGN.md), go from what every project uses to what few projects need. Use the statuses that the map defines, and update them when a feature is merged and when it ships.

## GitHub Actions

Each library locks the actions its workflows use in `.github/workflows/actions.lock`, a [workflow dependency lockfile](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles). GitHub runs only the locked commits, and rejects one that is not reachable from its tag in the action's own repository. A commit SHA in a workflow has no such check.

- A workflow names an action by its full version tag, such as `actions/checkout@v7.0.1`, never a branch or a partial version such as `v7`. An action that publishes no full version, such as `dtolnay/rust-toolchain`, uses the tag it has. This includes the reusable release workflow, whose actions the library's lockfile locks for every project that calls it.
- The composite action keeps a full commit SHA for every action, with the version in a comment, and the same versions as the reusable workflow. A project that runs it may have no lockfile, and a tag there would have no check.
- A workflow runs the library's own action as `$/`, never `./`. The lockfile cannot cover the actions that a `./` action uses. `$/` runs the action at the workflow's own commit, and the lockfile locks its actions.
- The lockfile does not cover a call to a reusable workflow in another repository either. Such a call keeps a full commit SHA with the version in a comment.
- Run `gh actions-lock`, from the [gh-actions-lock](https://github.com/github/gh-actions-lock) extension, after adding a workflow or an action. Never edit the lockfile by hand. Dependabot updates the tags, the SHAs and the lockfile.

## Blog Post

The post is `_posts/2026/2026-11-12-releases-as-code.markdown` in [dblock/code.dblock.org](https://github.com/dblock/code.dblock.org). If a change makes it wrong or incomplete, such as its examples, what a library lacks, or how they differ, tell the user and offer to update it. Describe only released features.

## README Layout

Every library's README has these parts in this order: logo, title, badges, a bold one-line tagline, what the library does, links to the others, then `Installation`, `Usage`, `Features`, `Documentation`, `Contributing` and `License`. Leave out a section that does not apply. `Configuration` follows `Usage` where a library has it. When you change this layout in one library, change it in all of them.

### Features Section

`Features` shows what the library can do and where to read about it. Each feature is one list item: its name, linked to the section that explains it, and what it does. For example, with the library's own links:

```markdown
## Features

- [Floating Tags](docs/configuration.md#floating-tags), such as `v1` and `v1.2`, follow the latest release.
- [SBOMs](docs/configuration.md#sbom) list what is in a release. From 0.9.0, the library generates one or uses yours, and can [sign it](docs/actions.md#attest-an-sbom) for every published file and image.
```

Use these names, in this order, and leave out what the library does not have:

1. Trusted Publishing
2. Changelogs
3. Dry Runs
4. Release Approval
5. Recovery
6. Several Packages per Release
7. Version and Release References
8. Markdown Section Editing
9. Next Development Version
10. Releases Through Tags and Pull Requests
11. Floating Tags
12. Semantic Releases
13. Maintenance Branches
14. Prerelease Versions
15. Prerelease Channels
16. GitHub-Only Releases
17. Release Assets
18. Files Built Elsewhere
19. Archive Checks
20. Container Images
21. Build Provenance
22. SBOMs
23. Verification
24. Hooks and Project Commands
25. Testing a Release
26. Pinned Runners and Containers
27. Custom Jobs

Say crates, gems or packages, as the ecosystem does. `Trusted Publishing` also links to the setup of a new package. Put a feature that is not in this list after the closest one, and add it here when a second library has it.

A line claims only what the linked section says. When a feature is not in the published version yet, the line names the first version that has it.

### Documentation Section

`Documentation` links to every page of the documentation. It has a line for SBOMs that links to how to configure or generate one, how to sign it, and how to verify it.

A change that adds a feature, or a documentation page, updates the README in the same PR.

## README Links

Each library's README links to all the others, to this repository and to the post. When a library is added or renamed, update the list in this repository, the README in every library, and the post.
