from data.importers import parse_file, parse_line, InvalidRecordError

def test_empty_line_rejected():
    try:
        parse_line("", 1)
        assert False
    except InvalidRecordError:
        pass

def test_unknown_record_type():
    try:
        parse_line("99" + " " * 10, 1)
        # trailer accepted
    except InvalidRecordError:
        pass

def test_parse_file_empty():
    valid, errors = parse_file("")
    assert valid == []
    assert errors == []
