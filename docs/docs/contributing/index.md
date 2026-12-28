---
myst:
  html_meta:
    "description": "Set up the repository of Plone Form Block, check a change, and update the documentation."
    "property=og:description": "Set up the repository of Plone Form Block, check a change, and update the documentation."
    "property=og:title": "Contribute to Plone Form Block"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🤝 Contribute to Plone Form Block

This guide shows you how to set up the repository for development and check a change.
The repository is [`plone/form-block`](https://github.com/plone/form-block).

(contributing-layout-label)=

## 🧭 Find your way around

The repository is a [repoplone](https://github.com/plone/repoplone) monorepo.
`repository.toml` lists its apps and packages, and the `Makefile` and the CI read their settings from it.

| Folder | Holds |
| --- | --- |
| `backend/` | The backend app: `demo`, a Plone project that installs `plone.formblock`. |
| `volto/` | The Volto app that develops the Volto add-on, with Volto checked out in `volto/core`. |
| `aurora/` | The Plone Aurora app that develops the Aurora add-on. |
| `packages/plone-formblock/` | The backend add-on `plone.formblock`. |
| `packages/form-block/` | The logic that both frontend add-ons share. |
| `packages/volto-form-block/` | The Volto add-on. |
| `packages/aurora-form-block/` | The Aurora add-on. |
| `docs/` | This documentation. |

The `Makefile` at the root runs the targets of each folder.
`make help` lists them.

(contributing-prerequisites-label)=

## 📋 Install the prerequisites

-   Node.js 24, with pnpm through Corepack
-   Make, Git, and [jq](https://jqlang.org/)
-   [uv](https://docs.astral.sh/uv/), for the backend and to read `repository.toml`
-   Docker, for the container images and the local stack, optionally

(contributing-install-label)=

## 🚀 Install and start

```shell
git clone https://github.com/plone/form-block.git
cd form-block
make install
```

`make install` installs the backend app and the add-on in `.venv`, at the root of the repository, both apps, and the build of the core.

Create the demo sites once, then start the backend and a frontend, each in its own terminal session.

```shell
make backend-create-site
make backend-start
make volto-start
make aurora-start
```

The backend runs at `http://localhost:8080`, with `admin` as user and password.
It has a site with example forms for each frontend.

| Frontend | Address | Site |
| --- | --- | --- |
| Volto | `http://localhost:3000` | `volto` |
| Plone Aurora | `http://localhost:3100` | `aurora` |

After you change the example forms in a site, `make -C backend update-example-content` exports them to the demo.

(contributing-checks-label)=

## ✅ Check a change

| Command | Checks |
| --- | --- |
| `make lint` | The backend's lint, and ESLint, Prettier, and Stylelint in both apps |
| `make format` | Fixes what `make lint` reports and can fix |
| `make test` | The backend's tests, and the unit tests of the core and both add-ons |
| `make i18n` | The messages of the Volto add-on, and the keys of the Aurora add-on |
| `make storybook-build` | Builds the Storybooks of both apps, composed, in `.storybook-build` |
| `make storybook-test` | Renders every story of the build, runs its play function, and checks its accessibility |

The Storybook is published at [`plone.github.io/form-block/storybook`](https://plone.github.io/form-block/storybook/), next to this documentation.

(contributing-core-label)=

## 🧠 Work on the core

Put logic in `packages/form-block/`, as functions with tests.
The components of the add-ons only draw its results.

Code that only editors need goes in `src/editor/`.
Do not export it from `src/index.ts`: visitors would download it.
The apps use the build of the core.
Build it again after a change.

```shell
make -C aurora build-deps
```

(contributing-acceptance-label)=

## 🧪 Run the acceptance tests

The acceptance tests of both apps use Playwright.
They run against the acceptance server of the demo project, on port 55001.
Run each command after the first one in its own terminal session.

```shell
make -C volto install-acceptance
make acceptance-backend-start
make acceptance-volto-dev-start
make acceptance-volto-test
```

`make acceptance-aurora-dev-start` and `make acceptance-aurora-test` do the same for Plone Aurora.

(contributing-docs-label)=

## 📚 Update the documentation

The documentation is a Sphinx project in `docs/`, written in MyST Markdown.
It builds with the virtual environment of the backend app, `.venv` at the root of the repository.

```shell
make docs-install
make docs-livehtml
```

`make docs-livehtml` serves the documentation at `http://localhost:8050`, and rebuilds it when a page changes.
Before you push, run the checks of CI.

```shell
make -C docs build
make -C docs vale
make -C docs linkcheckbroken
```

The screenshots in `docs/docs/_static/screenshots/` are generated, never captured by hand.
`docs/scripts/capture_screenshots.py` creates a page with a form through the REST API, then photographs it in Volto and in Plone Aurora.
Start the backend and both apps, then run the script.

```shell
make docs-screenshots
```

(contributing-news-label)=

## 📰 Add a news fragment

Each change needs a news fragment in the `news/` folder of the package it changes.
Changes to the repository itself go in the root `news/` folder.

| Package | Folder |
| --- | --- |
| `plone.formblock` | `packages/plone-formblock/news/` |
| `@plone/volto-form-block` | `packages/volto-form-block/news/` |
| `@plone/aurora-form-block` | `packages/aurora-form-block/news/` |
| `@plone/form-block` | `packages/form-block/news/` |

Name the fragment after its issue and type, such as `37.feature`.
A change without an issue takes a `+` and a short name, such as `+smooth.feature`.

`uvx --prerelease=allow repoplone changelog check` lists the folders that still need a fragment.

(contributing-stack-label)=

## 🐳 Run the local stack

`docker-compose.yml` runs the backend image and both frontend images behind Traefik.

Create the sites before you start the stack for the first time.

```shell
make stack-create-site
make stack-start
```

Volto then answers at `http://volto.form-block.localhost`, and Plone Aurora at `http://aurora.form-block.localhost`.
These variables change the stack:

| Variable | Default | Meaning |
| --- | --- | --- |
| `STACK_BASE_HOSTNAME` | `form-block.localhost` | The end of both addresses |
| `STACK_VERSION` | `latest` | The release to run, as the tag of the images |
| `STACK_PROFILES` | `volto aurora` | The frontends to start, for the `make` targets |

An image that can't be pulled is built from your checkout.
`make stack-rm` removes the stack and its data.

(contributing-release-label)=

## 🚢 Release the packages

The four packages share one version, in `version.txt`.
A maintainer cuts a release with repoplone.
Publishing the release on GitHub runs the `release.yml` workflow.
It builds all the packages first, then publishes `plone.formblock` to PyPI, and the core and both add-ons to npm.

Both registries use trusted publishing for this repository, the `release.yml` workflow, and the `release` environment.
A maintainer approves the release once, in that environment, after all the packages are built.
That one approval covers every package.
