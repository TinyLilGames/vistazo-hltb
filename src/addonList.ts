import { useEffect, useState } from "react";
import { safe } from "./safe";
import { isNewer } from "./update";

// The GeForce NOW add-on is a separate Decky plugin by m4rz3r0 (the author of Vistazo). This build
// installs nothing itself: it reads the add-on's latest release on GitHub and hands its zip to
// Decky's own installer with the SHA-256 GitHub publishes for it, and Decky asks the player.
declare const DeckyBackend: any;
declare const DeckyPluginLoader: any;

export const GFN = {
  plugin: "Vistazo GeForce NOW", // its name in Decky
  owner: "m4rz3r0",
  repo: "vistazo-geforcenow",
  zip: "VistazoGeForceNOW.zip",
};
const INSTALL = 0; // Decky's PluginInstallType.INSTALL
const UPDATE = 2;

// The version on the Deck, "" when it is not installed.
export const installedVersion = (): string =>
  safe(() => String(DeckyPluginLoader.plugins.find((p: any) => p.name === GFN.plugin)?.version ?? ""), "");

// The add-on's latest release: only its own zip, at its own repository's address, with its sum.
async function latest(): Promise<{ version: string; url: string; hash: string } | null> {
  const reply = await fetch(`https://api.github.com/repos/${GFN.owner}/${GFN.repo}/releases/latest`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!reply.ok) return null;
  const data = await reply.json();
  const version = /^v(\d+(\.\d+)*)$/.exec(String(data?.tag_name ?? ""))?.[1];
  const asset = (Array.isArray(data?.assets) ? data.assets : []).find((a: any) => a?.name === GFN.zip);
  const url = String(asset?.browser_download_url ?? "");
  const hash = /^sha256:([0-9a-f]{64})$/.exec(String(asset?.digest ?? ""))?.[1];
  if (!version || !hash || url !== `https://github.com/${GFN.owner}/${GFN.repo}/releases/download/v${version}/${GFN.zip}`)
    return null;
  return { version, url, hash };
}

// Opens Decky's own dialog to install the add-on, or to update it. "none": nothing newer;
// "failed": GitHub could not be asked or has no release to trust.
export async function installGfn(): Promise<"asked" | "none" | "failed"> {
  try {
    const release = await latest();
    if (!release) return "failed";
    const have = installedVersion();
    if (have && !isNewer(release.version, have)) return "none";
    await DeckyBackend.call("utilities/install_plugin", release.url, GFN.plugin, release.version, release.hash, have ? UPDATE : INSTALL);
    return "asked";
  } catch (e) {
    console.warn("[Vistazo] GeForce NOW install", e);
    return "failed";
  }
}

// The installed version, looked at again now and then (it changes when Decky installs the plugin).
export function useGfnVersion(): string {
  const [v, set] = useState(installedVersion);
  useEffect(() => {
    const timer = setInterval(() => set(installedVersion()), 3000);
    return () => clearInterval(timer);
  }, []);
  return v;
}
