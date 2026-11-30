"""Parser COTAHIST — esqueleto. Offsets oficiais a confirmar com o PDF da B3."""

from data.importers.exceptions import InvalidRecordError
from data.importers.models import CotahistHeader, CotahistRecord, CotahistTrailer


def parse_line(line: str, line_number: int = 0):
    """Parseia uma linha. Retorna header/detail/trailer ou levanta InvalidRecordError."""
    if not line or len(line) < 2:
        raise InvalidRecordError(line_number, "registro truncado")
    kind = line[:2]
    if kind == "00":
        return CotahistHeader(record_type=kind)
    if kind == "99":
        return CotahistTrailer(record_count=0)
    if kind == "01":
        # Layout oficial não confirmado nesta etapa; placeholder mínimo.
        raise InvalidRecordError(line_number, "layout oficial não confirmado; parser detalhado pendente")
    raise InvalidRecordError(line_number, "tipo de registro desconhecido", field="record_type", value=kind)


def parse_file(text: str):
    valid = []
    errors = []
    for i, line in enumerate(text.splitlines(), start=1):
        line = line.rstrip("\n")
        if not line:
            continue
        try:
            rec = parse_line(line, i)
            valid.append(rec)
        except InvalidRecordError as e:
            errors.append(e)
    return valid, errors
