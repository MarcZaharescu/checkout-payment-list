// Verify the app in a real browser and save evidence. See ../SKILL.md.
// Needs @playwright/test and @axe-core/playwright. They are not in the starter: docs/adr/0007-e2e-tests.md decides.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { I18N } from "../../../../src/constants/i18n.ts";

const ROOT = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const PORT = Number(process.env.VERIFY_PORT ?? 3300);
const EXTERNAL = process.env.VERIFY_URL;
const BASE = EXTERNAL ?? `http://localhost:${PORT}`;
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 1280, height: 800 },
];
const only = process.argv.find((a) => a.startsWith("--journey="))?.slice("--journey=".length);

let chromium, AxeBuilder;
try {
  ({ chromium } = await import("@playwright/test"));
  ({ default: AxeBuilder } = await import("@axe-core/playwright"));
} catch {
  console.error(
    "FAIL Playwright is not installed. docs/adr/0007-e2e-tests.md decides the e2e tool.\n" +
      "Ask the owner to approve: npm i -D @playwright/test @axe-core/playwright && npx playwright install chromium",
  );
  process.exit(1);
}

const outDir = path.join(ROOT, ".verify", new Date().toISOString().replace(/[:.]/g, "-"));
mkdirSync(outDir, { recursive: true });

let server;
let serverLog = "";

// MSW starts only when NODE_ENV is "development" (src/main.tsx), so the script uses the Vite dev server.
function launch() {
  if (EXTERNAL) return;
  server = spawn(path.join(ROOT, "node_modules", ".bin", "vite"), ["--port", String(PORT), "--strictPort"], { cwd: ROOT, env: process.env });
  server.stdout.on("data", (d) => (serverLog += d));
  server.stderr.on("data", (d) => (serverLog += d));
}

async function doctor() {
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (server && server.exitCode !== null) throw new Error(`doctor: the server stopped\n${serverLog.slice(-2000)}`);
    try {
      const res = await fetch(BASE);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`doctor: ${BASE} not healthy after 60 s\n${serverLog.slice(-2000)}`);
}

// ---- helpers: query like a user, by role and accessible name ----
const searchBox = (page) => page.getByPlaceholder(I18N.SEARCH_PLACEHOLDER);
const currency = (page) => page.getByRole("combobox", { name: I18N.CURRENCY_FILTER_LABEL });
const dataRows = (page) => page.getByRole("row").filter({ has: page.getByRole("cell") });

async function openList(page) {
  await page.goto(BASE);
  await dataRows(page).first().waitFor();
}

async function search(page, text) {
  await searchBox(page).fill(text);
  await page.getByRole("button", { name: I18N.SEARCH_BUTTON }).click();
}

async function columnValues(page, header) {
  const headers = await page.getByRole("columnheader").allTextContents();
  const index = headers.findIndex((h) => h.includes(header));
  if (index === -1) throw new Error(`no column "${header}"`);
  return dataRows(page).evaluateAll((rows, i) => rows.map((r) => r.querySelectorAll("td")[i]?.textContent ?? ""), index);
}

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

