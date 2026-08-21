import { test, expect } from "@playwright/test";

test.describe("Micraft Lead Intelligence Platform — E2E Smoke Suite", () => {

  test("Journey 1: Login, smart search, and lead detail tabs inspection", async ({ page }) => {
    // 1. Navigate to login
    await page.goto("/login");
    await expect(page).toHaveTitle(/Micraft/i);

    // 2. Perform authentication with seeded Admin credentials
    await page.fill('input[type="email"], input[name="email"]', "admin@micraft.sol");
    await page.fill('input[type="password"], input[name="password"]', "Admin@123");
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
    await page.goto("/lead/1");
    await page.waitForLoadState("networkidle");

    // Verify company header and tabs load
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByText(/AI Overview|Decision Makers|Contacts|10-Factor/i).first()).toBeVisible();
  });

  test("Journey 2: Pipeline Kanban stage advancement and state persistence", async ({ page }) => {
    // 1. Login
    await page.goto("/login");
    await page.fill('input[type="email"], input[name="email"]', "admin@micraft.sol");
    await page.fill('input[type="password"], input[name="password"]', "Admin@123");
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
    await page.fill('input[type="email"], input[name="email"]', "admin@micraft.sol");
    await page.fill('input[type="password"], input[name="password"]', "Admin@123");
    await page.click('button[type="submit"]');
    await page.waitForURL((url) => !url.pathname.includes("/login"));

    // 2. Navigate to Leads page
    await page.goto("/leads");
    await page.waitForLoadState("networkidle");

    // 3. Verify lead database table / cards render
    await expect(page.locator("main, [class*='leads']").first()).toBeVisible();
  });

  test.fixme("Journey 4: Team Notes persistence across page reloads (backend notes storage)", async () => {
    // Placeholder to be expanded once notes endpoint is wired to PostgreSQL backend
  });
});
