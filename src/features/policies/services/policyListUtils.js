export function filterPolicies(policies, searchTerm) {
  const query = searchTerm.trim().toLowerCase();
  if (!query) return policies;

  return policies.filter((policy) => {
    const searchableText = [
      policy.title,
      policy.description,
      ...(policy.documents ?? []).map((document) => document.name),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(query);
  });
}

export function paginatePolicies(policies, page, pageSize) {
  const startIndex = (page - 1) * pageSize;
  return policies.slice(startIndex, startIndex + pageSize);
}
