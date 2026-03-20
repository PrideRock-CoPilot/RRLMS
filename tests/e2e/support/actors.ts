/**
 * Breadcrumbs: tests > e2e > support > actors
 * Purpose: Implement the actors module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
export type ActorName =
  | "admin"
  | "manager"
  | "analyst"
  | "reviewer"
  | "compliance"
  | "anonymous";

type ActorDefinition = {
  displayName: string;
  email: string;
  role: string;
};

const ACTORS: Record<ActorName, ActorDefinition> = {
  admin: {
    displayName: "Admin User",
    email: "admin-1@rrlms.local",
    role: "ADMIN",
  },
  manager: {
    displayName: "Sarah Johnson",
    email: "sarah.johnson@rrlms.local",
    role: "MANAGER",
  },
  analyst: {
    displayName: "Mike Chen",
    email: "mike.chen@rrlms.local",
    role: "ANALYST",
  },
  reviewer: {
    displayName: "John Smith",
    email: "john.smith@rrlms.local",
    role: "ANALYST",
  },
  compliance: {
    displayName: "Emily Davis",
    email: "emily.davis@rrlms.local",
    role: "COMPLIANCE",
  },
  anonymous: {
    displayName: "Databricks User",
    email: "identity unavailable",
    role: "REQUESTER",
  },
};

export function getActor(actorName: ActorName): ActorDefinition {
  return ACTORS[actorName];
}

export function getActorHeaders(actorName: ActorName): Record<string, string> {
  if (actorName === "anonymous") {
    return {};
  }

  const actor = getActor(actorName);

  return {
    "x-forwarded-access-token": `rrlms-e2e-${actorName}-token`,
    "x-forwarded-email": actor.email,
    "x-forwarded-preferred-username": actor.displayName,
    "x-forwarded-user": actor.email,
  };
}
