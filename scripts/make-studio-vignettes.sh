#!/bin/sh
# Cuts the small drawings of the studio board out of the scan, for the spot illustrations
# of the site (src/assets/atelier/plan/vignettes/).
#
# Usage: sh scripts/make-studio-vignettes.sh <scan of the studio board> [output directory]
#
# The scan (8226 x 8226 pixels) stays out of the repository. This script only reads it.
# Each vignette is a rectangle of the scan, given in fractions of its side. A polygon, in
# fractions of the rectangle, keeps the drawing and its handwritten label. The paper
# outside the polygon becomes white, with a soft edge, so that the drawings next to it
# do not show. The paper of the scan becomes pure white: the page colour replaces it
# with `mix-blend-mode: multiply`.
#
# Requires ImageMagick 7 (`magick`).

set -eu

scan="$1"
output="${2:-$(dirname "$0")/../src/assets/atelier/plan/vignettes}"
# Longest side of a vignette, in pixels: twice its largest displayed size. A rectangle
# of the scan that is smaller keeps its own size: an enlarged drawing looks soft.
side=880
mkdir -p "$output"

# vignette <name> <x0> <y0> <x1> <y1> <polygon: "x,y x,y ..."> [blur] [white level, in %]
# The white level is the brightness of the paper in the rectangle. The default is 97.5.
vignette() {
  name="$1"
  geometry=$(awk -v x0="$2" -v y0="$3" -v x1="$4" -v y1="$5" -v scan=8226 'BEGIN {
    printf "%dx%d+%d+%d", (x1 - x0) * scan, (y1 - y0) * scan, x0 * scan, y0 * scan }')
  size=$(awk -v x0="$2" -v y0="$3" -v x1="$4" -v y1="$5" -v side="$side" -v scan=8226 'BEGIN {
    width = x1 - x0; height = y1 - y0
    longest = (width > height ? width : height) * scan
    if (longest < side) side = longest
    if (width > height) printf "%d %d", side, side * height / width
    else printf "%d %d", side * width / height, side }')
  width=${size% *}
  height=${size#* }
  points=$(echo "$6" | awk -v width="$width" -v height="$height" '{
    for (i = 1; i <= NF; i += 1) { split($i, p, ","); printf "%d,%d ", p[1] * width, p[2] * height } }')
  # The mask below has the same size as the resized rectangle.
  magick "$scan" -crop "$geometry" +repage -resize "${width}x${height}!" -level 0%,"${8:-97.5}"% \
    \( -size "${width}x${height}" xc:black -fill white -draw "polygon $points" -blur 0x"${7:-12}" \) \
    -alpha off -compose CopyOpacity -composite -background white -alpha remove -alpha off \
    -strip -interlace JPEG -sampling-factor 4:2:0 -quality 84 "$output/$name.jpg"
  echo "$output/$name.jpg ${width}x${height}"
}

inset='.03,.03 .97,.03 .97,.97 .03,.97'

vignette aquarelle .08 .80 .305 .935 "$inset"
vignette peintures-a-l-huile .635 .19 .86 .345 \
  '0,.02 .39,.02 .435,.49 .66,.50 .70,.57 1,.57 1,1 .41,1 .37,.79 0,.75'
vignette chevalet-de-plein-air .222 .21 .40 .395 \
  '.44,0 .88,0 .90,.24 1,.27 1,1 .2,1 .2,.80 .10,.64 0,.63 0,.42 .42,.40'
vignette une-lampe-botte .235 .615 .335 .80 '.03,.03 .97,.03 .97,.91 .88,.95 .03,.95' 12 94
vignette la-douche-de-peinture .635 .533 .745 .70 \
  '.03,.03 .97,.03 .97,.80 .86,.84 .86,.97 .03,.97'
vignette rangement-des-couleurs .645 .34 .835 .52 \
  '.03,.03 .94,.03 .94,.33 .90,.40 .80,.46 .80,.78 .70,.84 .68,.97 .03,.97'
vignette ipop-au-soleil .74 .355 .945 .64 \
  '.42,.03 .97,.03 .97,.97 .03,.97 .03,.72 .10,.58 .30,.44 .40,.30'
vignette classement-des-dossiers .325 .68 .47 .775 \
  '.03,.03 .72,.03 .78,.30 .76,.66 .60,.74 .03,.74'
vignette bureau .06 .57 .22 .80 \
  '.03,.03 .84,.03 .90,.14 .97,.16 .97,.97 .03,.97'
vignette enseigne-atelier .852 .744 .910 .806 \
  '.07,.24 .30,.10 .48,.03 .60,.05 .93,.22 .93,.75 .88,.96 .06,.95' 5
vignette chariot .183 .216 .278 .270 \
  '.03,.10 .50,.10 .56,.30 .97,.34 .97,.97 .03,.97' 5
vignette grande-table-centrale .385 .095 .63 .275 "$inset"
vignette coin-ordinateur .745 .07 .94 .265 \
  '.03,.03 .97,.03 .97,.97 .22,.97 .14,.80 .03,.74'
