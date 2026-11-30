"""Exceções do importador COTAHIST."""


class CotahistError(Exception):
    pass


class InvalidRecordError(CotahistError):
    def __init__(self, line_number: int, reason: str, field: str | None = None, value: str | None = None):
        self.line_number = line_number
        self.reason = reason
        self.field = field
        self.value = value
        super().__init__(f"linha {line_number}: {reason}" + (f" ({field}={value!r})" if field else ""))
