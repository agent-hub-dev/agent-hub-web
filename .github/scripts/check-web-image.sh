#!/usr/bin/env bash
# Starts the web image and checks what nginx serves. Usage: check-web-image.sh <image>
set -euo pipefail

image="$1"
docker run -d --name web -p 8080:8080 "$image" > /dev/null
trap 'docker rm -f web > /dev/null' EXIT

for i in $(seq 1 20); do
  curl -fsS -o /dev/null http://localhost:8080/ && break
  if [ "$i" = 20 ]; then docker logs web; exit 1; fi
  sleep 1
done

# The app's page, never cached
page=$(curl -fsS http://localhost:8080/)
grep -q '<div id="root">' <<< "$page"
headers=$(curl -fsSI http://localhost:8080/)
grep -qi '^cache-control: no-cache' <<< "$headers"

# Client-side routes get index.html
route=$(curl -fsS http://localhost:8080/some/route)
grep -q '<div id="root">' <<< "$route"

# Missing assets are a real 404, not index.html
status=$(curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/assets/missing.js)
test "$status" = 404 || { echo "Missing asset returned $status, expected 404"; exit 1; }

echo "Web image OK"
