import AxeBuilder from "@axe-core/playwright";
import { expect, test as base } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

interface Options {
  /** Console errors that a spec causes on purpose, such as the 404 of a search with no match. */
  allowedConsoleErrors: RegExp[];
}

/** Each test that passes must also end with no console error and no axe violation. */
export const test = base.extend<Options & { pageHealth: void }>({
  allowedConsoleErrors: [[], { option: true }],
  pageHealth: [
    async ({ page, allowedConsoleErrors }, run, testInfo) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(String(error)));

      await run();
      if (testInfo.status !== testInfo.expectedStatus) return;

      const { violations } = await new AxeBuilder({ page })
        .withTags(WCAG_TAGS)
        .analyze();
      await testInfo.attach("axe-violations.json", {
        body: JSON.stringify(violations, null, 2),
        contentType: "application/json",
      });
      expect
        .soft(
          violations.map(({ id, nodes }) => ({
            id,
            targets: nodes.map(({ target }) => target.join(" ")),
          })),
          "axe violations (WCAG 2.2 AA)",
        )
        .toEqual([]);
      expect
        .soft(
          errors.filter(
            (error) =>
              !allowedConsoleErrors.some((allowed) => allowed.test(error)),
          ),
          "browser console errors",
        )
        .toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
