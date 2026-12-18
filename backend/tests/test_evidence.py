from app.evidence import near_name, numbers_in, quote_in, year_of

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


def test_joined_pieces_are_rejected():
    # both pieces are on the page, but the page never says them together
    assert not quote_in("Lumen Freight announced ... hiring 9 SDRs", PAGE)
    assert not quote_in("Lumen Freight announced\u2026 hiring 9 SDRs", PAGE)


def test_cut_sentence_with_trailing_ellipsis_is_fine():
    assert quote_in("The company is hiring 9 SDRs...", PAGE)
    assert quote_in("...company is hiring 9 SDRs in Chicago.", PAGE)


def test_year_of():
    assert year_of("2021-08-12") == 2021
    assert year_of("2024") == 2024
    assert year_of("") is None


def test_numbers():
    assert numbers_in("raised $85M, 9 SDRs, 2.5x") == {"85", "9", "2.5"}


def test_near_name():
    filler = "Other news about the market. " * 20
    page = "The European SaaS sector has quietly become a global force. " + filler + "Celonis is a process mining company based in Munich."
    assert near_name("Celonis is a process mining company based in Munich.", page, "Celonis")
    assert near_name("based in Munich", page + " More text.", "Celonis")
    # true sentence, but about the market and far from the company name
    assert not near_name("The European SaaS sector has quietly become a global force.", page, "Celonis")