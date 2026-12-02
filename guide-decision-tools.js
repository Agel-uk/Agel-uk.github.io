(() => {
  "use strict";

  const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

  function compareCosts(a, b, aLabel, bLabel) {
    const delta = Math.abs(a - b);
    const result = delta === 0
      ? "The two totals are equal."
      : (a < b ? aLabel : bLabel) + " costs " + usd.format(delta / 100) + " less.";
    return aLabel + ": " + usd.format(a / 100) + ". " +
      bLabel + ": " + usd.format(b / 100) + ". " + result;
  }

  const evaluate = {
    drill(value, cents) {
      return compareCosts(
        cents("bare") + cents("battery") + cents("charger"),
        cents("kit") + cents("kitExtras"),
        "Bare-tool setup", "Kit setup"
      );
    },
    power(value) {
      const rated = value("capacity") * value("voltage") / 1000;
      const delivered = rated * value("efficiency") / 100;
      const port = value("port");
      const target = value("target");
      const portResult = port >= target
        ? "The listed port wattage meets your target. Confirm the voltage profile, cable and output when sharing ports."
        : "The listed port wattage falls below your target. Check the device manual for lower-power behavior.";
      return "Rated energy: " + number.format(rated) + " Wh. Estimated delivered energy: " +
        number.format(delivered) + " Wh at your assumed efficiency. " + portResult;
    },
    laptop(value, cents) {
      return compareCosts(
        cents("base") + cents("upgrades") + cents("baseExtras"),
        cents("configured") + cents("configuredExtras"),
        "Base setup", "Configured setup"
      ) + " Verify both meet the same workload and port requirements before comparing prices.";
    }
  };

  for (const form of document.querySelectorAll("form[data-guide-tool]")) {
    const calculate = evaluate[form.dataset.guideTool];
    const result = form.querySelector("output");
    const value = name => form.elements.namedItem(name).valueAsNumber;
    const cents = name => Math.round(value(name) * 100);

    form.addEventListener("submit", event => {
      event.preventDefault();
      if (form.reportValidity()) result.textContent = calculate(value, cents);
    });
    form.addEventListener("input", () => { result.textContent = ""; });
    form.hidden = false;
  }
})();
