import { describe, expect, it } from 'vitest';
import { containsPattern } from './like-pattern.js';

describe('containsPattern', () => {
	it('wraps the term in wildcards', () => {
		expect(containsPattern('bob')).toBe('%bob%');
	});

	it('escapes LIKE wildcards and the escape character', () => {
		expect(containsPattern('50%')).toBe('%50\\%%');
		expect(containsPattern('a_b')).toBe('%a\\_b%');
		expect(containsPattern('c:\\x')).toBe('%c:\\\\x%');
	});
});
