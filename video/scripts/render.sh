#!/usr/bin/env bash
# Renders both cuts and web-optimised copies for the site.
set -euo pipefail
cd "$(dirname "$0")/.."
B=${CHROME:-/opt/pw-browsers/chromium}
npx remotion render StoryDesktop out/story-desktop.mp4 --codec h264 --crf 18 --browser-executable=$B
npx remotion render StoryMobile out/story-mobile.mp4 --codec h264 --crf 18 --browser-executable=$B
# web copies: 1280 desktop / 720 mobile, faststart so the homepage can stream them
ffmpeg -v error -y -i out/story-desktop.mp4 -vf scale=1280:-2 -c:v libx264 -crf 24 -preset slow -c:a aac -b:a 128k -movflags +faststart ../media/story-desktop.mp4
ffmpeg -v error -y -i out/story-mobile.mp4 -vf scale=720:-2 -c:v libx264 -crf 24 -preset slow -c:a aac -b:a 128k -movflags +faststart ../media/story-mobile.mp4
