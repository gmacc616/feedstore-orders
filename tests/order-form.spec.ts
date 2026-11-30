import { expect, test } from "@playwright/test";

// These tests stop at server-side validation, so they never write to Supabase.

test("shows field errors instead of placing an empty order", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Place order" }).click();

  await expect(page.getByText("Enter your name")).toBeVisible();
  await expect(page.getByText("Enter a valid phone number")).toBeVisible();
  await expect(page.getByLabel("Your name")).toHaveAttribute("aria-invalid", "true");
});

test("delivery asks for an address, pickup does not", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("Delivery address")).toHaveCount(0);

  await page.getByText("delivery", { exact: true }).click();
  await page.getByLabel("Your name").fill("Dana Miller");
  await page.getByLabel("Phone").fill("555-201-3344");
  await page.getByRole("button", { name: "Place order" }).click();

  await expect(page.getByText("Enter a delivery address")).toBeVisible();
});

test("quantity stepper stays between 1 and 50", async ({ page }) => {
  await page.goto("/");
  const qty = page.getByRole("textbox", { name: "Quantity" });
  await page.getByRole("button", { name: "Decrease quantity" }).click();
  await expect(qty).toHaveValue("1");
  await qty.fill("80");
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await expect(qty).toHaveValue("50");
});

test("form fits a phone screen without sideways scrolling", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("staff dashboard redirects to sign in when logged out", async ({ page }) => {
  await page.goto("/staff");
  await expect(page).toHaveURL(/\/staff\/login$/);
});
