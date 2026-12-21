# Vistazo +HLTB

A customized fork of [Vistazo](https://github.com/m4rz3r0/vistazo-decky) (v0.21.2) for [Decky Loader](https://decky.xyz),
built for a handheld running Armada OS but usable anywhere Decky runs.

![Home screen](Main.png)
![Game page](Page2.png)

## What's different from Vistazo

- **How long to beat** on each game page, ported from *HLTB for Deck*: main, main + extras, completionist and all
  styles, a details button, optional text size and shadow, a vertical position slider.
- **Live player count** on each game page, ported from *PlayCount*: icon, size, colors, rounded corners, animation, and
  a horizontal position slider that keeps the badge inside the box.
- **Larger home capsules**: normal, large (default) or extra large.
- **Larger settings text** and a **motion** switch, built in so no CSS Loader theme is needed.
- **Rounded quick access and main menus** with a radius slider.
- **Start (or Y) on a capsule** opens a short menu: Play, Add to…, Change artwork… (only with the SteamGridDB plugin), Uninstall, Properties.
- **Rounded menu corners** for Steam's menus, with an adjustable radius (12 px by default, like the capsules).
- Game description, genre, size on disk, Deck verdict and ProtonDB removed from the game page.
- Add-ons section and the Retro / add-on shelves removed.
- Updates come from this repo's releases through Decky's own installer (Settings → Update).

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
