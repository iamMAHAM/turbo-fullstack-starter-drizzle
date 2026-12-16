/**
 * Builds a `%term%` pattern for `LIKE`/`ILIKE`, escaping `\`, `%` and `_` with
 * a backslash (PostgreSQL's default escape) so user input matches literally.
 */
export function containsPattern(term: string): string {
	return `%${term.replace(/[\\%_]/g, '\\$&')}%`;
}
