import { memo, useEffect, useState } from 'react';
import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

let highlighterPromise = null;

const LANG_IMPORTS = {
    javascript: () => import('@shikijs/langs/javascript'),
    typescript: () => import('@shikijs/langs/typescript'),
    jsx: () => import('@shikijs/langs/jsx'),
    tsx: () => import('@shikijs/langs/tsx'),
    html: () => import('@shikijs/langs/html'),
    css: () => import('@shikijs/langs/css'),
    json: () => import('@shikijs/langs/json'),
    python: () => import('@shikijs/langs/python'),
    bash: () => import('@shikijs/langs/bash'),
    sql: () => import('@shikijs/langs/sql'),
    markdown: () => import('@shikijs/langs/markdown'),
};

export default memo(function SyntaxHighlighter({ code, language, wrap = true }) {
    const [html, setHtml] = useState(null);

    useEffect(() => {
        if (!code) return;

        let isMounted = true;
        const normalizedLang = (language || 'text').toLowerCase();
        const langMap = { js: 'javascript', ts: 'typescript', py: 'python', sh: 'bash', md: 'markdown' };
        const langToUse = langMap[normalizedLang] || normalizedLang;

        async function highlight() {
            try {
                if (!highlighterPromise) {
                    highlighterPromise = createHighlighterCore({
                        themes: [
                            import('@shikijs/themes/github-light'),
                            import('@shikijs/themes/github-dark'),
                        ],
                        langs: [LANG_IMPORTS.javascript(), LANG_IMPORTS.python(), LANG_IMPORTS.bash(), LANG_IMPORTS.json()],
                        engine: createJavaScriptRegexEngine(),
                    });
                }
                const highlighter = await highlighterPromise;

                if (LANG_IMPORTS[langToUse] && !highlighter.getLoadedLanguages().includes(langToUse)) {
                    await highlighter.loadLanguage(LANG_IMPORTS[langToUse]).catch(() => {});
                }

                const finalLang = highlighter.getLoadedLanguages().includes(langToUse) ? langToUse : 'text';
                const output = highlighter.codeToHtml(code, {
                    lang: finalLang,
                    themes: { light: 'github-light', dark: 'github-dark' },
                });

                if (isMounted) setHtml(output);
            } catch (err) {
                console.error('Shiki highlighting failed:', err);
                if (isMounted) setHtml(`<pre><code>${escapeHtml(code)}</code></pre>`);
            }
        }

        highlight();
        return () => { isMounted = false; };
    }, [code, language]);

    if (!html) {
        return (
            <pre className={`p-4 text-[13px] font-mono leading-relaxed ${wrap ? 'whitespace-pre-wrap break-words' : 'overflow-x-auto whitespace-pre'} text-zinc-800 dark:text-zinc-100 bg-zinc-50 dark:bg-[#0d1117]`}>
                <code>{code}</code>
            </pre>
        );
    }

    return (
        <div
            className={`shiki-container${wrap ? ' shiki-container-wrap' : ''} text-[13px] font-mono leading-relaxed ${wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}`}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
});

function escapeHtml(unsafe) {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}
