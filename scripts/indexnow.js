// Notify IndexNow search engines (Bing, Yahoo, DuckDuckGo via Bing, Yandex, Seznam, Naver)
// about every URL in the sitemap. Run AFTER a deploy is live:  npm run indexnow
// Google does not use IndexNow: use Search Console (sitemap + URL Inspection) for Google.
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const host = "qordictech.com";
const key = "b42b8a85fd15119eacc9800289f91b3c";
const sitemapPath = fileURLToPath(new URL("../public/sitemap.xml", import.meta.url));
const sitemap = await readFile(sitemapPath, "utf8");
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host,
    key,
    keyLocation: `https://${host}/${key}.txt`,
    urlList,
  }),
});

console.log(`IndexNow: submitted ${urlList.length} URLs -> HTTP ${response.status} ${response.statusText}`);
if (response.status >= 400) {
  console.log(await response.text());
  process.exitCode = 1;
}
