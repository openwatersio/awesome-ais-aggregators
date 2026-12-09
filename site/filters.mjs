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
