const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

test("scorecard keeps unavailable separate from zero and computes like-for-like KPIs", () => {
  const html = readFileSync(join(__dirname, "..", "_maintainer", "commercial-dashboard.html"), "utf8");
  const fields = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(([, key]) => [
    key, { value:"", valueAsNumber:NaN, validity:{valid:true} }
  ]));
  const listeners = {};
  const form = { addEventListener: (type, callback) => { listeners[type] = callback; } };
  runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], {
    document:{ getElementById: id => fields[id], querySelector: () => form },
    setTimeout: callback => callback()
  });
  const fill = values => {
    for (const [key, value] of Object.entries(values)) fields[key].valueAsNumber = value;
    listeners.input();
  };
  const out = id => fields["out-" + id].textContent;
  assert.equal(out("clicks"), "Unavailable");
  assert.equal(out("net"), "Unavailable");
  fill({clicks:0, impressions:0, fees:0, ads:0, costs:0});
  assert.equal(out("clicks"), "0");
  assert.equal(out("ctr"), "Unavailable");
  assert.equal(out("net"), "$0.00");
  fill({impressions:1000, sessions:100, engaged:45, "tool-sessions":30, completions:12, "affiliate-sessions":9,
    "amazon-clicks":20, orders:2, fees:5, ads:0, costs:1});
  fill({"planner-users":100,"planner-next":25,"planner-comparison":10});
  assert.equal(out("planner-next"), "25%");
  assert.equal(out("planner-comparison"), "40%");
  fill({"planner-users":0,"planner-next":0,"planner-comparison":0});
  assert.equal(out("planner-next"), "Unavailable");
  assert.equal(out("planner-comparison"), "Unavailable");
  assert.equal(out("ctr"), "0%");
  assert.equal(out("engaged"), "45%");
  assert.equal(out("complete"), "40%");
  assert.equal(out("handoff"), "9%");
  assert.equal(out("orders"), "0.1");
  assert.equal(out("epc"), "$0.25");
  assert.equal(out("net"), "$4.00");
  fill({completions:31, ads:NaN, fees:-1});
  assert.equal(out("complete"), "Unavailable");
  assert.equal(out("net"), "Unavailable");
  assert.equal(out("epc"), "-$0.05");
});
