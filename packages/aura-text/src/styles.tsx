const AURA_TEXT_CSS = `
@keyframes tw-at-blur-in{from{opacity:0;filter:blur(8px);transform:translateY(8px)}to{opacity:1;filter:blur(0);transform:translateY(0)}}
@keyframes tw-at-shimmer{0%{background-position:200% 50%}100%{background-position:-200% 50%}}
@keyframes tw-at-caret{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes tw-at-alarm{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.78;transform:scale(1.03)}}
[data-tw-paused="true"],[data-tw-paused="true"] *{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){[data-tw-at],[data-tw-at] *{animation:none!important;transition-duration:0.01ms!important;filter:none!important}}
`.trim();

/** Zero-config static CSS keyframes & reduced-motion/pause rules. */
export function AuraTextStyles() {
	return (
		<style
			// biome-ignore lint/security/noDangerouslySetInnerHtml: Static, constant CSS keyframes with zero user input.
			dangerouslySetInnerHTML={{ __html: AURA_TEXT_CSS }}
			id="tailwolf-aura-text-styles"
		/>
	);
}
