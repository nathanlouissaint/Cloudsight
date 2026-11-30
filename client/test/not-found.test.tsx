import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { NotFoundPage } from "../src/pages/NotFoundPage";

test("unknown routes offer a link back to CloudSight", () => {
  const html = renderToStaticMarkup(<MemoryRouter initialEntries={["/missing"]}><Routes><Route path="*" element={<NotFoundPage />} /></Routes></MemoryRouter>);
  assert.match(html, /Page not found/);
  assert.match(html, /href="\/"/);
});
