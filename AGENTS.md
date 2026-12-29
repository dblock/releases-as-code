# Agent Instructions

This repository holds the common [design](DESIGN.md) and [conventions](CONVENTIONS.md) that other repositories' agents read from the `master` branch, so a change here applies to all of them at once. Keep the rules short and about behavior the libraries share. State each design rule once, in [DESIGN](DESIGN.md). Keep Markdown paragraphs on one line.

The Mermaid diagrams in [README](README.md#how-it-works) and [DESIGN](DESIGN.md) show the release workflow. All are sequence diagrams with the same participants in the same order: the maintainer, GitHub, the release workflow and the registry. When a design change affects what a diagram shows, such as the steps, their order or their conditions, update the diagram in the same pull request, and check that it renders on GitHub.
