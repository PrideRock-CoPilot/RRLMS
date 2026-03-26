import { describe, expect, it } from "vitest";

import { buildDefaultLayoutTemplate } from "../../src/app/features/report-catalog/reportCatalogFormUtils";

describe("buildDefaultLayoutTemplate", () => {
  it("creates a unique layout template id for each new report", () => {
    const firstTemplate = buildDefaultLayoutTemplate("Admin User");
    const secondTemplate = buildDefaultLayoutTemplate("Admin User");

    expect(firstTemplate.id).toMatch(/^TMPL-/);
    expect(secondTemplate.id).toMatch(/^TMPL-/);
    expect(firstTemplate.id).not.toBe("TMPL-DEFAULT");
    expect(secondTemplate.id).not.toBe("TMPL-DEFAULT");
    expect(firstTemplate.id).not.toBe(secondTemplate.id);
  });
});
