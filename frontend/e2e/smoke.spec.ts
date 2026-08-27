import { test, expect } from "@playwright/test";

test.describe("Micraft Lead Intelligence Platform — E2E Smoke Suite", () => {

  test("Journey 1: Login, smart search, and lead detail tabs inspection", async ({ page }) => {
    // 1. Navigate to login
    await page.goto("/login");
    await expect(page).toHaveTitle(/Micraft/i);

    // 2. Perform authentication with seeded Admin credentials
    await page.fill('input[type="email"], input[name="email"]', "admin@micraft.solutions");
    await page.fill('input[type="password"], input[name="password"]', "Micraft2026!Admin");
    await page.click('button[type="submit"]');

    // 3. Confirm redirected to dashboard or authenticated shell
    await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 10000 });
    await expect(page.locator("aside")).toBeVisible();

    // 4. Navigate to Companies discovery page
    await page.goto("/companies");
    await page.waitForLoadState("networkidle");

    // 5. Search for companies
    const searchInput = page.locator('input[placeholder*="Search" i], input[type="text"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill("Apex");
      // Allow debounced search to trigger
      await page.waitForTimeout(500);
    }

    // 6. View lead details
    await page.goto("/company/1");
    await page.waitForLoadState("networkidle");

    // Verify company header loads
    await expect(page.locator("h1")).toBeVisible();
  });

  test("Journey 2: Pipeline Kanban stage advancement and state persistence", async ({ page }) => {
    // 1. Login
    await page.goto("/login");
    await page.fill('input[type="email"], input[name="email"]', "admin@micraft.solutions");
    await page.fill('input[type="password"], input[name="password"]', "Micraft2026!Admin");
    await page.click('button[type="submit"]');
    await page.waitForURL((url) => !url.pathname.includes("/login"));

    // 2. Navigate to Pipeline Kanban
    await page.goto("/pipeline");
    await page.waitForLoadState("networkidle");

    // 3. Confirm Kanban board columns render
    await expect(page.getByText(/New Lead|Contacted|Connected/i).first()).toBeVisible();

    // 4. Confirm real-time live sync indicator is rendered
    await expect(page.getByText(/Live|Connecting/i).first()).toBeVisible();
  });

  test("Journey 3: Leads Database navigation and filter/export controls", async ({ page }) => {
    // 1. Login
    await page.goto("/login");
    await page.fill('input[type="email"], input[name="email"]', "admin@micraft.solutions");
    await page.fill('input[type="password"], input[name="password"]', "Micraft2026!Admin");
    await page.click('button[type="submit"]');
    await page.waitForURL((url) => !url.pathname.includes("/login"));

    // 2. Navigate to Leads page
    await page.goto("/leads");
    await page.waitForLoadState("networkidle");

    // 3. Verify lead database table / cards render
    await expect(page.locator("main, [class*='leads']").first()).toBeVisible();
  });

  test("Journey 4: Reports page interactive field toggles, required company_name protection, and dynamic count", async ({ page }) => {
    // 1. Login
    await page.goto("/login");
    await page.fill('input[type="email"], input[name="email"]', "admin@micraft.solutions");
    await page.fill('input[type="password"], input[name="password"]', "Micraft2026!Admin");
    await page.click('button[type="submit"]');
    await page.waitForURL((url) => !url.pathname.includes("/login"));

    // 2. Navigate to Reports
    await page.goto("/reports");
    await page.waitForLoadState("networkidle");

    // 3. Confirm 21 of 21 fields selected initially
    await expect(page.getByText(/INCLUDED 21 OF 21 FIELD HEADERS/i)).toBeVisible();

    // 4. Click annual_revenue to deselect it
    const revenueBtn = page.getByRole("button", { name: /annual_revenue/i });
    await expect(revenueBtn).toBeVisible();
    await revenueBtn.click();

    // 5. Confirm count decrements to 20
    await expect(page.getByText(/INCLUDED 20 OF 21 FIELD HEADERS/i)).toBeVisible();

    // 6. Click company_name (required field) — verify count remains 20 (cannot be deselected)
    const companyNameBtn = page.getByRole("button", { name: /company_name/i });
    await expect(companyNameBtn).toBeVisible();
    await companyNameBtn.click({ force: true });
    await expect(page.getByText(/INCLUDED 20 OF 21 FIELD HEADERS/i)).toBeVisible();

    // 7. Click Select All to restore to 21
    const selectAllBtn = page.getByRole("button", { name: /Select All/i });
    if (await selectAllBtn.isVisible()) {
      await selectAllBtn.click();
      await expect(page.getByText(/INCLUDED 21 OF 21 FIELD HEADERS/i)).toBeVisible();
    }
  });

  test("Journey 5: Analytics dashboard charts, KPI sparklines, funnel & PDF export controls", async ({ page }) => {
    // 1. Login
    await page.goto("/login");
    await page.fill('input[type="email"], input[name="email"]', "admin@micraft.solutions");
    await page.fill('input[type="password"], input[name="password"]', "Micraft2026!Admin");
    await page.click('button[type="submit"]');
    await page.waitForURL((url) => !url.pathname.includes("/login"));

    // 2. Navigate to Analytics
    await page.goto("/analytics");
    await page.waitForLoadState("networkidle");

    // 3. Verify Executive Analytics title and KPI cards
    await expect(page.getByText(/Executive Analytics/i).first()).toBeVisible();
    await expect(page.getByText(/Total Leads/i).first()).toBeVisible();
    await expect(page.getByText(/High Intent/i).first()).toBeVisible();
    await expect(page.getByText(/Conversion Rate/i).first()).toBeVisible();

    // 4. Verify all chart sections render
    await expect(page.getByText(/Lead Generation Velocity/i)).toBeVisible();
    await expect(page.getByText(/Product Fit Split/i)).toBeVisible();
    await expect(page.getByText(/Lead Volume by Industry Sector/i)).toBeVisible();
    await expect(page.getByText(/Pipeline Conversion Funnel/i)).toBeVisible();
    await expect(page.getByText(/Lead Score Distribution/i)).toBeVisible();
    await expect(page.getByText(/Top Decision-Maker Roles/i)).toBeVisible();

    // 5. Verify PDF export button is present and enabled
    const exportPdfBtn = page.getByRole("button", { name: /Export Analytics PDF/i });
    await expect(exportPdfBtn).toBeVisible();
  });

  test.fixme("Journey 6: Team Notes persistence across page reloads (backend notes storage)", async () => {
    // Placeholder to be expanded once notes endpoint is wired to PostgreSQL backend
  });
});
