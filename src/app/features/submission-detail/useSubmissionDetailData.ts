/**
 * Breadcrumbs: src > app > features > submission-detail > use submission detail data
 * Purpose: Load the submission-detail payload and expose route-level fetch state.
 * Public contract: Exports the data-loading hook used by the submission-detail page hook.
 */
import { useEffect, useState } from "react";

import { fetchSubmissionDetail } from "../../lib/rrlmsApi";
import type { SubmissionDetailData } from "../../lib/rrlmsModels";

// Section: submission-detail data loading

export function useSubmissionDetailData(id: string | undefined) {
  const [detail, setDetail] = useState<SubmissionDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadDetail() {
      if (!id) {
        if (isMounted) {
          setDetail(null);
          setErrorMessage("Submission ID is missing.");
          setIsLoading(false);
        }
        return;
      }

      if (isMounted) {
        setIsLoading(true);
      }

      try {
        const data = await fetchSubmissionDetail(id);
        if (!isMounted) {
          return;
        }
        setDetail(data);
        setErrorMessage("");
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load submission detail.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadDetail();
    return () => {
      isMounted = false;
    };
  }, [id]);

  return {
    detail,
    setDetail,
    isLoading,
    errorMessage,
    setErrorMessage,
  };
}
