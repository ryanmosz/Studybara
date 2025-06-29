#!/bin/bash
# Automatically activate virtual environment and run Python
cd "$(dirname "$0")"
source venv/bin/activate
python3 "$@"
