"use strict";
(() => {
  const get = id => document.getElementById(id);
  const form = get("shopping-plan");
  const category = get("plan-category");
  const stage = get("plan-stage");
  const budget = get("plan-budget");
  const total = get("plan-total");
  const result = get("plan-result");
  const status = get("plan-status");
  const saveStatus = get("save-status");
  const savedActions = get("saved-actions");
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const storageKey = "deallens-shopping-plan-v1";
  const guides = window.DEALLENS_GUIDES;
  const stages = ["research", "compare", "checkout"];
  const comparisonTools = {
    "guide-cordless-drills.html": ["guide-cordless-drills.html#drill-kit-math", "Compare drill kit costs"],
    "guide-power-banks.html": ["guide-power-banks.html#power-bank-math", "Compare power and capacity"],
    "guide-laptops.html": ["guide-laptops.html#laptop-setup-cost", "Compare laptop setup costs"],
    "guide-monitors.html": ["usb-c-dock-checker.html", "Check dock and monitor fit"],
    "guide-carry-on-luggage.html": ["carry-on-fit-checker.html", "Compare two bags"],
    "usb-c-dock-checker.html": ["usb-c-dock-checker.html", "Check charging and display support"]
  };
  let currentPlan = null;

  for (const guide of guides) category.add(new Option(guide.name, guide.url));
  const categoryLinks = new Map(guides.map(guide => [guide.url, guide]));
  const requestedCategory = new URLSearchParams(location.search).get("item");
  if (categoryLinks.has(requestedCategory)) {
    category.value = requestedCategory;
    stage.value = "compare";
  }
  const cents = input => input.value === "" ? null : Math.round(input.valueAsNumber * 100);

  function validAmount(value) {
    return value === null || (Number.isSafeInteger(value) && value >= 0 && value <= 1000000000);
  }

  function readSaved() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey));
      if (data && categoryLinks.has(data.category) && stages.includes(data.stage)
          && validAmount(data.budget) && validAmount(data.total)) return data;
    } catch {}
    return null;
  }

  function addCheck(text) {
    const item = document.createElement("li");
    item.textContent = text;
    get("plan-checks").append(item);
  }

  function render(plan) {
    currentPlan = plan;
    const guide = categoryLinks.get(plan.category);
    get("result-heading").textContent = "Your plan for " + guide.name.toLowerCase();
    let summary = "Set an all-in budget when you have a listing to compare.";
    if (plan.budget !== null && plan.total !== null) {
      const remaining = plan.budget - plan.total;
      const amount = money.format(Math.abs(remaining) / 100);
      summary = remaining === 0 ? "Your estimate exactly matches your budget."
        : remaining < 0 ? "Your estimate is " + amount + " over budget."
          : "Your estimate leaves " + amount + " in your budget.";
    } else if (plan.budget !== null) {
      summary = "Budget: " + money.format(plan.budget / 100) + ". Add an all-in estimate to check the difference.";
    } else if (plan.total !== null) {
      summary = "Estimated total: " + money.format(plan.total / 100) + ". Enter a budget to check how much room you have.";
    }
    get("plan-summary").textContent = summary;
    get("plan-checks").replaceChildren();
    addCheck("Check the exact model for " + guide.primary.toLowerCase() + ".");
    addCheck("Also verify " + guide.secondary.toLowerCase() + ".");
    const checkout = plan.stage === "checkout";
    addCheck(checkout
      ? "Confirm the seller, total at checkout, return window and warranty for that listing."
      : "Write down which requirements are still unverified before making a shortlist.");
    const next = checkout ? ["us-shopping-checklist.html", "Review the checkout checklist"]
      : plan.stage === "research" ? [guide.url, "Start with " + (guide.guide ? "the compatibility tool" : "the buying guide")]
      : comparisonTools[guide.url] || [guide.comparison, "Compare your shortlist"];
    get("plan-next").href = next[0];
    get("plan-next").textContent = next[1];
    get("plan-guide").href = guide.guide || guide.url;
    get("plan-guide").hidden = get("plan-next").href === get("plan-guide").href;
    const comparison = guide.comparison;
    const compare = get("plan-compare");
    compare.hidden = !comparison || get("plan-next").href === new URL(comparison, location.href).href;
    if (comparison) compare.href = comparison;
    saveStatus.textContent = "Saving is optional. Use it to resume a purchase later.";
    result.hidden = false;
    get("result-heading").focus();
  }

  form.addEventListener("input", () => {
    currentPlan = null;
    result.hidden = true;
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    render({category:category.value, stage:stage.value, budget:cents(budget), total:cents(total)});
    window.DealLensAnalytics?.recordToolComplete("planner");
  });
  for (const id of ["plan-next", "plan-guide", "plan-compare"]) {
    get(id).addEventListener("click", event => {
      if (!currentPlan || event.defaultPrevented) return;
      const link = event.currentTarget;
      const destination = new URL(link.href);
      const comparison = destination.pathname.endsWith("/decision-lab.html");
      const standardClick = !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
      if (comparison && standardClick) {
        try {
          const handoff = { category: destination.searchParams.get("category"), budget: currentPlan.budget };
          sessionStorage.setItem("deallens-comparison-handoff-v1", JSON.stringify(handoff));
        } catch {}
      }
      const action = comparison ? "comparison"
        : destination.pathname.endsWith("/us-shopping-checklist.html") ? "checkout"
        : id === "plan-guide" || (currentPlan.stage === "research" && currentPlan.category.startsWith("guide-"))
          ? "guide" : "tool";
      window.DealLensAnalytics?.recordPlannerNext(action);
    });
  }
  get("save-plan").addEventListener("click", () => {
    if (!currentPlan) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(currentPlan));
      savedActions.hidden = false;
      saveStatus.textContent = "Saved on this device.";
    } catch {
      saveStatus.textContent = "This browser is blocking local saving.";
    }
  });
  get("resume-plan").addEventListener("click", () => {
    const plan = readSaved();
    if (!plan) {
      savedActions.hidden = true;
      status.textContent = "No saved plan is available.";
      return;
    }
    category.value = plan.category;
    stage.value = plan.stage;
    budget.value = plan.budget === null ? "" : (plan.budget / 100).toFixed(2);
    total.value = plan.total === null ? "" : (plan.total / 100).toFixed(2);
    render(plan);
  });
  get("forget-plan").addEventListener("click", () => {
    try {
      localStorage.removeItem(storageKey);
      savedActions.hidden = true;
      status.textContent = "Saved plan removed.";
      category.focus();
    } catch {
      status.textContent = "This browser did not allow the saved plan to be removed.";
    }
  });
  savedActions.hidden = !readSaved();
  form.hidden = false;
})();
