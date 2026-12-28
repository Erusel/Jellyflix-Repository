// Régénère manifest.json (catalogue Jellyfin) à partir des releases GitHub des plugins Jellyflix.
//   node update.mjs            (GITHUB_TOKEN facultatif, pour ne pas être limité par l'API)
// Pour chaque release, les zips « jellyflix-<module>_X.Y.Z.11.zip » (Jellyfin 10.11) et
// « …_X.Y.Z.12.zip » (Jellyfin 12.x) deviennent deux versions du plugin dans le catalogue.
import fs from "node:fs";
import crypto from "node:crypto";

const OWNER = "Erusel";
// Jellyflix Intro, Navigation, Accueil, Fiches et Animations sont réunis dans Jellyflix Interface ;
// Jellyflix Lecteur et Notifications font partie de Jellyflix Core depuis la 1.2.0
const REPOS = ["Jellyflix-Core", "Jellyflix-Interface", "Jellyflix-Studio", "Jellyflix-Planning"];
// suffixe de version → version minimale de Jellyfin (targetAbi)
const ABI = { 11: "10.11.0.0", 12: "12.0.0.0" };
const FILE = new URL("./manifest.json", import.meta.url);

const headers = { "User-Agent": "jellyflix-repository", Accept: "application/vnd.github+json" };
if (process.env.GITHUB_TOKEN) headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;

async function gh(path) {
  const r = await fetch("https://api.github.com" + path, { headers });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`${path} : HTTP ${r.status}`);
  return r.json();
}
function cmpVersion(a, b) {
  const x = a.split(".").map(Number), y = b.split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (y[i] || 0) - (x[i] || 0);
  return 0;
}

const previous = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : [];
// sommes de contrôle déjà connues : pas besoin de retélécharger les anciens zips
const known = new Map(previous.flatMap(p => p.versions.map(v => [v.sourceUrl, v.checksum])));

const manifest = [];
for (const repo of REPOS) {
  const file = await gh(`/repos/${OWNER}/${repo}/contents/plugin.json`);
  if (!file) { console.warn(`${repo} : pas de plugin.json, ignoré`); continue; }
  const meta = JSON.parse(Buffer.from(file.content, "base64").toString("utf8"));
  const releases = (await gh(`/repos/${OWNER}/${repo}/releases?per_page=100`)) || [];

  const versions = [];
  for (const rel of releases) {
    if (rel.draft || rel.prerelease) continue;
    for (const asset of rel.assets) {
      const m = /_(\d+\.\d+\.\d+)\.(\d+)\.zip$/.exec(asset.name);
      if (!m || !ABI[m[2]]) continue;
      const url = asset.browser_download_url;
      let checksum = known.get(url);
      if (!checksum) {
        const r = await fetch(url, { headers: { "User-Agent": headers["User-Agent"] } });
        if (!r.ok) throw new Error(`${url} : HTTP ${r.status}`);
        checksum = crypto.createHash("md5").update(Buffer.from(await r.arrayBuffer())).digest("hex");
      }
      versions.push({
        version: `${m[1]}.${m[2]}`,
        changelog: (rel.body || "").trim(),
        targetAbi: ABI[m[2]],
        sourceUrl: url,
        checksum,
        timestamp: rel.published_at
      });
    }
  }
  versions.sort((a, b) => cmpVersion(a.version, b.version));

  manifest.push({
    guid: meta.guid,
    name: meta.name,
    description: meta.description,
    overview: meta.overview,
    owner: meta.owner,
    category: meta.category,
    imageUrl: "",
    versions
  });
  console.log(`${meta.name.padEnd(26)} ${versions.map(v => v.version).join(", ") || "(aucune release)"}`);
}

const json = JSON.stringify(manifest, null, 2) + "\n";
if (!fs.existsSync(FILE) || fs.readFileSync(FILE, "utf8") !== json) {
  fs.writeFileSync(FILE, json);
  console.log("manifest.json mis à jour");
} else {
  console.log("manifest.json déjà à jour");
}
