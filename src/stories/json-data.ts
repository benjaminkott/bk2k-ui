/** The data of the JSON stories: answers of a tool in JSON-RPC, with the same result as a text and as data. */
const guide = (n: number) => `# Release ${n}.0

The release contains **${n + 2} fixes** and one new command.

## Before you update

- Make a backup of the database.
- Read the [list of changes](https://example.com/releases/${n}).
- Run the check:

\`\`\`bash
app check --release ${n}.0
\`\`\`

The update keeps the files in \`storage/\`.`;

const entry = (n: number) => ({
  id: n,
  title: `Release ${n}.0`,
  url: `https://example.com/releases/${n}`,
  date: new Date(Date.UTC(2026, 0, 1 + n)).toISOString(),
  score: Math.round(1000 - n * 3.5) / 1000,
  stable: n % 4 !== 0,
  tags: n % 3 ? ["docs"] : ["docs", "security"],
  summary: `The release contains ${n + 2} fixes. The update keeps the files, and it changes the structure of ${n % 5} tables in the database.`,
});

const rpc = (count: number, id: number) => {
  const result = { query: "release", total: count, results: Array.from({ length: count }, (_, i) => entry(i + 1)) };
  return JSON.stringify({
    jsonrpc: "2.0",
    id,
    result: {
      content: [{ type: "text", text: guide(4) }, { type: "text", text: JSON.stringify(result) }],
      structuredContent: result,
      isError: false,
    },
  });
};

/** A short answer: three results. */
export const answer = rpc(3, 7);
/** An answer of about 110,000 characters. */
export const largeAnswer = rpc(183, 8);
