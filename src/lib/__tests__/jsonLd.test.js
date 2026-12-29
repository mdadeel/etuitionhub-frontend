import { describe, it, expect } from 'vitest';
import { serializeJsonLd } from '../jsonLd';

describe('serializeJsonLd', () => {
    it('returns an empty string for missing data', () => {
        expect(serializeJsonLd(null)).toEqual({ __html: '' });
        expect(serializeJsonLd(undefined)).toEqual({ __html: '' });
    });

    it('escapes characters that could close the script element', () => {
        const data = { '@type': 'Person', description: '</script><script>alert(1)</script> & more' };
        const { __html } = serializeJsonLd(data);
        expect(__html).not.toMatch(/[<>&]/);
        expect(__html).toContain('\\u003c/script\\u003e');
        expect(__html).toContain('\\u0026');
    });

    it('escapes U+2028 and U+2029 line separators', () => {
        const { __html } = serializeJsonLd({ text: 'a\u2028b\u2029c' });
        expect(__html).toContain('\\u2028');
        expect(__html).toContain('\\u2029');
        expect(__html).not.toMatch(/[\u2028\u2029]/);
    });

    it('still parses back to the original value', () => {
        const data = { name: 'Tutor <Rahim> & Co', nested: { list: ['<b>', 'x > y'] } };
        expect(JSON.parse(serializeJsonLd(data).__html)).toEqual(data);
    });
});
