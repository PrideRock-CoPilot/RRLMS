/**
 * Breadcrumbs: src > app > features > requests > useRequestsPage
 * Purpose: Own Requests workspace data loading, selection state, and mutation handlers outside the page JSX.
 * Public contract: Exports the Requests page hook used by the route entry component.
 */

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";

import {
  addAdHocRequestCorrespondence,
  addReportChangeRequestCorrespondence,
  applyAdHocRequestAction,
  applyReportChangeRequestAction,
  createAdHocRequest,
  createReportChangeRequest,
  fetchAdHocRequestDetail,
  fetchAdHocRequests,
  fetchReportChangeRequestDetail,
  fetchReportChangeRequests,
  fetchRequestFormConfig,
} from "../../lib/rrlmsApi";
import type {
  AdHocRequestDetailData,
  AdHocRequestRecord,
  ReportChangeRequestDetailData,
  ReportChangeRequestRecord,
  RequestFormConfig,
} from "../../lib/rrlmsModels";
import { useTrackedCachedResource } from "../../lib/useTrackedCachedResource";
import {
  buildAdHocActionPayload,
  buildAdHocRequestCreatePayload,
  buildReportChangeActionPayload,
  buildReportChangeRequestCreatePayload,
  buildRequestCorrespondencePayload,
  createAdHocActionFormState,
  createAdHocRequestFormState,
  createCorrespondenceFormState,
  createReportChangeActionFormState,
  createReportChangeRequestFormState,
  type AdHocActionFormState,
  type AdHocRequestFormState,
  type CorrespondenceFormState,
  type ReportChangeActionFormState,
  type ReportChangeRequestFormState,
  type RequestsTab,
} from "./requestModels";

