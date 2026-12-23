export function normalizeRole(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function jobMatchesTargetRoles(title: string, targetRoles: string[]) {
  const jobTitle = normalizeRole(title);
  if (!jobTitle) return false;

  return targetRoles.some((role) => {
    const target = normalizeRole(role);
    if (!target) return false;
    return jobTitle === target || jobTitle.includes(target) || target.includes(jobTitle);
  });
}
