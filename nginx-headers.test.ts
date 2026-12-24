import { execFileSync } from "node:child_process";
import { expect, test } from "vitest";
import vercel from "./vercel.json";

const nginxConf = execFileSync("node", ["scripts/nginx-headers.mjs"], {
  encoding: "utf8",
});

const headers = vercel.headers.flatMap(({ source, headers }) =>
  headers.map(({ key, value }) => ({ source, key, value })),
);

test.each(headers)(
  "nginx sends the $key that vercel.json has for $source",
  ({ key, value }) => {
    expect(nginxConf).toContain(`add_header ${key} `);
    expect(nginxConf).toContain(`"${value}"`);
  },
);
