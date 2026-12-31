from __future__ import annotations

import logging

from app.logging_utils import TelegramTokenRedactingFilter, configure_logging


def test_httpx_is_quiet_and_urls_are_redacted(caplog):
    configure_logging("INFO")
    assert logging.getLogger("httpx").getEffectiveLevel() >= logging.WARNING
    logger = logging.getLogger("logging-security")
    with caplog.at_level(logging.WARNING, logger=logger.name):
        logger.warning("request %s", "https://api.telegram.org/bot123:Secret_Token/sendMessage")
    assert "/bot<REDACTED>/sendMessage" in caplog.text
    assert "Secret_Token" not in caplog.text
    assert all("Secret_Token" not in str(record.args) for record in caplog.records)


def test_filter_redacts_traceback_and_warning_arguments(caplog):
    handler = logging.StreamHandler()
    handler.addFilter(TelegramTokenRedactingFilter())
    logger = logging.getLogger("logging-security-traceback")
    logger.addHandler(handler)
    logger.setLevel(logging.WARNING)
    try:
        with caplog.at_level(logging.WARNING, logger=logger.name):
            try:
                raise RuntimeError("https://api.telegram.org/bot9:Trace_Token/sendMessage")
            except RuntimeError:
                logger.warning("telegram warning %s", "/bot9:Trace_Token/sendMessage", exc_info=True)
        assert "Trace_Token" not in caplog.text
        assert "/bot<REDACTED>/sendMessage" in caplog.text
    finally:
        logger.removeHandler(handler)


def test_filter_redacts_url_objects_and_split_tokens(caplog):
    configure_logging("INFO")
    class FakeURL:
        def __str__(self):
            return "https://api.telegram.org/bot123:abc/sendMessage"

    logger = logging.getLogger("logging-security-url")
    with caplog.at_level(logging.WARNING, logger=logger.name):
        logger.warning(
            "HTTP Request: %s",
            FakeURL(),
        )
        logger.warning(
            "split %s%s",
            "https://api.telegram.org/bot456:",
            FakeURL(),
        )
    assert "/bot<REDACTED>/sendMessage" in caplog.text
    assert "bot123" not in caplog.text
