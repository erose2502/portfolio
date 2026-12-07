#!/bin/zsh
# Renders every slide in posts.html to a 1080x1350 PNG in social/out/.
cd "${0:A:h}"
mkdir -p out
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for s in get-1 get-2 get-3 get-4 get-5 plaith-1 plaith-2; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --allow-file-access-from-files --window-size=1080,1350 --virtual-time-budget=6000 \
    --screenshot="$PWD/out/$s.png" "file://$PWD/posts.html?s=$s" 2>/dev/null
  echo "rendered out/$s.png"
done
