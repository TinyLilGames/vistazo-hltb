# Vistazo +HLTB

A customized fork of [Vistazo](https://github.com/m4rz3r0/vistazo-decky) (v0.21.2) for [Decky Loader](https://decky.xyz),
built for a handheld running Armada OS but usable anywhere Decky runs.

![Home screen](Main.png)
![Game page](Page2.png)

## What's different from Vistazo

**Game page**
- **How long to beat**, ported from *HLTB for Deck*: main, main + extras, completionist and all styles, a details button, optional text size and shadow.
- **Live player count**, ported from *PlayCount*: icon, size, colors, rounded corners and animation.
- **Progress bar** with a white dot for each how long to beat time you show.
- **Movable box**: every item can be turned on or off and placed horizontally and vertically, always inside the box.
- **Achievements**: your most recent one, then the next one to earn, with badge and player percentage.
- The "From your Steam library" line and the family sharing "preferred copy" option are hidden.
- Game description, genre, size on disk, Deck verdict and ProtonDB removed.

**Home screen**
- **Larger capsules**: normal, large (default) or extra large.
- **Start (or Y) on a capsule** opens a short menu: Play, Add to…, Change artwork… (only with the SteamGridDB plugin), Uninstall, Properties.
- The add-ons section and the retro / add-on shelves are removed.

**Game launch**: the plain "Clean Game Launch" screen (after the CSS Loader theme by Niko) with a spinner at the bottom right and your progress bar at the bottom left while a game loads. Both are optional.

**Look and menus**
- **Obsidiana** black theme with Lima, Fucsia, Azul and Sobrio colors and a white text option, on a switch.
- **Rounded menus** (quick access, main menu and more) with a radius slider, larger settings text and a motion switch, with no CSS Loader needed.
- Optional extras: Hide Volume Label and a rounded on-screen keyboard.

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
- Built with the help of **[Claude](https://claude.ai)** by Anthropic, which wrote and debugged much of this fork.

Full license texts are in `LICENSE` (BSD 3-Clause, as in Vistazo) and `THIRD_PARTY_NOTICES.md`.
This is an unofficial fork and is not affiliated with or endorsed by any of them.
