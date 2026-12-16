from app.evidence import numbers_in, quote_in

PAGE = "Lumen Freight announced a “$85M Series C” on Monday.\nThe company is hiring   9 SDRs in Chicago."


def test_exact_quote_is_found():
    assert quote_in("Lumen Freight announced a", PAGE)


def test_case_spaces_and_typographic_quotes_are_ignored():
    assert quote_in('lumen freight announced a "$85M Series C"', PAGE)
    assert quote_in("The company is hiring 9 SDRs in Chicago.", PAGE)


def test_rephrased_quote_is_rejected():
    assert not quote_in("Lumen Freight raised a Series C round", PAGE)


def test_too_short_or_empty_quote_is_rejected():
    assert not quote_in("Lumen", PAGE)
    assert not quote_in("", PAGE)
    assert not quote_in(None, PAGE)


def test_quote_with_ellipsis_needs_every_part():
    assert quote_in("Lumen Freight announced ... hiring 9 SDRs", PAGE)
    assert not quote_in("Lumen Freight announced ... hiring 12 SDRs", PAGE)


def test_numbers():
    assert numbers_in("raised $85M, 9 SDRs, 2.5x") == {"85", "9", "2.5"}
