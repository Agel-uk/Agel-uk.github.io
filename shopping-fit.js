(() => {
  "use strict";
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const dimension = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 });
  const tools = {
    dock(fields) {
      const number = name => fields.namedItem(name).valueAsNumber;
      const charging = number("host") - number("target");
      const need = number("screens");
      const supported = number("verified");
      const power = charging < 0
        ? "Host charging is " + Math.abs(charging) + " W below your target."
        : "Host charging meets your target by " + charging + " W.";
      const displays = supported ? (supported >= need
        ? "The documented display count covers your setup."
        : "The documented display count falls short.") : "Display support is unverified.";
      const verified = fields.namedItem("connection").checked && fields.namedItem("charge").checked;
      const status = charging < 0 || (supported && supported < need) ? "Falls short."
        : verified && supported ? "Meets the requirements you verified." : "Verify compatibility before buying.";
      return status + " " + power + " " + displays + " Setup estimate: " +
        money.format((Math.round(number("price") * 100) + Math.round(number("extras") * 100)) / 100) +
        " before tax and shipping.";
    },
    luggage(fields) {
      const get = name => fields.namedItem(name).valueAsNumber;
      const sides = prefix => [1, 2, 3].map(index => Math.round(get(prefix + index) * 1000)).sort((a, b) => b - a);
      const first = sides("limit");
      const second = fields.namedItem("second").checked ? sides("other") : first;
      const limit = first.map((side, i) => Math.min(side, second[i]));
      const evaluate = prefix => {
        const clearance = limit.map((side, i) => side - sides(prefix)[i]);
        const tightest = Math.min(...clearance);
        return tightest < 0
          ? "over your limits by up to " + dimension.format(-tightest / 1000) + " in"
          : "within your limits, with " + dimension.format(tightest / 1000) + " in tightest clearance";
      };
      return "Bag A is " + evaluate("a") + ". Bag B is " + evaluate("b") +
        ". Confirm weight, fare allowance and any total-size rule separately.";
    }
  };
  for (const form of document.querySelectorAll("[data-shopping-fit]")) {
    const tool = form.dataset.shoppingFit;
    const output = form.querySelector("output");
    const next = form.querySelector("[data-shopping-next]");
    const toggle = form.elements.namedItem("second");
    if (toggle) {
      const secondLimits = form.querySelector("[data-other-limits]");
      const sync = () => { secondLimits.disabled = secondLimits.hidden = !toggle.checked; };
      toggle.addEventListener("change", sync);
      sync();
    }
    form.addEventListener("input", () => {
      output.textContent = "";
      if (next) next.hidden = true;
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      output.textContent = tools[tool](form.elements);
      if (next) next.hidden = false;
      window.DealLensAnalytics?.recordToolComplete(tool);
    });
    form.hidden = false;
  }
})();
