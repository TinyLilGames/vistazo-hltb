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


## Obsidiana (color theme styles)
By m4rz3r0 (the Vistazo author), the CSS Loader theme Obsidiana, updated to the version shipped with Vistazo 0.21.5 (Obsidiana 1.31). Its stylesheet is included in `tools/obsidiana-shared.css`;
`tools/gen-obsidiana.py` rewrites its class names so they survive Steam updates and produces `src/obsidiana.ts`. It can be turned off in settings.

## Round Main Menu and QAM (rounded menus)
By Theos and Metagawa, a CSS Loader theme. The idea and the corner layout (quick access menu rounds its left corners, main menu its
right corners) follow it; no code is copied.

## Clean Game Launch, Hide Volume Label, Rounded Keyboard (optional extras)
CSS Loader themes by Niko (Clean Game Launch), Meembles + Star (Hide Volume Label) and CootMoon (Rounded Keyboard), rewritten as
plugin options in `src/extras.ts`.

## Vistazo 0.21.4 fixes
The top bar class lookups (`src/topBar.ts`), the safer game-page panel guard and the header avatar change in the quick access window were
merged from Vistazo 0.21.4 by m4rz3r0.
