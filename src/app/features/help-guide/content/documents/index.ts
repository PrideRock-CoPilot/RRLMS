import type { HelpDocumentCategory, HelpDocumentManifest } from "../../helpGuideTypes";
import { firstDayQuickStart } from "./manuals/firstDayQuickStart";
import { glossaryAndFaq } from "./manuals/glossaryAndFaq";
import { adminConfigurationGuide } from "./manuals/adminConfigurationGuide";
import { approvalHistoryAndAuditGuide } from "./manuals/approvalHistoryAndAuditGuide";
import { reportCatalogAndDefinitionsGuide } from "./manuals/reportCatalogAndDefinitionsGuide";
import { requestsAndIntakeGuide } from "./manuals/requestsAndIntakeGuide";
import { submissionDetailGuide } from "./manuals/submissionDetailGuide";
import { userManual } from "./manuals/userManual";
import { adminOperationsManual } from "./support/adminOperationsManual";
import { roleOnboardingChecklists } from "./support/roleOnboardingChecklists";
import { supportSopPlaybooks } from "./support/supportSopPlaybooks";
import { integrationReference } from "./technical/integrationReference";
import { technicalArchitecture } from "./technical/technicalArchitecture";

export const HELP_DOCUMENTS: HelpDocumentManifest[] = [
  firstDayQuickStart,
  userManual,
  requestsAndIntakeGuide,
  reportCatalogAndDefinitionsGuide,
  submissionDetailGuide,
  approvalHistoryAndAuditGuide,
  adminConfigurationGuide,
  glossaryAndFaq,
  adminOperationsManual,
  roleOnboardingChecklists,
  supportSopPlaybooks,
  technicalArchitecture,
  integrationReference,
];

export function getHelpDocumentsByCategory(category: HelpDocumentCategory) {
  return HELP_DOCUMENTS.filter((document) => document.category === category);
}

export function getDefaultHelpDocument(category: HelpDocumentCategory) {
  return HELP_DOCUMENTS.find((document) => document.category === category) ?? null;
}
