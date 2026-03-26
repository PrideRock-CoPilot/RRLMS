/**
 * Breadcrumbs: src > app > lib > rrlmsApi
 * Purpose: Preserve the stable RRLMS API import surface while delegating implementation to feature modules.
 * Public contract: Re-exports the frontend API helpers consumed throughout the application.
 */

export * from "./rrlms-api/accessApi";
export * from "./rrlms-api/adminApi";
export * from "./rrlms-api/analyticsApi";
export * from "./rrlms-api/catalogApi";
export * from "./rrlms-api/emailTemplatesApi";
export * from "./rrlms-api/requestsApi";
export * from "./rrlms-api/shared";
export * from "./rrlms-api/submissionsApi";
