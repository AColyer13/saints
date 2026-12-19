#!/usr/bin/env python3
"""UNCONFIGURED human-owned harness.

Fail closed. Do not acquire or alter research/raw.
"""

import sys

MESSAGE = """\
UNCONFIGURED
research/program.md is DRAFT/BLOCKED.
Unapproved: objective, metric, dataset, harness, time, memory.
prepare.py is the human-owned harness. It will not acquire or alter raw sources.
This process does not run an experiment and does not append research/lab/results.tsv.
"""


def main() -> int:
    sys.stderr.write(MESSAGE)
    return 2


if __name__ == "__main__":
    sys.exit(main())
