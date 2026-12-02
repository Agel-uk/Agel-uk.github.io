const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

const read = file => readFileSync(join(__dirname, "..", file), "utf8");

function load(slug, kind) {
  const html = read(slug + ".html");
  assert.match(html, /src="shopping-fit.js" defer/);
  const numeric = [...html.matchAll(/name="([^"]+)" type="number"[^>]*value="([^"]+)"/g)];
  const fields = Object.fromEntries(numeric.map(([, name, value]) => [name, { valueAsNumber: Number(value) }]));
  for (const [, name] of html.matchAll(/type="checkbox" name="([^"]+)"/g)) fields[name] = { checked: false, addEventListener() {} };
  const output = { textContent: "" };
  const events = [];
  const listeners = {};
  const form = {
    dataset: { shoppingFit: kind },
    elements: { namedItem: name => fields[name] },
    querySelector: selector => selector === "output" ? output : {},
    addEventListener: (name, fn) => { listeners[name] = fn; },
    reportValidity: () => form.valid,
    valid: true
  };
  runInNewContext(read("shopping-fit.js"), {
    document: { querySelectorAll: () => [form] },
    window: { DealLensAnalytics: { recordToolComplete: name => events.push(name) } }
  });
  return {
    fields, events, form, listeners, output,
    submit() {
      listeners.submit({ preventDefault() {} });
      return output.textContent;
    }
  };
}

test("dock reports separate power, documented display and budget conditions", () => {
  const tool = load("usb-c-dock-checker", "dock");
  assert.match(tool.submit(), /Falls short.*5 W below.*unverified.*\$114\.00/);
  tool.fields.host.valueAsNumber = 65;
  tool.fields.verified.valueAsNumber = 2;
  assert.match(tool.submit(), /Verify compatibility/);
  tool.fields.connection.checked = tool.fields.charge.checked = true;
  assert.match(tool.submit(), /Meets the requirements you verified/);
  tool.fields.verified.valueAsNumber = 1;
  assert.match(tool.submit(), /Falls short.*display count falls short/);
  tool.listeners.input();
  tool.form.valid = false;
  assert.equal(tool.submit(), "");
  assert.deepEqual(tool.events, ["dock", "dock", "dock", "dock"]);
});

test("luggage uses exact dimensions, rotation and the stricter flight", () => {
  const tool = load("carry-on-fit-checker", "luggage");
  assert.match(tool.submit(), /Bag A is over your limits by up to 0\.5 in.*Bag B is within/);
  tool.fields.a1.valueAsNumber = 9;
  tool.fields.a3.valueAsNumber = 22;
  assert.match(tool.submit(), /Bag A is within/);
  tool.fields.second.checked = true;
  assert.match(tool.submit(), /Bag A is over your limits by up to 0\.5 in.*Bag B is within/);
  tool.fields.b1.valueAsNumber = 21.501;
  assert.match(tool.submit(), /Bag B is over your limits by up to 0\.001 in/);
});

test("canonical tool pages are discoverable and disclose their tagged retailer links", () => {
  for (const slug of ["usb-c-dock-checker", "carry-on-fit-checker"]) {
    const html = read(slug + ".html");
    assert.ok(read("sitemap.xml").includes("https://agel-uk.github.io/" + slug + ".html"));
    assert.ok(read("index.html").includes(slug + ".html"));
    assert.match(html, /As an Amazon Associate I earn from qualifying purchases/);
    assert.match(html, /tag=deallensai-20.*rel="sponsored nofollow noopener".*\(paid link\)/);
    assert.doesNotMatch(html, /pagead2\.googlesyndication\.com/);
  }
});

test("visible tool breadcrumbs and structured data use the root canonical paths", () => {
  for (const slug of ["usb-c-dock-checker", "carry-on-fit-checker"]) {
    const html = read(slug + ".html");
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
    assert.equal(schema["@type"], "BreadcrumbList");
    assert.equal(schema.itemListElement[1].item, "https://agel-uk.github.io/" + slug + ".html");
    assert.match(html, /aria-label="Breadcrumb"><a href="index.html#tools">Shopping tools<\/a>/);
    assert.match(html, /href="#shop" data-shopping-next hidden/);
    assert.match(html, /id="shop"/);
  }
  assert.match(read("carry-on-fit-checker.html"), /k=carry\+on\+luggage\+external\+dimensions/);
  assert.match(read("index.html"), /"@type": "WebSite"/);
});
