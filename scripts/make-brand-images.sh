#!/bin/sh
# Make the favicon and the default sharing image from the original logo.
# The SVG masters are in the identite repository, next to this repository:
# ../identite/originale (see its README). Needs Inkscape and ImageMagick 7.
#
#     sh scripts/make-brand-images.sh
set -eu

root=$(cd "$(dirname "$0")/.." && pwd)
identity=${IDENTITY_REPOSITORY:-"$root/../identite"}/originale
scratch=${XDG_CACHE_HOME:-"$HOME/.cache"}/guenola-sahut-scratch/brand-images
mkdir -p "$scratch" "$root/public/brand"
trap 'rm -rf "$scratch"' EXIT

cp "$identity/icone-sans-bordure.svg" "$root/public/favicon.svg"
cp "$identity/icone.svg" "$identity/logo.svg" "$root/public/brand/"

for size in 16 32 180; do
  inkscape "$identity/icone-sans-bordure.svg" --export-type=png \
    --export-width="$size" --export-filename="$scratch/icone-$size.png"
done
magick "$scratch/icone-16.png" -strip "$root/public/favicon-16.png"
magick "$scratch/icone-32.png" -strip "$root/public/favicon-32.png"
magick "$scratch/icone-180.png" -strip "$root/public/apple-touch-icon.png"

# Sharing image, 1200 x 630 pixels: the icon with its white border and the
# white name, centred on the brand colour #88A2AA.
inkscape "$identity/icone.svg" --export-type=png --export-width=220 \
  --export-filename="$scratch/partage-icone.png"
inkscape "$identity/logo.svg" --export-type=png --export-width=760 \
  --export-filename="$scratch/partage-logo.png"
magick -size 1200x630 xc:'#88A2AA' \
  "$scratch/partage-icone.png" -gravity north -geometry +0+120 -composite \
  "$scratch/partage-logo.png" -gravity north -geometry +0+400 -composite \
  -strip -depth 8 -define png:compression-level=9 "$root/public/brand/partage.png"
