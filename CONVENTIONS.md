# Conventions

These rules apply to every library listed in the [README](README.md#libraries). If you are an agent working in one of them, follow these rules along with the repository's own instructions. Build, test and safety rules stay in each repository.

## Design Rules

- Public parameters take values that say what they mean, not true/false switches. This covers workflow and action inputs, configuration keys, command line flags and documented outputs. `dry-run` is the exception and stays a boolean. A boolean already released stays until a breaking release replaces it. Never add a new one.
- Command names, workflow inputs and release order match across libraries, unless a language or registry requires a difference. Record the reason for it in that library's design document.

## Feature Parity

When you add, change or remove a feature, or fix a bug the others may share:

1. Check each other library's default branch and open PRs and issues to see whether it already has the change.
2. Before finishing, show the user a short list saying for each library whether it has the change, needs it, or why it does not apply. Ask which ones to update.
3. Do not change another library without the user's approval. Each approved change gets its own PR in that repository. Offer to open an issue for each one that is deferred.
4. Match names, configuration keys, defaults and behavior, using each language's conventions. Say where they have to differ.
5. Include the same list in the PR description under `### Sibling Parity`.

## Feature Map

[FEATURES](FEATURES.md) describes how shared features behave and maps which library has which. Read it before changing a feature. A change that adds, changes or removes a feature in any library is not finished until the map is updated, so offer a PR here along with it. Add a row for a new feature, with a value for every library. Mark a merged but unreleased feature as unreleased, and remove the mark when it ships.

## Blog Post

The post is `_posts/2026/2026-11-12-releases-as-code.markdown` in [dblock/code.dblock.org](https://github.com/dblock/code.dblock.org). If a change makes it wrong or incomplete, such as its examples, what a library lacks, or how they differ, tell the user and offer to update it. Describe only released features.

## README Layout

Every library's README has these parts in this order: logo, title, badges, a bold one-line tagline, what the library does, links to the others, then `Installation`, `Usage`, `Extending the Workflow`, `Documentation`, `Contributing` and `License`. Leave out a section that does not apply. `Configuration` follows `Usage` where a library has it. When you change this layout in one library, change it in all of them.

## README Links

Each library's README links to all the others, to this repository and to the post. When a library is added or renamed, update the list in this repository, the README in every library, and the post.
