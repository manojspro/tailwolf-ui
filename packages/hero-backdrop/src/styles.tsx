const KEYFRAMES_CSS = `
@keyframes tw-beam{0%{stroke-dashoffset:100;opacity:0}15%{opacity:1}85%{opacity:1}100%{stroke-dashoffset:-100;opacity:0}}
@keyframes tw-aurora{0%,100%{transform:translate3d(-6%,0,0) scale(1) rotate(-4deg)}50%{transform:translate3d(6%,-4%,0) scale(1.08) rotate(4deg)}}
@keyframes tw-meteor{0%{transform:translate3d(0,0,0) rotate(-35deg);opacity:0}10%{opacity:1}70%{opacity:1}100%{transform:translate3d(-260px,180px,0) rotate(-35deg);opacity:0}}
@keyframes tw-mesh{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(4%,-5%,0) scale(1.12)}}
@keyframes tw-orbit{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
[data-tw-paused="true"] *{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){[data-tw-hb] *{animation:none!important;transition:none!important}}
`.trim();

/**
 * Zero-config static CSS keyframes & reduced-motion/pause rules.
 * Automatically rendered inside `<HeroBackdrop />` and standalone layers.
 */
export function HeroBackdropStyles() {
	return (
		<style
			// biome-ignore lint/security/noDangerouslySetInnerHtml: Static, constant CSS keyframes with zero user input.
			dangerouslySetInnerHTML={{ __html: KEYFRAMES_CSS }}
			id="tailwolf-hero-backdrop-styles"
		/>
	);
}
