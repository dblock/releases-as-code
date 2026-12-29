# Releases as Code

[Releases as Code](https://code.dblock.org/2026/11/12/releases-as-code.html) libraries are written and tested in the same framework as the rest of your code, so they fit your use cases perfectly. Your releases are testable. You don't find out that your release scripts are broken when you release.

The libraries support many kinds of projects, from a single package to a workspace of packages that share a version, a container image, or a project with only a GitHub Release. You can give the version yourself, use the next one your project already names, or have it worked out from commit messages. You can ship stable releases, prereleases, channels such as `next`, and fixes to older versions from maintenance branches. A release can push to the release branch, or, where branch protection prevents that, push only a tag. It can attest where packages and container images were built, and publish a signed software bill of materials (SBOM) that lists what is in them. Start with a short configuration file and add hooks or your own code when you need more. See [features](FEATURES.md).

Having a reliable release machine is now critical given the large amount of security vulnerabilities being reported and fixed. For example, using [ruby-gem-release](https://github.com/dblock/ruby-gem-release), Grape [released a zillion versions in a day](https://github.com/ruby-grape/grape/issues/3249) (actually 20 in six days, including 14 security fixes).

<a href="video/releases-as-code.mp4"><img src="video/poster.jpg" alt="Play the Releases as Code video" width="540"></a>

[▶ Watch the Video](video/releases-as-code.mp4) (27 seconds, with sound)

## Libraries

<a href="https://github.com/dblock/npm-package-release"><img src="assets/npm-package-release.png" alt="npm-package-release logo" width="100" height="100"></a>
<a href="https://github.com/dblock/ruby-gem-release"><img src="assets/ruby-gem-release.png" alt="ruby-gem-release logo" width="100" height="100"></a>
<a href="https://github.com/dblock/rust-crate-release"><img src="assets/rust-crate-release.png" alt="rust-crate-release logo" width="100" height="100"></a>
<a href="https://github.com/dblock/nuget-package-release"><img src="assets/nuget-package-release.png" alt="nuget-package-release logo" width="100" height="100"></a>
<a href="https://github.com/dblock/swift-package-release"><img src="assets/swift-package-release.png" alt="swift-package-release logo" width="100" height="100"></a>

- [npm-package-release](https://github.com/dblock/npm-package-release) (JavaScript)
- [ruby-gem-release](https://github.com/dblock/ruby-gem-release) (Ruby)
- [rust-crate-release](https://github.com/dblock/rust-crate-release) (Rust)
- [nuget-package-release](https://github.com/dblock/nuget-package-release) (.NET)
- [swift-package-release](https://github.com/dblock/swift-package-release) (Swift)

## How It Works

A maintainer starts a release from GitHub Actions, and the library does the rest. [Release Order](DESIGN.md#release-order) has every step.

```mermaid
sequenceDiagram
    actor maintainer as Maintainer
    participant github as GitHub
    participant workflow as Release Workflow
    participant registry as Registry
    maintainer->>github: Merge changes with changelog entries
    maintainer->>github: Dispatch the release workflow
    github->>workflow: Start on the release branch
    workflow->>workflow: Check permissions and trusted publishing
    workflow->>workflow: Set the version, date the changelog and validate
    workflow->>workflow: Build once, check, preserve and attest
    workflow->>registry: Publish the packages
    workflow->>github: Push the commit and tag
    workflow->>github: Create the GitHub Release
    workflow->>github: Push the next development version
    workflow->>workflow: Verify
```

## Design

See [DESIGN](DESIGN.md) for the design that all the libraries share.

## Features

See [FEATURES](FEATURES.md) for which library has which feature.

## Conventions

See [CONVENTIONS](CONVENTIONS.md) for the rules that all the libraries follow.

## License

[MIT](LICENSE)
