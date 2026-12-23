#!/bin/sh
# Make the signature of the pages, the icons and the default sharing image from the masters of
# the identite repository, next to this repository: ../identite/signature.
# Needs Inkscape and ImageMagick 7. ARTWORK_CATALOGUE: see scripts/stripe-colours.mjs.
#
#     sh scripts/make-brand-images.sh
set -eu

root=$(cd "$(dirname "$0")/.." && pwd)
identity=${IDENTITY_REPOSITORY:-"$root/../identite"}/signature
scratch=${XDG_CACHE_HOME:-"$HOME/.cache"}/guenola-sahut-scratch/brand-images
mkdir -p "$scratch" "$root/public/brand" "$root/src/assets/brand"
trap 'rm -rf "$scratch"' EXIT

cp "$identity/signature.svg" "$root/src/assets/brand/signature.svg"
cp "$identity/gestes.json" "$root/src/assets/brand/gestes.json"
cp "$identity/icone.svg" "$root/public/favicon.svg"

# The browser tab has the stripes. The home screen of a telephone has the signature too.
for size in 16 32; do
  inkscape "$identity/icone.svg" --export-type=png \
    --export-width="$size" --export-filename="$scratch/icone-$size.png"
done
inkscape "$identity/icone-grande.svg" --export-type=png \
  --export-width=180 --export-filename="$scratch/icone-180.png"
magick "$scratch/icone-16.png" -strip "$root/public/favicon-16.png"
magick "$scratch/icone-32.png" -strip "$root/public/favicon-32.png"
magick "$scratch/icone-180.png" -strip "$root/public/apple-touch-icon.png"

# Sharing image, 1200 x 630 pixels: the stripes of the home page above the signature, in the
# madder #8a1346 on white.
sed 's/fill="currentColor"/fill="#8a1346"/' "$identity/signature.svg" > "$scratch/signature.svg"
inkscape "$scratch/signature.svg" --export-type=png --export-width=640 \
  --export-filename="$scratch/partage-signature.png"
colours=$(node "$root/scripts/stripe-colours.mjs")
set --
for colour in $colours; do
  set -- "$@" "xc:$colour"
done
magick -size 100x230 "$@" +append "$scratch/stripes.png"
magick -size 1200x630 xc:white \
  "$scratch/stripes.png" -gravity north -composite \
  "$scratch/partage-signature.png" -gravity north -geometry +0+290 -composite \
  -strip -depth 8 -define png:compression-level=9 "$root/public/brand/partage.png"
