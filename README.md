# Vistazo +HLTB

A customized fork of [Vistazo](https://github.com/m4rz3r0/vistazo-decky) (v0.21.2) for [Decky Loader](https://decky.xyz),
built for a handheld running Armada OS but usable anywhere Decky runs.

![Home screen](Main.png)
![Game page](Page2.png)
![Store tab](Page3.png)

## What's different from Vistazo

**Game page**
- **How long to beat**, ported from *HLTB for Deck*: main, main + extras, completionist and all styles, a details button, optional text size and shadow.
- **Live player count**, ported from *PlayCount*: icon, size, colors, rounded corners and animation.
- **Progress bar** with a white dot for each how long to beat time you show.
- **Accent color from the cover**: each game page takes the main color of its cover (progress bar, achievements ring, Play button and focus highlight). The chosen capsule on the home screen gets a border in the same color. Press Y on a game to pick another color for it (8 quick colors and 24 more), or turn it off in settings.
- **Movable box**: every item can be turned on or off and placed horizontally and vertically, always inside the box.
- **Achievements**: your most recent one, then the next one to earn, with badge and player percentage.
- The "From your Steam library" line and the family sharing "preferred copy" option are hidden.
- Game description, genre, size on disk, Deck verdict and ProtonDB removed.

**Home screen**
- **Larger capsules**: normal, large (default) or extra large.
- **Sounds**: opening a game page and switching shelves make a soft sound (Vistazo's own calm set).
- **GeForce NOW (optional)**: a settings switch, off by default, that lets the separate "Vistazo GeForce NOW" add-on by m4rz3r0 add its button beside Play and its own shelf. The settings row installs the add-on through Decky.
- **R1 for Steam's own tabs**: on a Steam game page, R1 slides Steam's regular tabs (activity, guides, screenshots, discussions) in over the panel, under the same hero art and play bar, and the page stays put; L1 and R1 then change tab and B slides back. A small hint under the settings button shows which button to press.
- **News bar**: the latest 3 developer posts along the bottom of the game page; A opens one.
- **Achievement guides**: on Steam's own achievements page, Y opens a list of the achievements you still have to earn (most common first, hidden ones stay hidden). Pick one to search the web or YouTube for a guide. While a game runs, the same list is in the Quick Access menu. Down from the last achievement goes to the first and the other way round.
- **Library and Store tabs** (on by default, each with its own switch): Library starts on a capsule that opens the Steam library, then 8 games to play next, picked from your whole library (installed or not, released in the last 5 years): games you never opened or barely played, and ones you played recently. Store starts on a capsule that opens the Steam store, then all your wishlist games that are on sale, with the discount on the capsule; A opens the game's store page. Needs a public wishlist.
- **Start (or Y) on a capsule** opens a short menu: Play, Add to…, Page color…, Change artwork… (only with the SteamGridDB plugin), Properties.
- The add-ons section and the retro / add-on shelves are removed.

**Look and menus**
- **Obsidiana**, Vistazo's own black theme, bundled and installed into CSS Loader for you (it needs CSS Loader from the Decky store). Colors, larger text and motion are set from Vistazo's settings.
- Anything else (rounded menus, a plainer game launch screen and so on) is left to CSS Loader's own themes.

**Settings** are grouped into Home screen, Game page and Look and menus. Updates come from this repo's releases through Decky's own installer.

## Install

Download `Vistazo-HLTB.zip` from the latest release and use Decky's *Install plugin from zip*.
If an older Vistazo or Vistazo HLTB is installed, remove it first.

## Build

```sh
pnpm install
pnpm exec tsc --noEmit
./pack.sh        # writes out/Vistazo-HLTB.zip
```

## Credits and license

This project stands on the work of others:

- **[Vistazo](https://github.com/m4rz3r0/vistazo-decky)** by m4rz3r0 and the Vistazo contributors: the home screen,
  game pages and everything this fork is built on.
- **HLTB for Deck** by [morwy](https://github.com/morwy/hltb-for-deck) and contributors (earlier versions by
  hulkrelax): the how long to beat lookup and its options.
- **PlayCount** by itsOwen: the live player count badge and its options.
- **Game Glance** by Michael Palma (MIT): the way the store tab finds wishlist games on sale.
- Built with the help of **[Claude](https://claude.ai)** by Anthropic, which wrote and debugged much of this fork.

Full license texts are in `LICENSE` (BSD 3-Clause, as in Vistazo) and `THIRD_PARTY_NOTICES.md`.
This is an unofficial fork and is not affiliated with or endorsed by any of them.
