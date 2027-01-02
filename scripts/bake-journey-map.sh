#!/bin/sh
# Small landmarks for the path. Keep this row order aligned with journeyArtDefinitions.
set -eu
cd "$(dirname "$0")/../public"
magick montage journey-coral-v6.webp journey-ships-v6.webp journey-kelp-v6.webp \
  journey-frozen-v6.webp journey-volcanic-v6.webp journey-atlantis-v6.webp \
  -tile 2x3 -geometry '640x427!+0+0' -background none -quality 88 journey-map-v1.webp
