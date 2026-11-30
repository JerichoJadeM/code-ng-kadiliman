# Third-Party Notices

The Code ng Kadiliman extension bundles Phaser and its runtime dependency
EventEmitter3 into `dist/game.js`. The following notices preserve the license
texts distributed with the corresponding installed packages.

## Phaser 3.90.0

- **License:** MIT
- **Copyright:** Copyright (c) 2024 Richard Davey, Phaser Studio Inc.
- **License text source:** `node_modules/phaser/LICENSE.md`

```text
The MIT License (MIT)

Copyright (c) 2024 Richard Davey, Phaser Studio Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## EventEmitter3 5.0.4

- **License:** MIT
- **Copyright:** Copyright (c) 2014 Arnout Kazemier
- **License text source:** `node_modules/eventemitter3/LICENSE`

```text
The MIT License (MIT)

Copyright (c) 2014 Arnout Kazemier

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Packaging scope

`package.json` declares Phaser 3.90.0 as a runtime dependency. The lockfile
records EventEmitter3 5.0.4 as Phaser's runtime dependency. The current bundle
is produced from the Phaser game entry point, so these are the third-party
runtime dependencies identified for this extension.

The development dependencies `esbuild` and `@vscode/vsce` are not part of the
game runtime. The `.vscodeignore` excludes `node_modules/`, so the package does
not include dependency package directories. This root-level notice file is not
excluded by `.vscodeignore` and is eligible for inclusion in the VSIX.

These notices document the dependency license metadata and preserve the
installed packages' license texts. They do not address project artwork or
grant rights to content beyond the licenses stated above.
