"""Vercel Python Serverless Function entrypoint for World Travel Safety FastAPI."""

from __future__ import annotations

import os
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = ROOT_DIR / "backend"

if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Ensure relative paths (config/, fixtures/, data/) resolve from project root
os.chdir(ROOT_DIR)

from api.main import app  # noqa: E402, F401
