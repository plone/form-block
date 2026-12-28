# Form Block demo backend

A Plone project to develop and try [`plone.formblock`](../packages/plone-formblock).
It is not published.
It installs the add-on from `packages/plone-formblock`, together with the four captcha providers that the add-on supports.

## Sites

`make create-site` creates one Plone site for each frontend, because Volto and Plone Aurora store the blocks of a page in different ways.

| Site | Profiles | Frontend |
|---|---|---|
| `volto` | `demo:default`, `demo:volto` | Volto, at http://localhost:3000 |
| `aurora` | `demo:default`, `demo:aurora` | Plone Aurora, at http://localhost:3100 |

Run it with `DELETE_EXISTING=1` to create the sites again from scratch.

## Commands

| Command | What it does |
|---|---|
| `make install` | Creates the virtual environment, at the root of the repository, and installs Plone |
| `make create-site` | Creates the two sites, with their example content |
| `make start` | Starts Plone at http://localhost:8080 |
| `make test` | Runs the tests of the add-on and of this project |
| `make lint` | Checks the code of the add-on and of this project |
| `make update-example-content` | Exports the content of the two sites into this package |

The forms print the emails they send in the terminal that runs `make start`.
