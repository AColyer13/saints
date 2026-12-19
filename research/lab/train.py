#!/usr/bin/env python3
"""UNCONFIGURED experiment script.

This is the only mutable experiment file. It stays fail-closed until a human
approves research/program.md. Do not invent a metric. Do not append results.
"""

import sys

MESSAGE = """\
UNCONFIGURED
research/program.md is DRAFT/BLOCKED.
Unapproved: objective, metric, dataset, harness, time, memory.
train.py is the experiment script. It will not compute a metric.
This process does not read or write research/raw and does not append research/lab/results.tsv.
"""


def main() -> int:
    sys.stderr.write(MESSAGE)
    return 2


if __name__ == "__main__":
    sys.exit(main())
