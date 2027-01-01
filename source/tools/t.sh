#!/bin/bash
# t.sh "test args" ... : starts the local test server if it is down, runs each test, prints only what went wrong
cd /home/claude; curl -s -o /dev/null localhost:8123/ || { setsid nohup python3 -m http.server 8123 >/dev/null 2>&1 & sleep 1.5; }
for t in "$@"; do set -- $t; echo "== $t"; n=$1; shift; timeout 280 python3 tools/$n.py "$@" 2>&1 | grep -v "^ok" | tail -${LINES_MAX:-8} | cut -c1-330; done
