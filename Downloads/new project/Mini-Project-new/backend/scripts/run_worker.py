"""Placeholder script retained for backwards compatibility.

The training worker has been removed as part of the inference-only
architecture. This stub prevents packaging tools from failing when the old
entrypoint is referenced.
"""

if __name__ == "__main__":  # pragma: no cover - maintained for compatibility
    raise SystemExit("Training worker is no longer available in inference-only builds.")
