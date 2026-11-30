import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

test("generated sitemap matches canonical indexable metadata and robots policy", () => {
  const temp = mkdtempSync(join(tmpdir(), "cloudsight-sitemap-"));
  try {
    const dist = join(temp, "dist");
    mkdirSync(dist);
    writeFileSync(join(dist, "index.html"), '<html><head><title>CloudSight</title></head><body><div id="root"></div></body></html>');
    execFileSync(process.execPath, [fileURLToPath(new URL("../scripts/seo-build.mjs", import.meta.url))], { cwd: temp });
    for (const name of ["app-shell.html", "404.html"]) {
      const html = readFileSync(join(dist, name), "utf8");
      assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
      assert.doesNotMatch(html, /rel="canonical"|data-cloudsight-schema|<meta name="description"/);
      assert.match(html, /<div id="root"><\/div>/);
    }
    const pages = JSON.parse(readFileSync(new URL("../src/seo/pages.json", import.meta.url), "utf8"));
    const schemas = JSON.parse(readFileSync(new URL("../src/seo/structured-data.json", import.meta.url), "utf8"));
    const xml = readFileSync(join(dist, "sitemap.xml"), "utf8");
    assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">(?:\s*<url><loc>[^<]+<\/loc><\/url>)*\s*<\/urlset>\s*$/);
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const expected = Object.entries(pages).filter(([, page]) => !(page as { noindex?: boolean }).noindex).map(([path]) => `https://cloudsightmail.com${path}`);
    assert.deepEqual(urls, expected);
    assert.equal(new Set(urls).size, urls.length);
    for (const url of urls) {
      const parsed = new URL(url);
      assert.equal(parsed.origin, "https://cloudsightmail.com");
      assert.equal(parsed.search, "");
      assert.equal(parsed.hash, "");
      assert.ok(parsed.pathname === "/" || !parsed.pathname.endsWith("/"));
      const html = readFileSync(join(dist, parsed.pathname, "index.html"), "utf8");
      const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"\s*\/>/g)].map((match) => match[1]);
      assert.deepEqual(canonicals, [url]);
      const schema = schemas[parsed.pathname];
      const schemaUrl = schema["@graph"] ? schema["@graph"].find((item: { "@type": string }) => item["@type"] === "WebSite").url : schema.url;
      assert.equal(schemaUrl, url);
      assert.doesNotMatch(html, /<meta name="robots" content="noindex/);
    }
    for (const excluded of ["/spend-guard", "/work/saas-growth-system/demo", "/website-audit/report/example", "/unknown"]) assert.ok(!urls.some((url) => new URL(url).pathname === excluded));
    const spendGuardHtml = readFileSync(join(dist, "spend-guard/index.html"), "utf8");
    assert.match(spendGuardHtml, /<meta name="robots" content="noindex, nofollow"/);
    assert.deepEqual([...spendGuardHtml.matchAll(/<link rel="canonical" href="([^"]+)"\s*\/>/g)].map((match) => match[1]), ["https://cloudsightmail.com/spend-guard"]);
    const robots = readFileSync(join(dist, "robots.txt"), "utf8");
    const rules = robots.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    assert.deepEqual(rules, ["User-agent: *", "Allow: /", "Sitemap: https://cloudsightmail.com/sitemap.xml"]);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
