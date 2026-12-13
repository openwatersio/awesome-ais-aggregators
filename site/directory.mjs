import { feedMethods, feedWithoutAccount, matchesFilters, statusLabels, stationBenefitTypes, stationBenefitValues } from "./filters.mjs";

const { unconfirmed } = statusLabels;
const titleCase = (value) => value[0].toUpperCase() + value.slice(1);

function element(tag, { text, className, ...attributes } = {}, ...children) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  node.append(...children);
  return node;
}

function noted(text, url) {
  return url?.startsWith("https://") ? element("a", { text, href: url }) : text;
}

function badge(text, status = text === unconfirmed ? "unconfirmed" : "") {
  return element("span", { text, className: `badge ${status}` });
}

function sourceColumn(key, label, value) {
  return {
    key, label,
    values: (entry) => [value(entry)?.detail ?? unconfirmed],
    cell: (entry) => {
      const source = value(entry);
      return source ? noted(source.detail, source.sourceUrl) : badge(unconfirmed);
    },
  };
}

function answerCell(label, detail, sourceUrl, status) {
  const explanation = detail ?? (sourceUrl ? "Source" : "");
  return element("div", { className: "stack" }, badge(label, status),
    ...(explanation ? [element("span", { className: "detail" }, noted(explanation, sourceUrl))] : []),
  );
}

function statusColumn(key, label, value = (entry) => entry.access[key]) {
  return {
    key, label, filter: "select",
    values: (entry) => [statusLabels[value(entry)?.status ?? "unconfirmed"]],
    cell: (entry) => {
      const { status = "unconfirmed", detail, sourceUrl } = value(entry) ?? {};
      return answerCell(statusLabels[status], detail, sourceUrl, status);
    },
  };
}

const network = {
  key: "name", label: "Network",
  values: (entry) => [entry.name],
  cell: (entry) => entry.name,
};

const feed = {
  key: "feed", label: "Feed method", filter: "chips", preferredChoices: ["UDP", "MQTT", "HTTP"],
  values: (entry) => feedMethods(entry.protocols).map(({ value }) => value),
  cell: (entry) => element("div", { className: "stack" },
    element("div", { className: "chips" }, ...feedMethods(entry.protocols).map(({ label }) => badge(label))),
    element("span", { text: entry.signup, className: "detail" }),
    noted("Setup ↗", entry.setupUrl),
  ),
};

const stationBenefits = {
  key: "stationBenefits", label: "Station operator benefits", filter: "chips",
  values: stationBenefitValues,
  cell: (entry) => {
    if (!entry.stationBenefits && entry.benefit) return noted(entry.benefit, entry.benefitSourceUrl);
    if (!entry.stationBenefits?.length) return badge(unconfirmed);
    return element("ul", { className: "benefit-list" },
      ...entry.stationBenefits.map(({ type, detail, sourceUrl }) => {
        const { emoji, label } = stationBenefitTypes[type];
        return element("li", {},
          element("span", { text: `${emoji} `, "aria-hidden": "true" }),
          noted(label, sourceUrl),
          ` · ${detail}`,
        );
      }),
    );
  },
};

const receptionLicense = {
  key: "receptionLicense", label: "Reception license",
  values: ({ receptionLicense }) => receptionLicense
    ? [receptionLicense.label ?? unconfirmed, receptionLicense.detail]
    : [unconfirmed],
  cell: ({ receptionLicense }) => answerCell(
    receptionLicense?.label ?? unconfirmed,
    receptionLicense?.detail,
    receptionLicense?.sourceUrl,
  ),
};

const activeColumns = [
  network,
  feed,
  statusColumn("feedWithoutAccount", "Feed without an account", (entry) => feedWithoutAccount(entry.accountRequired)),
  { ...statusColumn("free", "Free Access"), quick: true },
  stationBenefits,
  statusColumn("contributors", "Contributor API or feed"),
  statusColumn("research", "Research access"),
  statusColumn("rawNmea", "Raw NMEA stream", (entry) => entry.rawNmea),
  statusColumn("trackHistory", "Track history", (entry) => entry.trackHistory),
  statusColumn("commercial", "Commercial use"),
  statusColumn("shareElsewhere", "Share your feed elsewhere"),
  receptionLicense,
  statusColumn("redistribute", "Redistribute network data"),
  sourceColumn("ownership", "Ownership", (entry) => entry.ownership),
];

const formerColumns = [
  network,
  { key: "status", label: "Status", filter: "select", values: (entry) => [titleCase(entry.status)],
    cell: (entry) => badge(titleCase(entry.status)) },
  { key: "date", label: "Date", values: (entry) => [entry.date], cell: (entry) => entry.date },
  { key: "successor", label: "Now part of", values: (entry) => [entry.successor ?? "None"],
    cell: (entry) => entry.successor ?? "None" },
  sourceColumn("detail", "What happened", (entry) => entry),
];

function choices(entries, column) {
  return [...new Set(entries.flatMap(column.values))].sort((a, b) => a.localeCompare(b));
}

