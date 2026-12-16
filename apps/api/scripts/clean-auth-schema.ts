// The Better Auth CLI writes legacy `relations(...)` blocks, which Drizzle 1.0
// no longer exports (relations live in src/db/relations.ts), and bundler-only
// `@__PURE__` annotations. Remove both.
const path = 'src/db/schema/auth.ts';
const source = await Bun.file(path).text();

const cleaned = source
	.replace(/^import \{ relations \} from ["']drizzle-orm["'];\n/m, '')
	.replace(/\nexport const \w+Relations = relations\([\s\S]*$/, '\n')
	.replaceAll('/* @__PURE__ */ ', '');

await Bun.write(path, cleaned);
