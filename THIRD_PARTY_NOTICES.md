# Third-party notices

Vistazo +HLTB is built from the work below. Each part keeps its own license.

## Vistazo (base plugin)
By the Vistazo contributors, https://github.com/m4rz3r0/vistazo-decky, v0.21.2, BSD 3-Clause. See `LICENSE`.

## HLTB for Deck (how long to beat)
By morwy and contributors, https://github.com/morwy/hltb-for-deck, v2.1.0. Its package declares the MIT license.
The lookup, matching and settings were ported to TypeScript here.

MIT License. Copyright (c) contributors and morwy.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and
this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## PlayCount (player count)
By itsOwen, based on work by Steam Deck Homebrew, BSD 3-Clause. The badge, options and counting were ported here.

BSD 3-Clause License

Copyright (c) 2024, itsOwen
Original Copyright (c) 2022-2024, Steam Deck Homebrew

All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its
   contributors may be used to endorse or promote products derived from
   this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## Obsidiana (color theme)
By m4rz3r0 (the Vistazo author): the CSS Loader theme Obsidiana, version 1.31 as shipped with Vistazo 0.21.5. It is copied unchanged into `theme/Obsidiana`
and installed into CSS Loader by `main.py`, as Vistazo does. CSS Loader (from the Decky store) applies it.

## Vistazo 0.21.4 fixes
The top bar class lookups (`src/topBar.ts`), the safer game-page panel guard, the header avatar change in the quick access window and the
theme installer (`main.py`, `src/theme.ts`) were taken from Vistazo 0.21.4 by m4rz3r0.

## Game Glance (wishlist deals)
By Michael Palma, MIT License (Copyright (c) 2026 Michael Palma). The way the store tab finds wishlist games on sale
(`src/home/deals.ts`: Steam's wishlist service, prices in chunks, names for the few shown, requests made with Decky's
`fetchNoCors`) is adapted from Game Glance. Game Glance is a separate Decky plugin

## Vistazo add-on connection (GeForce NOW)
By m4rz3r0, as Vistazo 0.21.5. The add-on contract (`src/addons.ts`), the way an add-on's button is placed in the play row
(`src/Panel.tsx`, `src/index.tsx`), its shelves on the home (`src/home/data.ts`) and the installer of the add-on from its GitHub
release (`src/addonList.ts`) follow Vistazo's own, cut down to what the GeForce NOW add-on uses. The add-on itself is a separate
plugin and is not part of this one.

## Wikipedia and Wikidata (game info)
The year, developer, genre, platform and description shown on non-Steam game pages (`src/gameInfo.ts`) come from Wikipedia
(text under CC BY-SA 4.0) and Wikidata (CC0), through their public APIs.
