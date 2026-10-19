#!/usr/bin/env bash
# Web editions of the promo for public/videos: 1280x720 + 720x1280 per language, plus poster frames.
set -euo pipefail
cd "$(dirname "$0")"
for l in en fr es de it ar; do
  suf=""; [ "$l" = en ] || suf="_$l"
  ffmpeg -v error -y -i "out/PDF_NOVA_Promo_30s_1920x1080$suf.mp4" -vf scale=1280:720 -c:v libx264 -preset slow -crf 24     -pix_fmt yuv420p -profile:v high -movflags +faststart -an "../../public/videos/pdf-nova-promo-16x9-$l.mp4"
  ffmpeg -v error -y -i "out/PDF_NOVA_Promo_30s_1080x1920$suf.mp4" -vf scale=720:1280 -c:v libx264 -preset slow -crf 24     -pix_fmt yuv420p -profile:v high -movflags +faststart -an "../../public/videos/pdf-nova-promo-9x16-$l.mp4"
  ffmpeg -v error -y -ss 9.2 -i "../../public/videos/pdf-nova-promo-16x9-$l.mp4" -frames:v 1 -q:v 4 "../../public/videos/pdf-nova-promo-16x9-$l-poster.jpg"
  ffmpeg -v error -y -ss 9.2 -i "../../public/videos/pdf-nova-promo-9x16-$l.mp4" -frames:v 1 -q:v 4 "../../public/videos/pdf-nova-promo-9x16-$l-poster.jpg"
  echo "encoded $l"
done
