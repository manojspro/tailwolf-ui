const BASE_CSS = `
@keyframes twft-shimmer{0%{opacity:.45}50%{opacity:.85}100%{opacity:.45}}
.twft-shimmer{animation:twft-shimmer 1.4s ease-in-out infinite}
.twft-shadow-glow{box-shadow:0 12px 36px -8px var(--twft-glow),0 0 0 1px var(--twft-ring)}
[data-twft-selected="true"]{background-color:var(--twft-tint)!important}
.twft-accent{color:var(--twft-p)}
.twft-pill-active{border-color:var(--twft-p)!important;background-color:var(--twft-tint)!important;color:var(--twft-p)!important}
.twft-focus:focus-visible{outline:2px solid var(--twft-p);outline-offset:2px}
.twft-check{accent-color:var(--twft-p)}
@media (prefers-reduced-motion:reduce){.twft-shimmer{animation:none!important}[data-twft-root] *{transition-duration:.01ms!important}}
`.trim();

/**
 * Zero-config scoped CSS Container Query rules + shimmer/accent tokens.
 * Works identically in Tailwind CSS v3 & v4 with zero extra plugins or CSS imports.
 */
export function FlexTableStyles({
	breakpointPx,
}: {
	readonly breakpointPx: number;
}) {
	const bp = Math.max(240, Math.min(2000, Math.round(breakpointPx)));
	const maxPx = (bp - 0.02).toFixed(2);
	const css = `${BASE_CSS}
[data-twft-mode="auto"][data-twft-bp="${bp}"] [data-twft-view="cards"]{display:none}
[data-twft-mode="auto"][data-twft-bp="${bp}"] [data-twft-view="table"]{display:block}
@container (max-width:${maxPx}px){[data-twft-mode="auto"][data-twft-bp="${bp}"] [data-twft-view="table"]{display:none}[data-twft-mode="auto"][data-twft-bp="${bp}"] [data-twft-view="cards"]{display:block}}`;

	return (
		<style
			// biome-ignore lint/security/noDangerouslySetInnerHtml: Static, numeric-clamped CSS container query rules with zero user HTML input.
			dangerouslySetInnerHTML={{ __html: css }}
			id={`tailwolf-flex-table-styles-${bp}`}
		/>
	);
}
