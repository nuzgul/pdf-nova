#!/usr/bin/env bash
# Web editions of the promo for public/videos: 1280x720 + 720x1280 per language, plus poster frames.
set -euo pipefail
cd "$(dirname "$0")"
# usage: encode-web.sh [light|dark|all]   (dark masters live in out/dark/, web files get a -dark suffix)
for theme in ${1:-all}; do [ "$theme" = all ] && set -- light dark || set -- "$theme"; done
for theme in "$@"; do
  for l in en fr es de it ar; do
    suf=""; [ "$l" = en ] || suf="_$l"
    if [ "$theme" = dark ]; then src="out/dark/PDF_NOVA_Promo_30s"; tsuf="_dark"; web="-dark"; else src="out/PDF_NOVA_Promo_30s"; tsuf=""; web=""; fi
    ffmpeg -v error -y -i "${src}_1920x1080$suf$tsuf.mp4" -vf scale=1280:720 -c:v libx264 -preset slow -crf 24       -pix_fmt yuv420p -profile:v high -movflags +faststart -an "../../public/videos/pdf-nova-promo-16x9-$l$web.mp4"
    ffmpeg -v error -y -i "${src}_1080x1920$suf$tsuf.mp4" -vf scale=720:1280 -c:v libx264 -preset slow -crf 24       -pix_fmt yuv420p -profile:v high -movflags +faststart -an "../../public/videos/pdf-nova-promo-9x16-$l$web.mp4"
    ffmpeg -v error -y -ss 9.2 -i "../../public/videos/pdf-nova-promo-16x9-$l$web.mp4" -frames:v 1 -q:v 4 "../../public/videos/pdf-nova-promo-16x9-$l$web-poster.jpg"
    ffmpeg -v error -y -ss 9.2 -i "../../public/videos/pdf-nova-promo-9x16-$l$web.mp4" -frames:v 1 -q:v 4 "../../public/videos/pdf-nova-promo-9x16-$l$web-poster.jpg"
    echo "encoded $theme $l"
  done
done
