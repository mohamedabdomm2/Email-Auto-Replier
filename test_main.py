"""Tests for the number check.

The model writes the reply, but the code decides which numbers may appear in
it: every number of 3 or more digits has to be in facts.md.

Run them with:  uv run pytest
"""
import os

# Importing main builds the agent, and pydantic-ai wants a key to be present.
# These tests never call the model, so a placeholder is enough.
os.environ.setdefault("GOOGLE_API_KEY", "test-key-not-used")

import pytest
from pydantic_ai import ModelRetry

from main import Reply, check_numbers


def reply(text: str) -> Reply:
    return Reply(topic="price_or_date", text=text, needs_human=False)


def test_a_number_from_the_facts_is_allowed():
    assert check_numbers(reply("The Python course costs 4,500 EGP."))


def test_a_number_that_is_not_in_the_facts_is_rejected():
    with pytest.raises(ModelRetry):
        check_numbers(reply("It costs 450 EGP"))


def test_a_made_up_larger_price_is_rejected():
    with pytest.raises(ModelRetry):
        check_numbers(reply("It costs 45,000 EGP"))


def test_a_date_from_the_facts_is_allowed():
    assert check_numbers(reply("The next Python course starts on Sunday 10 January 2027."))


def test_short_numbers_are_not_checked():
    assert check_numbers(reply("It runs for 6 weeks, on Sundays and Tuesdays."))
