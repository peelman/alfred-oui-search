#!/bin/bash
# Injects oui.js into the Script Filter in src/info.plist and packages src/ as dist/OUI Search.alfredworkflow.
set -euo pipefail
cd "$(dirname "$0")"
python3 - <<'PY'
import plistlib
p = plistlib.load(open('src/info.plist', 'rb'))
sf = next(o for o in p['objects'] if o['type'] == 'alfred.workflow.input.scriptfilter')
sf['config']['script'] = open('oui.js').read()
plistlib.dump(p, open('src/info.plist', 'wb'))
print('version', p['version'])
PY
mkdir -p dist
rm -f "dist/OUI Search.alfredworkflow"
(cd src && zip -q -X -r "../dist/OUI Search.alfredworkflow" . -x '.DS_Store')
echo "built dist/OUI Search.alfredworkflow"
