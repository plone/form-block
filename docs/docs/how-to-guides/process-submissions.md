---
myst:
  html_meta:
    "description": "Run your own Python code when a visitor submits a form."
    "property=og:description": "Run your own Python code when a visitor submits a form."
    "property=og:title": "Process submissions with your own code"
    "keywords": "Plone, Volto, Plone Aurora, forms, plone.formblock"
---

# 🐍 Process submissions with your own code

This guide shows you how to run your own Python code for each submission, such as to create a ticket in another system.

(process-write-label)=

## ✍️ Write a processor

A processor is a subscriber that receives the submission, and runs when it is called.
Write it in `tickets.py`, in your package.

```python
from plone.formblock.interfaces import FormSubmissionContext
from plone.formblock.interfaces import IFormSubmissionProcessor
from zope.component import adapter
from zope.interface import implementer

import logging


logger = logging.getLogger(__name__)


@implementer(IFormSubmissionProcessor)
@adapter(FormSubmissionContext)
class CreateTicket:
    """Creates a ticket for each submission."""

    order = 3

    def __init__(self, context: FormSubmissionContext):
        self.context = context

    def __call__(self) -> None:
        if self.context.block.get("title") != "Support":
            return
        for record in self.context.get_records():
            logger.info("%s: %s", record["label"], record["value"])
```

Processors run from the lowest `order` to the highest.
The add-on sends emails with order `1`, and stores the answers with order `2`.

(process-register-label)=

## 🔌 Register it

Register it in the `configure.zcml` of your package, then restart Plone.

```xml
<configure xmlns="http://namespaces.zope.org/zope">

  <subscriber factory=".tickets.CreateTicket" />

</configure>
```

The constructor receives an object with these attributes.

| Attribute | What it is |
| --- | --- |
| `context` | The page with the form |
| `block` | The data of the block, with its settings and its schema |
| `form_data` | The answers, by the id of the field |
| `request` | The request |
| `addresses` | The addresses of the emails, as {ref}`submissions-verified-label` explains |

`get_records()` returns the answers with their labels, without the files.
`get_attachments()` returns the files.

(process-refuse-label)=

## 🚫 Refuse a submission

Raise `BadRequest` to refuse a submission.
The visitor sees your message.

```python
from zExceptions import BadRequest


raise BadRequest("The registration is closed.")
```

Any other exception goes to the log of Plone.
The visitor then sees a message that asks them to try again.

```{warning}
An email that a processor already sent can't be taken back.
Use an `order` lower than `1` for a processor that refuses submissions.
```

(process-event-label)=

## 📣 Listen to submissions instead

To react to every submission without a place in the order, subscribe to the event `IPostEvent`.
Plone notifies it after checking the answers, and before it runs the processors.

```xml
<subscriber
    for="plone.formblock.interfaces.IPostEvent"
    handler=".events.form_submitted"
    />
```

The handler receives the event, with the same object in `event.context`.
