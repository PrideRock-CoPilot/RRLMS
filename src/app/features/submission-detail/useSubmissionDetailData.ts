/**
 * Breadcrumbs: src > app > features > submission-detail > use submission detail data
 * Purpose: Load the submission-detail payload and expose route-level fetch state.
 * Public contract: Exports the data-loading hook used by the submission-detail page hook.
 */
import { useCallback, useEffect } from "react";

import { fetchSubmissionDetail } from "../../lib/rrlmsApi";
import type { SubmissionDetailData } from "../../lib/rrlmsModels";
import { useTrackedCachedResource } from "../../lib/useTrackedCachedResource";

// Section: submission-detail data loading

export function useSubmissionDetailData(id: string | undefined) {
  const loadDetail = useCallback(async () => {
    if (!id) {
      throw new Error("Submission ID is missing.");
    }
    return fetchSubmissionDetail(id);
  }, [id]);
  const resource = useTrackedCachedResource<SubmissionDetailData>({
    cacheKey: `submission:detail:${id ?? "missing"}`,
    scenario: "submission",
    label: "Loading submission details...",
    load: loadDetail,
    enabled: Boolean(id),
    deps: [id],
  });
  const setResourceData = resource.setData;
  const setResourceErrorMessage = resource.setErrorMessage;

  useEffect(() => {
    if (id) {
      return;
    }
    setResourceData(undefined);
    setResourceErrorMessage("Submission ID is missing.");
  }, [id, setResourceData, setResourceErrorMessage]);

  function setDetail(
    value:
      | SubmissionDetailData
      | null
      | ((current: SubmissionDetailData | null) => SubmissionDetailData | null),
  ) {
    setResourceData((current) => {
      const currentValue = current ?? null;
      if (typeof value === "function") {
        return value(currentValue) ?? undefined;
      }
      return value ?? undefined;
    });
  }

  return {
    detail: resource.data ?? null,
    setDetail,
    isLoading: id ? resource.isLoading : false,
    isRefreshing: resource.isRefreshing,
    errorMessage: resource.errorMessage,
    setErrorMessage: setResourceErrorMessage,
  };
}