/** One journey for each challenge step. Keep in sync with the table in ../SKILL.md. */
const JOURNEYS = {
  "step1-list": async (page) => {
    await openList(page);
    expect((await dataRows(page).count()) === 5, "expected 5 data rows");
    for (const h of ["PAYMENT_ID", "DATE", "AMOUNT", "CUSTOMER", "CURRENCY", "STATUS"]) {
      await page.getByRole("columnheader", { name: I18N[`TABLE_HEADER_${h}`] }).waitFor();
    }
  },
  "step2-search": async (page) => {
    await openList(page);
    await search(page, "pay_134_1");
    await page.getByRole("cell", { name: "pay_134_1", exact: true }).waitFor();
  },
  "step3-clear": async (page) => {
    await openList(page);
    await search(page, "pay_134_1");
    await page.getByRole("button", { name: I18N.CLEAR_FILTERS }).click();
    expect((await searchBox(page).inputValue()) === "", "search input not cleared");
    await page.getByRole("button", { name: I18N.CLEAR_FILTERS }).waitFor({ state: "detached" });
  },
  "step4-not-found": async (page) => {
    await openList(page);
    await search(page, "pay_404");
    await page.getByText(I18N.PAYMENT_NOT_FOUND).waitFor();
  },
  "step5-server-error": async (page) => {
    await openList(page);
    await search(page, "pay_500");
    await page.getByText(I18N.INTERNAL_SERVER_ERROR).waitFor();
  },
  "step6-currency": async (page) => {
    await openList(page);
    await currency(page).selectOption("USD");
    await page.waitForFunction(() => document.querySelectorAll("tbody tr").length > 0);
    await page.waitForTimeout(300);
    const values = await columnValues(page, I18N.TABLE_HEADER_CURRENCY);
    expect(values.length > 0 && values.every((v) => v === "USD"), `not all rows USD: ${values}`);
  },
  "step7-combined": async (page) => {
    await openList(page);
    const sent = page.waitForRequest((r) => /search=pay_134/.test(r.url()) && /currency=USD/.test(r.url()));
    sent.catch(() => {}); // An earlier step can fail first. Then nobody awaits this promise.
    await searchBox(page).fill("pay_134");
    await currency(page).selectOption("USD");
    await page.getByRole("button", { name: I18N.SEARCH_BUTTON }).click();
    await sent;
    await page.waitForTimeout(300);
    const ids = await columnValues(page, I18N.TABLE_HEADER_PAYMENT_ID);
    const currencies = await columnValues(page, I18N.TABLE_HEADER_CURRENCY);
    expect(ids.every((id) => id.includes("pay_134")), `ids: ${ids}`);
    expect(currencies.every((c) => c === "USD"), `currencies: ${currencies}`);
  },
  "step8-pagination": async (page) => {
    await openList(page);
    const previous = page.getByRole("button", { name: I18N.PREVIOUS_BUTTON });
    expect(await previous.isDisabled(), "Previous enabled on page 1");
    const first = await columnValues(page, I18N.TABLE_HEADER_PAYMENT_ID);
    await page.getByRole("button", { name: I18N.NEXT_BUTTON }).click();
    await page.getByText(`${I18N.PAGE_LABEL} 2`).waitFor();
    const second = await columnValues(page, I18N.TABLE_HEADER_PAYMENT_ID);
    expect(second[0] !== first[0], "page 2 shows the same payments");
    expect(!(await previous.isDisabled()), "Previous disabled on page 2");
    await previous.click();
    await page.getByText(`${I18N.PAGE_LABEL} 1`).waitFor();
  },
};

const PARALLEL = 4;
const TIMEOUT_MS = 10_000; // local app and mock API: a step that needs longer is broken

async function drive() {
  const browser = await chromium.launch();
  const summary = [];
  try {
    // Load once first, so the journeys do not wait for the first Vite compile.
    const warmUp = await browser.newPage();
    await warmUp.goto(BASE, { waitUntil: "networkidle" });
    await warmUp.close();

    const queue = Object.entries(JOURNEYS).filter(([name]) => !only || name === only);
    const run = async ([name, journey]) => {
      const entry = { journey: name, ok: true, violations: 0, consoleErrors: [], screenshots: [] };
      for (const viewport of VIEWPORTS) {
        const context = await browser.newContext({ viewport });
        const page = await context.newPage();
        page.setDefaultTimeout(TIMEOUT_MS);
        page.on("console", (m) => m.type() === "error" && entry.consoleErrors.push(m.text()));
        try {
          await journey(page);
          const shot = `${name}-${viewport.width}.png`;
          await page.screenshot({ path: path.join(outDir, shot), fullPage: true });
          entry.screenshots.push(shot);
          const axe = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
          writeFileSync(path.join(outDir, `axe-${name}-${viewport.width}.json`), JSON.stringify(axe.violations, null, 2));
          entry.violations += axe.violations.length;
          if (axe.violations.length) entry.ok = false;
        } catch (error) {
          entry.ok = false;
          entry.error = `${viewport.width}px: ${error.message}`;
          await page.screenshot({ path: path.join(outDir, `${name}-${viewport.width}-fail.png`) }).catch(() => {});
        } finally {
          await context.close();
        }
      }
      summary.push(entry);
      console.log(`${entry.ok ? "PASS" : "FAIL"} ${name}  axe=${entry.violations}${entry.error ? `  ${entry.error}` : ""}`);
    };
    const worker = async () => {
      for (let next = queue.shift(); next; next = queue.shift()) await run(next);
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    summary.sort((a, b) => a.journey.localeCompare(b.journey));
  } finally {
    await browser.close();
  }
  writeFileSync(path.join(outDir, "summary.json"), JSON.stringify(summary, null, 2));
  return summary;
}

let exitCode = 0;
try {
  launch();
  await doctor();
  const summary = await drive();
  exitCode = summary.length > 0 && summary.every((s) => s.ok) ? 0 : 1;
  console.log(`\nEvidence: ${path.relative(ROOT, outDir)}/`);
} catch (error) {
  console.error(`FAIL ${error.message}`);
  exitCode = 1;
} finally {
  if (server && server.exitCode === null) {
    const stopped = once(server, "exit");
    server.kill("SIGTERM");
    const force = setTimeout(() => server.kill("SIGKILL"), 5_000);
    await stopped;
    clearTimeout(force);
  }
}
process.exit(exitCode);
