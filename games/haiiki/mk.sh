#!/bin/sh
cd /home/claude/haiiki && sh build.sh >/dev/null && VIEW=fps OUT=fps.html sh build.sh >/dev/null && ls -la index.html fps.html | awk '{print $5,$9}'
