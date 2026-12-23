#!/bin/sh
# Google Chrome as its Apple Silicon build, whoever starts it. See launch() in browser.mjs.
exec arch -arm64 "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "$@"
