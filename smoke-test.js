/*
 * Headless smoke test for index.html (public build).
 *
 * Why this exists: a syntax check (node --check) passes on a page whose
 * functions have been deleted, because a missing function is a runtime
 * error, not a parse error. A bad regex once removed advise(), the six
 * unit-toggle accessors and the fit-class search indexing, and the page
 * shipped broken — it threw on load and rendered almost nothing, while
 * every check in use at the time passed.
 *
 * This loads the page in jsdom, fails on any runtime error, and asserts
 * that each panel actually rendered something. Run it before publishing.
 *
 *   npm install jsdom
 *   node smoke-test.js
 */
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const file = process.argv[2] || path.join(__dirname, "index.html");
const html =
  "<!DOCTYPE html><html><head><meta charset='utf-8'></head><body>" +
  fs.readFileSync(file, "utf8") +
  "</body></html>";

const errors = [];
const vc = new VirtualConsole()
  .on("jsdomError", (e) => errors.push(e.message))
  .on("error", (...a) => errors.push(a.join(" ")));

const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc });
const d = dom.window.document;

// Panels that must contain rendered output once the page settles.
const PANELS = [
  ["advisor", "#fa-out"],
  ["fit limits", "#fb-out"],
  ["search", "#q-out"],
  ["stack-up", "#st-out"],
  ["IT grade", "#it-out"],
  ["ISO card", "#hh-out"],
  ["process", "#pr-out"],
  ["cutting data", "#cs-out"],
  ["press fit", "#ff-out"],
  ["shrink fit", "#sh-out"],
  ["preferred size", "#sz-out"],
  ["GD&T frame", "#gd-read"],
];

setTimeout(() => {
  const fail = [];

  if (errors.length) {
    errors.forEach((e) => fail.push("runtime error: " + e.split("\n")[0]));
  }

  const text = (sel) => {
    const el = d.querySelector(sel);
    return el ? el.textContent.replace(/\s+/g, " ").trim() : null;
  };

  for (const [label, sel] of PANELS) {
    const t = text(sel);
    if (t === null) fail.push(`${label}: element ${sel} missing`);
    else if (t.length < 15) fail.push(`${label}: rendered nothing`);
  }

  // Structural expectations
  const guideRows = d.querySelectorAll("#fa-tbl tbody tr").length;
  if (guideRows < 5) fail.push(`class guide table has ${guideRows} rows, expected the RC family`);
  if (!d.querySelectorAll("#fb-bore svg").length) fail.push("shaft-in-bore diagram not drawn");
  if (!d.querySelectorAll("#fb-stack svg").length) fail.push("tolerance-zone diagram not drawn");
  if (d.querySelectorAll("#audit-rows tr").length < 5) fail.push("provenance table is short");

  // The two worked examples the tool is calibrated against.
  const fit = text("#fb-out") || "";
  if (!/clearance/.test(fit))
    fail.push("fit builder should classify the default H8/f7 as a clearance fit");
  const press = text("#ff-out") || "";
  if (!/25\.3/.test(press))
    fail.push("press-fit default should give p = 25.3 MPa");

  if (fail.length) {
    console.log("FAIL (" + fail.length + ")");
    fail.forEach((f) => console.log("  - " + f));
    process.exit(1);
  }
  console.log("PASS — no runtime errors, all " + PANELS.length + " panels rendered, defaults compute");
  process.exit(0);
}, 1000);
