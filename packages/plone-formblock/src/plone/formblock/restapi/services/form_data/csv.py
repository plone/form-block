from io import StringIO
from plone.formblock.interfaces import IFormDataStore
from plone.formblock.restapi.services.base import BaseService
from plone.restapi.serializer.converters import json_compatible
from zope.component import getMultiAdapter

import csv
import re


SKIP_ATTRS = ["block_id", "fields_labels", "fields_order"]

FORMULA_PATTERN = re.compile(r"\s*[=+\-@\uff1d\uff0b\uff0d\uff20]|[\t\r\n]")
NUMBER_PATTERN = re.compile(r"[+-]?[0-9]+([.,][0-9]+)?")


def as_text(value):
    """Mark a text as such, if a spreadsheet would read it as a formula.

    Signed numbers are kept as they are.
    """
    if not isinstance(value, str) or NUMBER_PATTERN.fullmatch(value):
        return value
    return f"'{value}" if FORMULA_PATTERN.match(value) else value


class FormDataExportGet(BaseService):
    def __init__(self, context, request):
        self.context = context
        self.request = request
        self.form_fields_order = []
        self.form_block = {}

        blocks = getattr(context, "blocks", {})
        if not blocks:
            return
        for _id, block in blocks.items():
            block_type = block.get("@type", "")
            if block_type == "schemaForm":
                self.form_block = block

        if self.form_block:
            for field in self.form_block.get("subblocks", []):
                field_id = field["field_id"]
                self.form_fields_order.append(field_id)

    def get_ordered_keys(self, record):
        """
        We need this method because we want to maintain the fields order set in
        the form.
        The form can also change during time, and each record can have different
        fields stored in it.
        """
        record_order = record.attrs.get("fields_order", [])
        if record_order:
            return record_order
        order = []
        # first add the keys that are currently in the form
        for k in self.form_fields_order:
            if k in record.attrs:
                order.append(k)
        # finally append the keys stored in the record but that are not in the form
        # (maybe the form changed during time)
        for k in record.attrs:
            if k not in order and k not in SKIP_ATTRS:
                order.append(k)
        return order

    def render(self):
        self.check_permission()

        self.request.response.setHeader(
            "Content-Disposition",
            f'attachment; filename="{self.__name__}.csv"',
        )
        self.request.response.setHeader("Content-Type", "text/comma-separated-values")
        data = self.get_data()
        if isinstance(data, str):
            data = data.encode("utf-8")
        self.request.response.write(data)

    def get_data(self):
        store = getMultiAdapter((self.context, self.request), IFormDataStore)
        sbuf = StringIO()
        fixed_columns = ["date"]
        columns = []

        rows = []
        block_id = self.request.get("block_id")
        for item in store.search():
            if block_id and item.attrs.get("block_id") != block_id:
                # The answers of another form of the same page
                continue
            data = {}
            fields_labels = item.attrs.get("fields_labels", {})
            for k in self.get_ordered_keys(item):
                if k in SKIP_ATTRS:
                    continue
                value = item.attrs.get(k, None)
                label = fields_labels.get(k, k)
                if label not in columns and label not in fixed_columns:
                    columns.append(label)
                data[label] = json_compatible(value)
            for k in fixed_columns:
                # add fixed columns values
                value = item.attrs.get(k, None)
                data[k] = json_compatible(value)
            rows.append(data)
        columns.extend(fixed_columns)
        writer = csv.DictWriter(sbuf, fieldnames=columns, quoting=csv.QUOTE_ALL)
        writer.writerow({column: as_text(column) for column in columns})
        for row in rows:
            writer.writerow({key: as_text(value) for key, value in row.items()})
        res = sbuf.getvalue()
        sbuf.close()
        return res
