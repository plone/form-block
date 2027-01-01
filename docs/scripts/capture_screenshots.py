# /// script
# requires-python = ">=3.12"
# dependencies = [
#     "pillow",
#     "playwright",
# ]
# ///
"""Capture the screenshots of the documentation, in Volto and Plone Aurora.

Start the backend, the Volto frontend, and the Plone Aurora frontend first
(``make backend-create-site``, ``make backend-start``, ``make volto-start``,
``make aurora-start``), then run ``make docs-screenshots`` from the
repository root.

The script prepares its content through the REST API, in the site of each
frontend: a page, ``Contact us``, with a form and three stored answers. The
browser only opens screens and photographs them. The window is 1180 pixels
wide, and each image is scaled down to 740 pixels, as the Plone documentation
style guide asks.
"""

from base64 import b64encode
from pathlib import Path
from PIL import Image
from playwright.sync_api import Browser
from playwright.sync_api import Locator
from playwright.sync_api import Page
from playwright.sync_api import sync_playwright
from urllib.parse import quote

import hashlib
import hmac
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request
import uuid


BACKEND = os.environ.get("BACKEND_URL", "http://localhost:8080")
VOLTO = os.environ.get("VOLTO_URL", "http://localhost:3000")
AURORA = os.environ.get("AURORA_URL", "http://localhost:3100")
USERNAME = os.environ.get("PLONE_USERNAME", "admin")
PASSWORD = os.environ.get("PLONE_PASSWORD", "admin")
# Plone Aurora signs its session cookie with COOKIE_SECRET, "default" if unset.
COOKIE_SECRET = os.environ.get("COOKIE_SECRET", "default")

CONTENT_ID = "contact-us"
TITLE = "Contact us"
BLOCK_ID = "contact-form"
VIEWPORT = {"width": 1180, "height": 860}
WIDTH = 740
TIMEOUT = 60_000
OUTPUT = Path(__file__).parents[1] / "docs" / "_static" / "screenshots"

#: Turns off transitions, animations and the blinking caret, so two runs give
#: the same images, and hides the buttons of the development tools.
STABILIZE = """
.tsqd-parent-container {
    display: none !important;
}
*, *::before, *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    caret-color: transparent !important;
}
"""

TOPICS = ["A question", "A problem", "An idea"]

#: The form of the example.
FORM = {
    "@type": "schemaForm",
    "title": "Write to us",
    "description": "We answer within two working days.",
    "submit_label": "Send",
    "show_cancel": False,
    "success": "Thank you! We received your message.",
    "thankyou": "You sent:\n${formfields}",
    "store": True,
    "data_wipe": 30,
    "send": False,
    "send_confirmation": False,
    "schema": {
        "fieldsets": [
            {
                "id": "default",
                "title": "Default",
                "fields": ["name", "email", "topic", "message"],
            }
        ],
        "properties": {
            "name": {
                "id": "name",
                "title": "Your name",
                "factory": "label_text_field",
                "type": "string",
            },
            "email": {
                "id": "email",
                "title": "Your email",
                "description": "We use it only to answer you.",
                "factory": "label_email",
                "type": "string",
                "widget": "email",
            },
            "topic": {
                "id": "topic",
                "title": "Topic",
                "factory": "radio_group",
                "type": "string",
                "widget": "radio_group",
                "values": TOPICS,
                "choices": [[topic, topic] for topic in TOPICS],
            },
            "message": {
                "id": "message",
                "title": "Message",
                "factory": "textarea",
                "type": "string",
                "widget": "textarea",
            },
        },
        "required": ["name", "email"],
    },
}

ANSWERS = [
    {
        "name": "Ada Lovelace",
        "email": "ada@example.com",
        "topic": "An idea",
        "message": "An engine for forms",
    },
    {
        "name": "Alan Turing",
        "email": "alan@example.com",
        "topic": "A question",
        "message": "Can forms think?",
    },
    {
        "name": "Grace Hopper",
        "email": "grace@example.com",
        "topic": "A problem",
        "message": "I found a bug",
    },
]


