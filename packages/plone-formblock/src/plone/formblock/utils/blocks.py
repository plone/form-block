from collections import deque

import copy
import json


# The types of the block that holds a page of Plone Aurora: one Plate document
# with the other blocks as nodes of its value. The second is the older name.
PLATE_BLOCK_TYPES = ("plate", "__somersault__")


def get_plate_blocks(value: list) -> list[tuple[str, dict]]:
    """Return the blocks inside the value of a Plate document, at any depth.

    :param value: The nodes of the Plate document.
    :returns: The id and the data of each node that is a block. Nodes without
        an id are left out: nothing could refer to them.
    """
    found = []
    queue = deque(value if isinstance(value, list) else [])
    while queue:
        node = queue.popleft()
        if not isinstance(node, dict):
            continue
        if node.get("@type") and node.get("id"):
            found.append((node["id"], node))
        children = node.get("children")
        if isinstance(children, list):
            queue.extend(children)
    return found


def flatten_block_hierachy(blocks):
    """Given some blocks, return all contained blocks, including "subblocks"
    This allows embedding the form block into something like columns datastorage,
    or into the Plate document of a Plone Aurora page.
    """

    queue = deque(list(blocks.items()))

    while queue:
        blocktuple = queue.pop()
        yield blocktuple

        block_value = blocktuple[1]
        block_value_data = block_value.get("data", {})
        if (
            block_value_data
            and isinstance(block_value_data, dict)
            and "blocks" in block_value_data
        ):
            queue.extend(list(block_value_data["blocks"].items()))

        if "blocks" in block_value:
            queue.extend(list(block_value["blocks"].items()))

        if block_value.get("@type") in PLATE_BLOCK_TYPES:
            queue.extend(get_plate_blocks(block_value.get("value")))


def get_blocks(context):
    """Returns all blocks from a context, including those coming from slots"""

    blocks = copy.deepcopy(getattr(context, "blocks", {}))
    if isinstance(blocks, str):
        blocks = json.loads(blocks)

    flat = list(flatten_block_hierachy(blocks)) if blocks else []

    return dict(flat)


def fix_block_schema(block: dict) -> dict:
    schema = block.get("schema", {})
    properties = schema.get("properties", {})
    to_cast = {
        "minLength": int,
        "maxLength": int,
    }
    for prop_name, prop in properties.items():
        for key, value in prop.items():
            if key in to_cast and isinstance(value, str):
                properties[prop_name][key] = to_cast[key](value)
    return block
