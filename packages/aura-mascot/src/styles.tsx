const AURA_MASCOT_CSS = `
@keyframes tw-am-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3.5px)}}
@keyframes tw-am-blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}
@keyframes tw-am-hop{0%,100%{transform:translateY(0) scale(1)}35%{transform:translateY(-10px) scale(1.04,.96)}65%{transform:translateY(-2px) scale(.98,1.02)}}
@keyframes tw-am-shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-4.5px)}40%,80%{transform:translateX(4.5px)}}
@keyframes tw-am-talk{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1.15)}}
@keyframes tw-am-sparkle{0%,100%{opacity:.25;transform:translateY(2px) scale(.75)}50%{opacity:1;transform:translateY(-4px) scale(1.15)}}
@keyframes tw-am-zzz{0%{opacity:0;transform:translate(0,4px) scale(.7)}45%{opacity:1}100%{opacity:0;transform:translate(6px,-10px) scale(1.1)}}
.tw-am-rig{transform-origin:60px 64px;animation:tw-am-bob 3.2s ease-in-out infinite}
.tw-am-rig[data-mood="happy"]{animation:tw-am-hop 1.4s ease-in-out infinite}
.tw-am-rig[data-mood="celebrate"],.tw-am-rig[data-poked="true"]{animation:tw-am-hop .75s ease-in-out infinite}
.tw-am-rig[data-mood="thinking"]{transform:rotate(-4deg);animation:tw-am-bob 2.6s ease-in-out infinite}
.tw-am-rig[data-mood="talking"]{animation:tw-am-bob .9s ease-in-out infinite}
.tw-am-rig[data-mood="error"]{animation:tw-am-shake .48s ease-in-out 2}
.tw-am-rig[data-mood="sleeping"]{animation:tw-am-bob 4.4s ease-in-out infinite}
.tw-am-eyes{transform-origin:60px 58px;animation:tw-am-blink 4.5s ease-in-out infinite}
.tw-am-pupil{transform:translate(var(--tw-eye-x,0px),var(--tw-eye-y,0px));transition:transform 70ms linear}
.tw-am-talk{transform-origin:60px 76px;animation:tw-am-talk .34s ease-in-out infinite}
.tw-am-paw{transition:transform .28s cubic-bezier(.22,1,.36,1)}
.tw-am-sparkle{transform-box:fill-box;transform-origin:center;animation:tw-am-sparkle 1.1s ease-in-out infinite}
.tw-am-zzz{animation:tw-am-zzz 2.4s ease-in-out infinite}
[data-tw-paused="true"],[data-tw-paused="true"] *{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){[data-tw-am],[data-tw-am] *{animation:none!important;transition-duration:.01ms!important}}
`.trim();

/** Zero-config static CSS keyframes & reduced-motion/pause rules. */
export function AuraMascotStyles() {
	return (
		<style
			// biome-ignore lint/security/noDangerouslySetInnerHtml: Static, constant CSS keyframes with zero user input.
			dangerouslySetInnerHTML={{ __html: AURA_MASCOT_CSS }}
			id="tailwolf-aura-mascot-styles"
		/>
	);
}