def api(
    site: str, method: str, path: str, token: str = "", body: dict | None = None
) -> dict:
    """Call the REST API of a site.

    :param site: The id of the site.
    :param method: The HTTP method.
    :param path: The path, relative to the site.
    :param token: The JSON Web Token of the user, if any.
    :param body: The JSON body of the request, if any.
    :returns: The JSON response, or an empty dictionary.
    """
    headers = {"Accept": "application/json", "Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(  # noqa: S310
        f"{BACKEND}/{site}{path}",
        data=json.dumps(body).encode() if body is not None else None,
        method=method,
        headers=headers,
    )
    with urllib.request.urlopen(request) as response:  # noqa: S310
        data = response.read()
    return json.loads(data) if data else {}


def get_token(site: str) -> str:
    """Log in to a site through the REST API.

    :param site: The id of the site.
    :returns: The JSON Web Token of the user.
    """
    credentials = {"login": USERNAME, "password": PASSWORD}
    return api(site, "POST", "/@login", body=credentials)["token"]


def sign_cookie(value: str | dict[str, str]) -> str:
    """Sign a cookie value as ``@plone/react-router`` does.

    :param value: The value to keep in the cookie.
    :returns: The signed value.
    """
    encoded = b64encode(json.dumps(value).encode()).decode()
    digest = hmac.new(COOKIE_SECRET.encode(), encoded.encode(), hashlib.sha256)
    signature = b64encode(digest.digest()).decode().rstrip("=")
    return quote(f"{encoded}.{signature}", safe="")


def aurora_cookies(token: str, url: str) -> list[dict]:
    """The cookies of a login in Plone Aurora.

    Each version of Plone Aurora ignores the cookies of the others.

    :param token: The JSON Web Token of the user.
    :param url: The address of the site.
    :returns: The cookies, for ``add_cookies`` of a browser context.
    """
    session = str(uuid.uuid4())
    values = {
        "aurora_auth": {"token": token, "session": session},
        "aurora_auth_session": session,
        # The only cookie, before Plone Aurora renamed it
        "auth_seven": token,
    }
    return [
        {
            "name": name,
            "value": sign_cookie(value),
            "url": url,
            "httpOnly": True,
            "sameSite": "Lax",
        }
        for name, value in values.items()
    ]


def page_blocks(site: str) -> dict:
    """The blocks of the example, as the frontend of the site stores them.

    :param site: The id of the site, ``volto`` or ``aurora``.
    :returns: The ``blocks`` and ``blocks_layout`` of the page.
    """
    if site == "volto":
        return {
            "blocks": {"title": {"@type": "title"}, BLOCK_ID: FORM},
            "blocks_layout": {"items": ["title", BLOCK_ID]},
        }
    form = {**FORM, "type": "ploneBlock", "id": BLOCK_ID, "children": [{"text": ""}]}
    title = {"type": "title", "children": [{"text": TITLE}]}
    return {
        "blocks": {"main": {"@type": "plate", "value": [title, form]}},
        "blocks_layout": {"items": ["main"]},
    }


def prepare(site: str, token: str) -> None:
    """Create the page of the example again, with its form and its answers.

    :param site: The id of the site.
    :param token: The JSON Web Token of the user.
    """
    try:
        api(site, "DELETE", f"/{CONTENT_ID}", token)
    except urllib.error.HTTPError as error:
        if error.code != 404:
            raise
    content = {"@type": "Document", "id": CONTENT_ID, "title": TITLE}
    api(site, "POST", "", token, {**content, **page_blocks(site)})
    api(site, "POST", f"/{CONTENT_ID}/@workflow/publish", token, {})
    for answer in ANSWERS:
        body = {"block_id": BLOCK_ID, "data": answer}
        api(site, "POST", f"/{CONTENT_ID}/@schemaform-data", body=body)


def save(page: Page, name: str, element: Locator | None = None) -> None:
    """Take a screenshot and scale it to the documentation width.

    :param page: The browser page.
    :param name: The file name, without extension.
    :param element: The element to photograph, or the whole window.
    """
    path = OUTPUT / f"{name}.png"
    page.add_style_tag(content=STABILIZE)
    page.mouse.move(0, 0)
    page.wait_for_timeout(800)
    (element or page).screenshot(path=path)
    with Image.open(path) as image:
        if image.width > WIDTH:
            height = round(image.height * WIDTH / image.width)
            image = image.resize((WIDTH, height), Image.Resampling.LANCZOS)
        image.save(path, optimize=True)
    print(f"Saved {path.name}")