function comparison(container, entries, columns, title, notes) {
  const filters = {};
  const count = element("p", { className: "result-count", role: "status" });
  const reset = element("button", { type: "button", text: "Clear filters", className: "button" });
  const form = element("form", { className: "filters", role: "search", "aria-label": `Filter ${title.toLowerCase()}` });
  form.addEventListener("submit", (event) => event.preventDefault());

  const quickFilters = element("div", { className: "quick-filters" });
  const summary = element("summary", { text: "Filter by column" });
  const grid = element("div", { className: "filter-grid" });
  const columnFilters = element("details", {}, summary, grid);
  const controls = [];

  for (const column of columns) {
    const { key, label, filter } = column;
    if (filter === "chips") {
      const options = choices(entries, column);
      const preferred = column.preferredChoices ?? [];
      const orderedOptions = [
        ...preferred.filter((value) => options.includes(value)),
        ...options.filter((value) => !preferred.includes(value)),
      ];
      const group = element("fieldset", {}, element("legend", { text: label }));
      const chips = element("div", { className: "chips" });
      for (const value of orderedOptions) {
        const control = element("input", { type: "checkbox", name: key, value });
        chips.append(element("label", { className: "chip" }, control, element("span", { text: value })));
        controls.push(control);
      }
      group.append(chips);
      quickFilters.append(group);
      continue;
    }

    const control = filter === "select"
      ? element("select", { name: key }, element("option", { value: "", text: "Any status" }),
        ...choices(entries, column).map((value) => element("option", { value, text: value })))
      : element("input", { type: "search", name: key, placeholder: `Search ${label.toLowerCase()}` });
    const field = element("label", { className: "filter-field" }, element("span", { text: label }), control);
    (column.quick ? quickFilters : grid).append(field);
    controls.push(control);
  }

  if (quickFilters.childElementCount) form.append(quickFilters);
  form.append(element("div", { className: "filter-tools" }, columnFilters, reset));
  const rows = entries.map((entry) => element("tr", {}, ...columns.map((column, index) =>
    element(index === 0 ? "th" : "td", index === 0 ? { scope: "row" } : {}, column.cell(entry)))));
  const empty = element("tr", {}, element("td", { colspan: columns.length, className: "empty", text: "No networks match your filters." }));
  const table = element("table", { "aria-label": title },
    element("thead", {}, element("tr", {}, ...columns.map(({ label }) => element("th", { scope: "col", text: label })))),
    element("tbody", {}, ...rows, empty),
  );
  const scroll = element("div", { className: "table-scroll", tabindex: "0", role: "region", "aria-label": `${title} comparison table` }, table);
  const bar = element("div", { className: "result-bar" }, count);
  if (notes) bar.append(element("span", { className: "scroll-hint", text: "Scroll to compare more columns →" }));
  container.append(form, bar, scroll);
  if (notes) container.append(element("p", { className: "notes", text: notes }));

  // The horizontal scroller captures CSS sticky positioning, so follow the page vertically.
  const header = table.tHead;
  function pinHeader() {
    const { top, height } = table.getBoundingClientRect();
    const offset = Math.max(0, Math.min(-top, height - header.getBoundingClientRect().height));
    header.style.transform = offset ? `translateY(${offset}px)` : "";
  }
  window.addEventListener("scroll", pinHeader, { passive: true });
  const observer = new ResizeObserver(pinHeader);
  observer.observe(table);
  observer.observe(document.body);

  function update() {
    for (const control of controls) {
      const { name, type, value } = control;
      if (type === "checkbox") filters[name] = [];
      else if (type === "select-one") filters[name] = value ? [value] : [];
      else filters[name] = value;
    }
    for (const control of controls) {
      if (control.type === "checkbox" && control.checked) filters[control.name].push(control.value);
    }
    let visible = 0;
    rows.forEach((row, index) => {
      row.hidden = !matchesFilters(entries[index], columns, filters);
      visible += Number(!row.hidden);
    });
    empty.hidden = visible > 0;
    count.textContent = `${visible} of ${entries.length} networks`;
    reset.disabled = !Object.values(filters).some((value) => value.length);
  }

  form.addEventListener("input", update);
  reset.addEventListener("click", () => {
    form.reset();
    update();
    summary.focus();
  });
  update();
}

async function load(path) {
  const response = await fetch(new URL(path, import.meta.url));
  if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`);
  return response.json();
}

Promise.all([load("../aggregators.json"), load("../former-aggregators.json")])
  .then(([active, former]) => {
    comparison(document.querySelector("#active"), active, activeColumns, "Active networks",
      "Feed without an account means you can start sending AIS data without a login. Free Access describes what’s available without feeding or paying. A Yes rating also requires Raw NMEA access that is at least conditional. Unconfirmed means the answer could not be verified in public documentation.");
    comparison(document.querySelector("#former-table"), former, formerColumns, "Acquired or closed networks");
  })
  .catch((error) => {
    console.error(error);
    document.querySelector("#load-error").hidden = false;
  });
