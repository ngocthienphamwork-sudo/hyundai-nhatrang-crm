import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { day, stages, required } from "../core";
test.use({ channel: "chrome", locale: "vi-VN" });
const base = "http://127.0.0.1:3000";
const password = (uid: string) =>
  readFileSync((process.env.CRM_HOME || "..") + "/Tai-khoan.txt", "utf8")
    .split("\n")
    .find((x) => x.startsWith(uid + " "))!
    .split(" ")[1]
    .trim();
for (const width of [375, 1440])
  test("Bàn giao " + width, async ({ page, browser }) => {
    test.setTimeout(65000);
    page.setDefaultTimeout(7500);
    await page.setViewportSize({ width, height: 900 });
    const btn = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const snap = async (n: string) => {
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: (process.env.SHOTS || "../logs") + "/" + width + "-" + n + ".png",
      });
    };
    const login = async (uid: string) => {
      await page.goto(base);
      await page.locator("[name=to]").first().fill(uid);
      await page.locator("[name=text]").first().fill(password(uid));
      await btn("Đăng nhập").click();
      await page.locator(".hero").waitFor({ timeout: 20000 });
    };
    await login("admin");
    await snap("01");
    await btn("Thử kênh chat").click();
    const id = "sample" + Date.now();
    await page.getByLabel("Mã khách").fill(id);
    await page.getByLabel("Loại sự kiện").selectOption("Bình luận");
    await page.locator("textarea").fill("Cho mình xem Creta tại Nha Trang");
    await btn("Gửi sự kiện").click();
    await btn("Mở hội thoại").waitFor();
    await snap("02");
    const res = await page.request.post(base + "/api", {
      headers: { origin: base },
      data: { op: "state" },
    });
    const state = await res.json();
    const uid = state.customers.find((c: { id: string }) => c.id === id).owner;
    expect(uid).toMatch(/^tv/);
    const admin = page;
    const context = await browser.newContext({
      viewport: { width, height: 900 },
    });
    page = await context.newPage();
    page.setDefaultTimeout(7500);
    await login(uid);
    const other = state.customers.find(
      (c: { owner: string }) => c.owner !== uid,
    );
    expect(
      (
        await page.request.post(base + "/api", {
          headers: { origin: base },
          data: { op: "get", id: other.id },
        })
      ).status(),
    ).toBe(403);
    if (width === 375) await btn("Menu").click();
    await btn("Hội thoại").click();
    await page.getByPlaceholder("Tìm tên", { exact: false }).fill(id);
    await page.locator(".person").filter({ hasText: id }).first().click();
    await btn("Nhắn riêng").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await btn("Hủy").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page
      .locator(".thread textarea")
      .fill("Em chào anh chị, cho em xin số để hẹn xem xe nhé.");
    await btn("Gửi").click();
    await page.locator("article.out").first().waitFor();
    const eventType = admin.getByLabel("Loại sự kiện");
    if (!(await eventType.isVisible())) {
      await admin.goto(base);
      await admin.getByRole("button", { name: "Thử kênh chat", exact: true }).click();
    }
    await admin.getByLabel("Mã khách").fill(id);
    await eventType.selectOption("Tin nhắn");
    const digits = "0000" + String(Date.now()).slice(-6);
    await admin.locator("textarea").fill(digits);
    await admin.getByRole("button", { name: "Gửi sự kiện" }).click();
    await expect(
      page
        .locator(".thread")
        .getByText("+84" + digits.slice(1), { exact: false })
        .first(),
    ).toBeVisible({ timeout: 12000 });
    await snap("03");
    if (width === 375) await btn("Hồ sơ").click();
    const date = day(Date.now());
    await page.locator("[name=date]").fill(date + "T10:00");
    await btn("Đặt lịch").click();
    await btn("Đánh dấu đã đến").click();
    await expect(btn("Đánh dấu đã đến")).toHaveCount(0);
    for (let i = 1; i <= 6; i++) {
      await page.getByLabel("Chuyển bước").selectOption(String(i));
      for (const k of required[i]) {
        if (["Dòng xe", "Đã đến"].includes(k)) continue;
        await page
          .locator("form")
          .filter({ has: btn("Lưu bước") })
          .locator('[name="' + k + '"]')
          .fill(
            k.includes("Ngày")
              ? date
              : k === "Giờ"
                ? date + "T10:30"
                : ["Giá báo", "Tiền cọc"].includes(k)
                  ? "1"
                  : "Mẫu",
          );
      }
      await btn("Lưu bước").click();
      await expect(
        page.locator(".profile p").filter({ hasText: stages[i] + " ·" }),
      ).toBeVisible();
    }
    await page.locator(".profile").evaluate((x) => (x.scrollTop = 0));
    await page.evaluate(() => window.scrollTo(0, 0));
    await snap("04");
    await context.close();
  });

