/**
 * Breadcrumbs: src > app > lib > approval targets
 * Purpose: Normalize approval target rows shared by approval policy, workflow, and assignment runtime forms.
 * Public contract: Exports pure helpers for building and parsing `name|email|role` target lists.
 */
type TargetDefaults = {
  name?: string;
  email?: string;
  role?: string;
  primaryFirst?: boolean;
};

type ApprovalTarget = Record<string, unknown>;

// Section: approval target helpers

export function createPrimaryApprovalTarget(args: {
  name: string;
  email: string;
  role: string;
}): ApprovalTarget {
  return {
    name: args.name,
    email: args.email,
    role: args.role,
    type: "USER",
    is_primary: true,
  };
}

export function formatApprovalTargetsText(targets: ApprovalTarget[]): string {
  return targets
    .map((target) => {
      const name = String(target.name ?? "").trim();
      const email = String(target.email ?? "").trim();
      const role = String(target.role ?? "").trim();
      return [name, email, role].join("|");
    })
    .filter((line) => line !== "||")
    .join("\n");
}

export function parseApprovalTargetsText(
  value: string,
  defaults: TargetDefaults = {},
): ApprovalTarget[] {
  const rows = value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [name = "", email = "", role = ""] = line.split("|");
      return {
        name: name.trim() || defaults.name || "",
        email: email.trim() || defaults.email || "",
        role: role.trim() || defaults.role || "",
        type: "USER",
        is_primary: defaults.primaryFirst ? index === 0 : false,
      } satisfies ApprovalTarget;
    });

  if (rows.length > 0) {
    return rows;
  }

  if (!defaults.name && !defaults.email && !defaults.role) {
    return [];
  }

  return [
    {
      name: defaults.name || "",
      email: defaults.email || "",
      role: defaults.role || "",
      type: "USER",
      is_primary: Boolean(defaults.primaryFirst),
    },
  ];
}
