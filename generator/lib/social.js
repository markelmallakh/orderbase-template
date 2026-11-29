// Pull public profile info (title, bio, cover image) from an Instagram / Facebook / website URL.
// Uses the page's Open Graph tags. Instagram and Facebook often hide these behind a login wall,
// so a miss is normal: the result says so and the wizard keeps going.
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

function decode(s) {
  return String(s || "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .trim();
}
function meta(html, key) {
  const re = new RegExp('<meta[^>]+(?:property|name)=["\']' + key.replace(":", "\\:") + '["\'][^>]*>', "i");
  const tag = html.match(re);
  if (!tag) return "";
  const c = tag[0].match(/content=["']([^"']*)["']/i);
  return c ? decode(c[1]) : "";
}

async function fetchProfile(url) {
  let u;
  try { u = new URL(url); } catch { return { ok: false, note: "That doesn't look like a valid link." }; }
  if (!/^https?:$/.test(u.protocol)) return { ok: false, note: "Use an http(s) link." };
  let res;
  try {
    res = await fetch(u, { headers: { "User-Agent": UA, "Accept-Language": "en" }, redirect: "follow", signal: AbortSignal.timeout(10000) });
  } catch (e) {
    return { ok: false, note: "Couldn't reach the page (" + (e.name === "TimeoutError" ? "timed out" : e.message) + ")." };
  }
  const html = (await res.text()).slice(0, 600000);
  const out = {
    title: meta(html, "og:title") || decode((html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1]),
    description: meta(html, "og:description") || meta(html, "description"),
    image: meta(html, "og:image"),
    finalUrl: res.url
  };
  const walled = /login|accounts\/login|checkpoint/i.test(res.url) || (!out.description && !out.image);
  out.ok = !!(out.title || out.description || out.image) && !walled;
  if (!out.ok) out.note = "The page didn't share public details (it likely needs a login). Add the brief and images manually.";
  return out;
}

async function downloadImage(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15000) });
  const type = res.headers.get("content-type") || "";
  if (!res.ok || !type.startsWith("image/")) throw new Error("not an image");
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > 15 * 1024 * 1024) throw new Error("image too large");
  const ext = (type.split("/")[1] || "jpg").replace("jpeg", "jpg").replace(/[^a-z0-9]/g, "").slice(0, 5) || "jpg";
  return { buf, ext };
}

module.exports = { fetchProfile, downloadImage };
