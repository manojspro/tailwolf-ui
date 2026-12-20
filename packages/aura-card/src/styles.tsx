const AURA_CSS = `
@property --tw-beam-angle{syntax:"<angle>";initial-value:0deg;inherits:false}
@keyframes tw-aura-beam{from{--tw-beam-angle:0deg}to{--tw-beam-angle:360deg}}
@keyframes tw-aura-pulse{0%,100%{opacity:.45;transform:scale(1)}50%{opacity:.9;transform:scale(1.03)}}
[data-tw-paused="true"] *{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){[data-tw-aura] *,[data-tw-aura]{animation:none!important;transition-duration:0.01ms!important;transform:none!important}}
`.trim();

/** Zero-config static CSS keyframes & reduced-motion/pause rules. */
export function AuraCardStyles() {
	return (
		<style
			// biome-ignore lint/security/noDangerouslySetInnerHtml: Static, constant CSS keyframes with zero user input.
			dangerouslySetInnerHTML={{ __html: AURA_CSS }}
			id="tailwolf-aura-card-styles"
		/>
	);
}
