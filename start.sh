#!/bin/bash
# Start monitor daemon in background
cd /home/admin/projects/monitor-mcp
nohup node --env-file=.env dist/index.js > /tmp/monitor.log 2>&1 &
echo "Monitor started (PID $!), logs: tail -f /tmp/monitor.log"
