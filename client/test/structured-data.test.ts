import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const schema = JSON.parse(readFileSync(new URL("../src/seo/structured-data.json", import.meta.url), "utf8"));
const pages = JSON.parse(readFileSync(new URL("../src/seo/pages.json", import.meta.url), "utf8"));

test("homepage structured data describes CloudSight and its supported services", () => {
  const graph = schema["/"]["@graph"];
  assert.deepEqual(graph.map((item: { "@type": string }) => item["@type"]), ["Organization", "WebSite", "Service"]);
  const [organization, website, service] = graph;
  assert.equal(organization["@id"], "https://cloudsightmail.com/#organization");
  assert.equal(organization.url, "https://cloudsightmail.com/");
  assert.equal(website["@id"], "https://cloudsightmail.com/#website");
  assert.equal(website.publisher["@id"], organization["@id"]);
  assert.equal(service.provider["@id"], organization["@id"]);
  assert.equal(service.serviceType.length, 8);
  for (const key of ["address", "telephone", "aggregateRating", "review", "foundingDate"]) assert.equal(organization[key], undefined);
});

test("schema is restricted to indexable routes and describes Forma as a concept", () => {
  assert.deepEqual(Object.keys(schema).sort(), ["/", "/work/saas-growth-system"].sort());
  for (const path of Object.keys(schema)) assert.ok(pages[path] && !pages[path].noindex);
  const forma = schema["/work/saas-growth-system"];
  assert.equal(forma["@type"], "CreativeWork");
  assert.equal(forma.url, "https://cloudsightmail.com/work/saas-growth-system");
  assert.match(forma.description, /self-initiated.*simulated/i);
  assert.equal(forma.creator["@id"], "https://cloudsightmail.com/#organization");
});