export function useRequestsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const [activeTab, setActiveTabState] = useState<RequestsTab>("adhoc");
  const [notice, setNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedAdHocId, setSelectedAdHocId] = useState<string | null>(null);
  const [selectedReportChangeId, setSelectedReportChangeId] = useState<string | null>(null);
  const [adHocRequestForm, setAdHocRequestForm] = useState<AdHocRequestFormState>(
    createAdHocRequestFormState(),
  );
  const [adHocActionForm, setAdHocActionForm] = useState<AdHocActionFormState>(
    createAdHocActionFormState(),
  );
  const [reportChangeRequestForm, setReportChangeRequestForm] =
    useState<ReportChangeRequestFormState>(createReportChangeRequestFormState());
  const [reportChangeActionForm, setReportChangeActionForm] =
    useState<ReportChangeActionFormState>(createReportChangeActionFormState());
  const [correspondenceForm, setCorrespondenceForm] = useState<CorrespondenceFormState>(
    createCorrespondenceFormState(),
  );

  const formConfigResource = useTrackedCachedResource<RequestFormConfig>({
    cacheKey: "requests:form-config",
    scenario: "requests",
    label: "Loading request configuration...",
    load: fetchRequestFormConfig,
  });
  const adHocListResource = useTrackedCachedResource<AdHocRequestRecord[]>({
    cacheKey: "requests:adhoc:list",
    scenario: "requests",
    label: "Loading ad hoc requests...",
    load: fetchAdHocRequests,
  });
  const reportChangeListResource = useTrackedCachedResource<ReportChangeRequestRecord[]>({
    cacheKey: "requests:report-change:list",
    scenario: "requests",
    label: "Loading report change requests...",
    load: fetchReportChangeRequests,
  });

  const adHocRequests = adHocListResource.data ?? [];
  const reportChangeRequests = reportChangeListResource.data ?? [];

  useEffect(() => {
    if (requestedTab === "adhoc" || requestedTab === "report-change") {
      setActiveTabState(requestedTab);
    }
  }, [requestedTab]);

  useEffect(() => {
    if (!selectedAdHocId && adHocRequests.length > 0) {
      setSelectedAdHocId(adHocRequests[0]?.id ?? null);
    }
  }, [adHocRequests, selectedAdHocId]);

  useEffect(() => {
    if (!selectedReportChangeId && reportChangeRequests.length > 0) {
      setSelectedReportChangeId(reportChangeRequests[0]?.id ?? null);
    }
  }, [reportChangeRequests, selectedReportChangeId]);

  const adHocDetailResource = useTrackedCachedResource<AdHocRequestDetailData>({
    cacheKey: `requests:adhoc:${selectedAdHocId ?? "missing"}`,
    scenario: "requests",
    label: "Loading ad hoc request...",
    enabled: Boolean(selectedAdHocId),
    deps: [selectedAdHocId],
    load: async () => {
      if (!selectedAdHocId) {
        throw new Error("Ad hoc request selection is missing.");
      }
      return fetchAdHocRequestDetail(selectedAdHocId);
    },
  });
  const reportChangeDetailResource =
    useTrackedCachedResource<ReportChangeRequestDetailData>({
      cacheKey: `requests:report-change:${selectedReportChangeId ?? "missing"}`,
      scenario: "requests",
      label: "Loading report change request...",
      enabled: Boolean(selectedReportChangeId),
      deps: [selectedReportChangeId],
      load: async () => {
        if (!selectedReportChangeId) {
          throw new Error("Report change request selection is missing.");
        }
        return fetchReportChangeRequestDetail(selectedReportChangeId);
      },
    });

  const isLoading =
    formConfigResource.isLoading ||
    adHocListResource.isLoading ||
    reportChangeListResource.isLoading;
  const activeListCount =
    activeTab === "adhoc" ? adHocRequests.length : reportChangeRequests.length;

  const adHocStatusCounts = useMemo(() => {
    return countByStatus(adHocRequests.map((request) => request.status));
  }, [adHocRequests]);
  const reportChangeStatusCounts = useMemo(() => {
    return countByStatus(reportChangeRequests.map((request) => request.status));
  }, [reportChangeRequests]);

  function setActiveTab(nextTab: RequestsTab) {
    setActiveTabState(nextTab);
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.set("tab", nextTab);
    setSearchParams(nextSearchParams, { replace: true });
  }

  async function handleCreateAdHocRequest() {
    try {
      const relatedReport =
        formConfigResource.data?.reports.find(
          (report) => report.id === adHocRequestForm.related_report_id,
        ) ?? null;
      const detail = await createAdHocRequest(
        buildAdHocRequestCreatePayload(
          adHocRequestForm,
          relatedReport?.report_name ?? null,
        ),
      );
      setSelectedAdHocId(detail.request.id);
      adHocDetailResource.setData(detail);
      await adHocListResource.refresh({ preserveData: true });
      setAdHocRequestForm(createAdHocRequestFormState());
      setNotice("Ad hoc request created successfully.");
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create ad hoc request.",
      );
    }
  }

  async function handleApplyAdHocAction() {
    if (!selectedAdHocId) {
      return;
    }
    try {
      const detail = await applyAdHocRequestAction(
        selectedAdHocId,
        buildAdHocActionPayload(adHocActionForm),
      );
      adHocDetailResource.setData(detail);
      await adHocListResource.refresh({ preserveData: true });
      setAdHocActionForm(createAdHocActionFormState());
      setNotice("Ad hoc request updated successfully.");
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update ad hoc request.",
      );
    }
  }

  async function handleCreateReportChangeRequest() {
    try {
      const relatedReport =
        formConfigResource.data?.reports.find(
          (report) => report.id === reportChangeRequestForm.target_report_id,
        ) ?? null;
      const detail = await createReportChangeRequest(
        buildReportChangeRequestCreatePayload(
          reportChangeRequestForm,
          relatedReport?.report_name ?? null,
        ),
      );
      setSelectedReportChangeId(detail.request.id);
      reportChangeDetailResource.setData(detail);
      await reportChangeListResource.refresh({ preserveData: true });
      setReportChangeRequestForm(createReportChangeRequestFormState());
      setNotice("Report change request created successfully.");
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to create report change request.",
      );
    }
  }

  async function handleApplyReportChangeAction() {
    if (!selectedReportChangeId) {
      return;
    }
    try {
      const detail = await applyReportChangeRequestAction(
        selectedReportChangeId,
        buildReportChangeActionPayload(reportChangeActionForm),
      );
      reportChangeDetailResource.setData(detail);
      await reportChangeListResource.refresh({ preserveData: true });
      setReportChangeActionForm(createReportChangeActionFormState());
      setNotice("Report change request updated successfully.");
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to update report change request.",
      );
    }
  }

  async function handleAddCorrespondence() {
    try {
      const payload = buildRequestCorrespondencePayload(correspondenceForm);
      if (activeTab === "adhoc") {
        if (!selectedAdHocId) {
          return;
        }
        const detail = await addAdHocRequestCorrespondence(selectedAdHocId, payload);
        adHocDetailResource.setData(detail);
      } else {
        if (!selectedReportChangeId) {
          return;
        }
        const detail = await addReportChangeRequestCorrespondence(
          selectedReportChangeId,
          payload,
        );
        reportChangeDetailResource.setData(detail);
      }
      setCorrespondenceForm(createCorrespondenceFormState());
      setNotice("Correspondence recorded successfully.");
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to record correspondence.",
      );
    }
  }

  return {
    activeTab,
    setActiveTab,
    notice,
    errorMessage:
      errorMessage ||
      formConfigResource.errorMessage ||
      adHocListResource.errorMessage ||
      reportChangeListResource.errorMessage ||
      adHocDetailResource.errorMessage ||
      reportChangeDetailResource.errorMessage,
    formConfig: formConfigResource.data ?? null,
    isLoading,
    activeListCount,
    adHocRequests,
    reportChangeRequests,
    selectedAdHocId,
    setSelectedAdHocId,
    selectedReportChangeId,
    setSelectedReportChangeId,
    adHocDetail: adHocDetailResource.data ?? null,
    reportChangeDetail: reportChangeDetailResource.data ?? null,
    adHocStatusCounts,
    reportChangeStatusCounts,
    adHocRequestForm,
    setAdHocRequestForm,
    adHocActionForm,
    setAdHocActionForm,
    reportChangeRequestForm,
    setReportChangeRequestForm,
    reportChangeActionForm,
    setReportChangeActionForm,
    correspondenceForm,
    setCorrespondenceForm,
    handleCreateAdHocRequest,
    handleApplyAdHocAction,
    handleCreateReportChangeRequest,
    handleApplyReportChangeAction,
    handleAddCorrespondence,
  };
}

function countByStatus(statuses: string[]) {
  return statuses.reduce<Record<string, number>>((accumulator, status) => {
    accumulator[status] = (accumulator[status] ?? 0) + 1;
    return accumulator;
  }, {});
}
