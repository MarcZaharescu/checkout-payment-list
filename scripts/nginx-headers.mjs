// Prints the header rules of vercel.json as nginx config, so that the headers are written in one file only.
import { readFileSync } from "node:fs";

const { headers: rules } = JSON.parse(readFileSync("vercel.json", "utf8"));

const entries = rules.flatMap(({ source, headers }) =>
  headers.map(({ key, value }) => ({ source, key, value })),
);

function toNginx(key) {
  const variable = `$header_${key.toLowerCase().replaceAll("-", "_")}`;
  const paths = entries
    .filter((entry) => entry.key === key)
    .map(({ source, value }) => `  "~^${source}$" "${value}";`);
  // nginx sends a header without "always" only on success, so a browser never keeps a 404 for a year.
  const always = key === "Cache-Control" ? "" : " always";

  return [
    `map $uri ${variable} {`,
    ...paths,
    "}",
    `add_header ${key} ${variable}${always};`,
  ].join("\n");
}

const keys = [...new Set(entries.map(({ key }) => key))];
console.log(keys.map(toNginx).join("\n\n"));
