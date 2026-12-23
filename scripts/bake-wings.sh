#!/bin/sh
# Paint the moth's wings into public/media. Run it again after changing `painting` in src/mothWings.ts.
set -e
cd "$(dirname "$0")/.."
raw=$(mktemp -d)
node --experimental-strip-types --input-type=module -e "
import { writeFileSync } from 'node:fs'
import { painting } from './src/mothWings.ts'
const work = painting(256)
let row = work.next()
while (!row.done) row = work.next()
row.value.forEach((map, i) => writeFileSync(process.argv[1] + '/' + i, map.image.data))
" "$raw"
python3 - "$raw" <<'PY'
import sys
from PIL import Image
for i, name in enumerate(['moth-scales', 'moth-glow']):
    picture = Image.frombytes('RGBA', (256, 256), open(f'{sys.argv[1]}/{i}', 'rb').read())
    # Keep the colour under the clear edge, or smaller mip levels turn it dark.
    picture.save(f'public/media/{name}.webp', quality=86, method=6, exact=True)
PY
rm -r "$raw"
ls -l public/media/moth-*
