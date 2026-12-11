export const statusLabels = {
  yes: "Yes",
  conditional: "Conditional",
  no: "No",
  unconfirmed: "Unconfirmed",
};

const accountFreeStatus = { yes: "no", no: "yes" };

export function feedWithoutAccount(requirement) {
  if (!requirement) return undefined;
  return {
    ...requirement,
    status: accountFreeStatus[requirement.status] ?? requirement.status,
  };
}

export const stationBenefitTypes = {
  feedForwarding: { emoji: "🔀", label: "Forwards your feed" },
  stationStats: { emoji: "📊", label: "Station stats" },
  feedAlerts: { emoji: "🔔", label: "Feed alerts" },
  trackingPlan: { emoji: "🎟️", label: "Tracking plan or app" },
  mapEmbed: { emoji: "🗺️", label: "Embeddable map" },
  receiverKit: { emoji: "📡", label: "Receiver kit and support" },
};

export function stationBenefitValues(entry) {
  return (entry.stationBenefits ?? []).map(({ type }) => stationBenefitTypes[type].label);
}

export function feedMethods(protocols) {
  return protocols.split(/,\s*|\s+or\s+/).map((method) => {
    const label = method.trim();
    return { label, value: label.split(/\s+via\s+/)[0] };
  });
}

export function matchesFilters(entry, columns, filters) {
  return columns.every(({ key, values }) => {
    const filter = filters[key];
    if (Array.isArray(filter)) {
      return filter.length === 0 || values(entry).some((value) => filter.includes(value));
    }
    const query = filter?.trim().toLowerCase();
    return !query || values(entry).some((value) => value.toLowerCase().includes(query));
  });
}
