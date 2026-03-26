/**
 * Breadcrumbs: src > app > lib > activity session
 * Purpose: Keep the current actor cache scope tab-local so cached reads stay associated with the active Databricks user.
 * Public contract: Exports helpers for reading and updating the current actor cache scope.
 */

const DEFAULT_ACTOR_SCOPE = "anonymous";

let currentActorScope = DEFAULT_ACTOR_SCOPE;

export function getCurrentActorScope() {
  return currentActorScope;
}

export function setCurrentActorScope(actorScope: string | null | undefined) {
  currentActorScope = normalizeActorScope(actorScope);
}

export function normalizeActorScope(actorScope: string | null | undefined) {
  if (typeof actorScope !== "string") {
    return DEFAULT_ACTOR_SCOPE;
  }

  const normalized = actorScope.trim().toLowerCase();
  return normalized || DEFAULT_ACTOR_SCOPE;
}
