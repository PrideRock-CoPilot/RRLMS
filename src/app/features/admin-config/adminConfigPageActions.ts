/**
 * Breadcrumbs: src > app > features > admin-config > admin config page actions
 * Purpose: Keep shared admin-config mutation and SLA action handling outside the page hook.
 * Public contract: Exports the mutation runner factory and SLA scan runner used by useAdminConfigPage.
 */
import { runSlaScan } from "../../lib/rrlmsApi";

type ReloadOptions = { preserveContent?: boolean };
type MutationOptions = { reloadAfterSuccess?: boolean; preserveContent?: boolean };
type LoadConfig = (options?: ReloadOptions) => Promise<void>;
type SetText = (value: string) => void;

export type AdminConfigMutationRunner = <T>(
  action: () => Promise<T>,
  successMessage: string,
  failureMessage: string,
  onSuccess?: (result: T) => void,
  options?: MutationOptions,
) => Promise<T | undefined>;

// Section: admin-config page action helpers

export function createAdminConfigMutationRunner(args: {
  loadConfig: LoadConfig;
  setNotice: SetText;
  setErrorMessage: SetText;
}): AdminConfigMutationRunner {
  return async function runMutation<T>(
    action: () => Promise<T>,
    successMessage: string,
    failureMessage: string,
    onSuccess?: (result: T) => void,
    options?: MutationOptions,
  ): Promise<T | undefined> {
    try {
      const result = await action();
      args.setNotice(successMessage);
      args.setErrorMessage("");
      onSuccess?.(result);
      if (options?.reloadAfterSuccess !== false) {
        await args.loadConfig({ preserveContent: options?.preserveContent ?? true });
      }
      return result;
    } catch (error) {
      args.setErrorMessage(formatAdminConfigError(error, failureMessage));
    }
  };
}

export async function runAdminConfigSlaScan(args: {
  loadConfig: LoadConfig;
  setNotice: SetText;
  setErrorMessage: SetText;
}) {
  try {
    const result = await runSlaScan();
    args.setNotice(
      `SLA scan completed. ${result.overdue_submissions} overdue submissions, ${result.overdue_approvals} overdue approvals, ${result.overdue_tasks} overdue tasks, ${result.queued_events} notification events queued.`,
    );
    args.setErrorMessage("");
    await args.loadConfig({ preserveContent: true });
  } catch (error) {
    args.setErrorMessage(formatAdminConfigError(error, "Unable to run SLA scan."));
  }
}

function formatAdminConfigError(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}
