from __future__ import annotations

import logging
import re


_TELEGRAM_TOKEN = re.compile(r"/bot\d+:[A-Za-z0-9_-]+")


def _redact(text: str) -> str:
    return _TELEGRAM_TOKEN.sub("/bot<REDACTED>", text)


class TelegramTokenRedactingFilter(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        # A URL can be an httpx.URL object or assembled from several arguments.
        # Collapse only sensitive messages so ordinary structured args survive.
        if isinstance(record.msg, str):
            record.msg = _redact(record.msg)
            if isinstance(record.args, dict):
                record.args = {
                    key: (
                        _redact(str(value))
                        if _TELEGRAM_TOKEN.search(str(value))
                        else value
                    )
                    for key, value in record.args.items()
                }
            elif record.args:
                record.args = tuple(
                    _redact(str(value))
                    if _TELEGRAM_TOKEN.search(str(value))
                    else value
                    for value in record.args
                )
        else:
            message = record.getMessage()
            if _TELEGRAM_TOKEN.search(message):
                record.msg = _redact(message)
                record.args = ()
        if _TELEGRAM_TOKEN.search(record.getMessage()):
            record.msg = _redact(record.getMessage())
            record.args = ()
        if hasattr(record, "message"):
            record.message = _redact(record.message)
        # Cache the complete sanitized chain without modifying the exception
        # that the caller may still need for error handling.
        if record.exc_info and not record.exc_text:
            record.exc_text = logging.Formatter().formatException(record.exc_info)
        if record.exc_text:
            record.exc_text = _redact(record.exc_text)
        if record.stack_info:
            record.stack_info = _redact(record.stack_info)
        return True


def configure_logging(level_name: str) -> None:
    level = getattr(logging, level_name.upper(), logging.INFO)
    logging.basicConfig(
        level=level,
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
    )
    logging.getLogger("httpx").setLevel(logging.WARNING)
    logging.getLogger("httpcore").setLevel(logging.WARNING)
    redactor = TelegramTokenRedactingFilter()
    root = logging.getLogger()
    if not any(isinstance(item, TelegramTokenRedactingFilter) for item in root.filters):
        root.addFilter(redactor)
    for handler in root.handlers:
        if not any(isinstance(item, TelegramTokenRedactingFilter) for item in handler.filters):
            handler.addFilter(redactor)
