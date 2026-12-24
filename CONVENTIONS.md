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

[FEATURES](FEATURES.md) maps which library has which feature. Read it before changing a feature. A change that adds, changes or removes a feature in any library is not finished until the map is updated, so offer a PR here along with it. Add a row for a new feature, with a value for every library. Mark a feature that is agreed or merged but not released as unreleased, and remove the mark when it ships.

## Blog Post

The post is `_posts/2026/2026-11-12-releases-as-code.markdown` in [dblock/code.dblock.org](https://github.com/dblock/code.dblock.org). If a change makes it wrong or incomplete, such as its examples, what a library lacks, or how they differ, tell the user and offer to update it. Describe only released features.

## README Layout

Every library's README has these parts in this order: logo, title, badges, a bold one-line tagline, what the library does, links to the others, then `Installation`, `Usage`, `Extending the Workflow`, `Documentation`, `Contributing` and `License`. Leave out a section that does not apply. `Configuration` follows `Usage` where a library has it. When you change this layout in one library, change it in all of them.

## README Links

Each library's README links to all the others, to this repository and to the post. When a library is added or renamed, update the list in this repository, the README in every library, and the post.
