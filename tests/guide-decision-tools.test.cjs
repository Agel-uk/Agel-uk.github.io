const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

const read = file => readFileSync(join(__dirname, "..", file), "utf8");
const script = read("guide-decision-tools.js");

function loadTool(slug, kind) {
  const html = read("guide-" + slug + ".html");
  assert.match(html, /src="guide-decision-tools.js" defer/);
  const markup = html.match(new RegExp('<form[^>]*data-guide-tool="' + kind + '"[^>]*>([\\s\\S]*?)</form>'));
  assert.ok(markup, "expected form on " + slug);
  const fields = Object.fromEntries(
    [...markup[1].matchAll(/name="([^"]+)"[^>]*value="([^"]+)"/g)]
      .map(([, name, value]) => [name, { valueAsNumber: Number(value) }])
  );
  const output = { textContent: "" };
  const listeners = {};
  const form = {
    dataset: { guideTool: kind },
    elements: { namedItem: name => fields[name] },
    hidden: true,
    valid: true,
    querySelector: () => output,
    addEventListener: (name, callback) => { listeners[name] = callback; },
    reportValidity: () => form.valid
  };
  runInNewContext(script, { document: { querySelectorAll: () => [form] } });
  assert.equal(form.hidden, false);
  return {
    submit() {
      listeners.submit({ preventDefault() {} });
      return output.textContent;
    },
    edit(name, value, valid = true) {
      fields[name].valueAsNumber = value;
      form.valid = valid;
      listeners.input();
      assert.equal(output.textContent, "");
    }
  };
}

test("drill compares missing parts and already-owned parts", () => {
  const tool = loadTool("cordless-drills", "drill");
  assert.equal(tool.submit(), "Bare-tool setup: $195.00. Kit setup: $145.00. Kit setup costs $50.00 less.");
  tool.edit("battery", 0);
  tool.edit("charger", 0);
  assert.match(tool.submit(), /Bare-tool setup costs \$60\.00 less/);
  tool.edit("kit", 85);
  assert.match(tool.submit(), /totals are equal/);
});

test("power bank estimates energy separately from wattage and rejects invalid inputs", () => {
  const tool = loadTool("power-banks", "power");
  assert.match(tool.submit(), /74 Wh.*59\.2 Wh.*falls below/);
  tool.edit("port", 65);
  assert.match(tool.submit(), /meets your target/);
  tool.edit("efficiency", 101, false);
  assert.equal(tool.submit(), "");
});

test("laptop includes supported upgrades and required equipment", () => {
  const tool = loadTool("laptops", "laptop");
  assert.match(tool.submit(), /Base setup: \$815\.00.*Configured setup costs \$15\.00 less/);
  tool.edit("baseExtras", 0);
  assert.match(tool.submit(), /Base setup costs \$60\.00 less/);
});