def visitor(page: Page, site: str) -> None:
    """Capture the form, and what a visitor sees after submitting it.

    :param page: A browser page without a user.
    :param site: The id of the site, also the start of the file names.
    """
    page.goto(f"/{CONTENT_ID}", wait_until="networkidle")
    page.locator('[name="name"]').fill("Katherine Johnson")
    page.locator('[name="email"]').fill("katherine@example.com")
    page.get_by_text("A question", exact=True).click()
    page.locator('[name="message"]').fill("When do you open?")
    save(page, f"{site}-form")
    page.get_by_role("button", name="Send").click()
    page.get_by_text("We received your message").wait_for()
    save(page, f"{site}-thank-you")


def volto_editor(page: Page) -> None:
    """Capture the form builder and the stored answers in Volto.

    :param page: A browser page logged in to Volto.
    """
    page.goto(f"/{CONTENT_ID}/edit", wait_until="networkidle")
    page.get_by_role("heading", name="Write to us").click()
    page.get_by_role("button", name="Show Data").wait_for()
    page.wait_for_timeout(500)
    save(page, "volto-editor")

    page.get_by_text("Add field").click()
    dialog = page.get_by_role("dialog")
    dialog.locator("#field-title").fill("Phone")
    save(page, "volto-field")
    page.keyboard.press("Escape")

    page.goto(f"/{CONTENT_ID}/edit", wait_until="networkidle")
    page.get_by_role("heading", name="Write to us").click()
    page.get_by_role("button", name="Show Data").click()
    page.get_by_text("Items stored").wait_for()
    page.locator(".dt-wrapper").scroll_into_view_if_needed()
    save(page, "volto-data")


def aurora_editor(page: Page) -> None:
    """Capture the form builder and the stored answers in Plone Aurora.

    :param page: A browser page logged in to Plone Aurora.
    """
    page.goto(f"/@@edit/{CONTENT_ID}", wait_until="networkidle")
    # Selects the block, whose settings the sidebar then shows.
    page.get_by_role("heading", name="Write to us").click()
    page.locator("#sidebar").get_by_text("Captcha").first.wait_for()
    save(page, "aurora-editor")

    page.get_by_role("button", name="Add a field", exact=True).click()
    page.get_by_role("menuitem", name="Text", exact=True).click()
    page.get_by_role("dialog").get_by_label("Title").fill("Phone")
    save(page, "aurora-field")

    page.goto(f"/@@edit/{CONTENT_ID}", wait_until="networkidle")
    page.get_by_text("Stored answers").click()
    page.get_by_role("row").filter(has_text="ada@example.com").wait_for()
    page.get_by_role("link", name="Export data").scroll_into_view_if_needed()
    save(page, "aurora-data")


def capture(browser: Browser, site: str) -> None:
    """Prepare a site, and capture its frontend.

    :param browser: The browser.
    :param site: The id of the site, ``volto`` or ``aurora``.
    """
    token = get_token(site)
    prepare(site, token)
    url = VOLTO if site == "volto" else AURORA
    if site == "volto":
        cookies = [{"name": "auth_token", "value": token, "url": url}]
    else:
        cookies = aurora_cookies(token, url)
    options = {"viewport": VIEWPORT, "base_url": url}

    editor = browser.new_context(**options)
    editor.set_default_timeout(TIMEOUT)
    editor.add_cookies(cookies)
    (volto_editor if site == "volto" else aurora_editor)(editor.new_page())

    anonymous = browser.new_context(**options)
    anonymous.set_default_timeout(TIMEOUT)
    visitor(anonymous.new_page(), site)


def main() -> None:
    """Capture both frontends, or the ones named in the command line."""
    OUTPUT.mkdir(parents=True, exist_ok=True)
    # The browser of the Playwright version this script runs with.
    subprocess.run(
        [sys.executable, "-m", "playwright", "install", "chromium"], check=True
    )
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        for site in sys.argv[1:] or ["volto", "aurora"]:
            capture(browser, site)
        browser.close()


if __name__ == "__main__":
    main()
