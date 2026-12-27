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

fail() { echo "$1"; exit 1; }

# The app's page, never cached
page=$(curl -fsS http://localhost:8080/)
grep -q '<div id="root">' <<< "$page" || fail "/ is not the app's page"
headers=$(curl -fsSI http://localhost:8080/)
grep -qi '^cache-control: no-cache' <<< "$headers" || fail "/ is missing Cache-Control: no-cache"

# Client-side routes get index.html
route=$(curl -fsS http://localhost:8080/some/route)
grep -q '<div id="root">' <<< "$route" || fail "/some/route did not fall back to index.html"

# A real asset: cached for a year and compressed
asset=$(grep -m 1 -o '/assets/[^"]*\.js' <<< "$page") || fail "No script found in the page"
asset_headers=$(curl -fsSI -H 'Accept-Encoding: gzip' "http://localhost:8080$asset")
grep -qi '^cache-control:.*immutable' <<< "$asset_headers" || fail "$asset is not cached as immutable"
grep -qi '^content-encoding: gzip' <<< "$asset_headers" || fail "$asset is not compressed"

# A missing asset: a real 404, not index.html, and never cached
missing=$(curl -sI http://localhost:8080/assets/missing.js)
grep -q '^HTTP/[0-9.]* 404' <<< "$missing" || fail "Missing asset did not return 404"
if grep -qi '^cache-control:.*immutable' <<< "$missing"; then fail "Missing asset is cached as immutable"; fi

# Redirects stay relative (no internal port)
redirect=$(curl -sI http://localhost:8080/assets)
if grep -qi '^location:.*:8080' <<< "$redirect"; then fail "Redirect exposes port 8080"; fi

echo "Web image OK"
