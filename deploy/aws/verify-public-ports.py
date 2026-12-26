#!/usr/bin/env python3
"""Confirm application ports cannot be reached directly from this client."""

import os
import socket
import sys

host = os.environ.get("EC2_HOST")
if not host:
    raise SystemExit("Define EC2_HOST con el nombre público o IP de la instancia EC2.")
blocked = True
for port in (80, 3306, 8080):
    try:
        with socket.create_connection((host, port), timeout=4):
            state = "reachable"
            blocked = False
    except OSError:
        state = "blocked"
    print(f"public_port_{port}={state}")

raise SystemExit(0 if blocked else 1)
