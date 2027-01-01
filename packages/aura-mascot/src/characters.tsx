import type {
	AuraMascotCharacter,
	AuraMascotMood,
	AuraMascotPaletteConfig,
} from "./types.js";

interface CharacterSvgProps {
	readonly character: AuraMascotCharacter;
	readonly mood: AuraMascotMood;
	readonly colors: AuraMascotPaletteConfig;
	readonly poked: boolean;
}

function CharacterSilhouette({
	character,
	colors,
}: {
	readonly character: AuraMascotCharacter;
	readonly colors: AuraMascotPaletteConfig;
}) {
	const { primary, secondary, accent } = colors;

	switch (character) {
		case "wolf":
			return (
				<>
					<polygon fill={secondary} points="26,50 32,16 54,34" />
					<polygon fill={accent} opacity="0.55" points="32,44 35,24 48,35" />
					<polygon fill={secondary} points="94,50 88,16 66,34" />
					<polygon fill={accent} opacity="0.55" points="88,44 85,24 72,35" />
					<rect fill={primary} height="68" rx="32" width="76" x="22" y="30" />
					<ellipse
						cx="60"
						cy="76"
						fill="#f8fafc"
						opacity="0.92"
						rx="24"
						ry="18"
					/>
					<polygon fill="#0f172a" points="55,66 65,66 60,72" />
				</>
			);
		case "tiger":
			return (
				<>
					<circle cx="32" cy="34" fill={secondary} r="13" />
					<circle cx="32" cy="34" fill={accent} opacity="0.6" r="7" />
					<circle cx="88" cy="34" fill={secondary} r="13" />
					<circle cx="88" cy="34" fill={accent} opacity="0.6" r="7" />
					<rect fill={primary} height="68" rx="32" width="78" x="21" y="30" />
					<path
						d="M52 31 L55 41 L58 31 M62 31 L65 41 L68 31 M22 58 L33 61 L22 65 M98 58 L87 61 L98 65"
						fill="#0f172a"
						opacity="0.72"
					/>
					<ellipse
						cx="60"
						cy="76"
						fill="#fffbeb"
						opacity="0.94"
						rx="23"
						ry="16"
					/>
					<polygon fill="#0f172a" points="55,66 65,66 60,72" />
				</>
			);
		case "owl":
			return (
				<>
					<polygon fill={secondary} points="26,44 22,22 46,34" />
					<polygon fill={secondary} points="94,44 98,22 74,34" />
					<rect fill={primary} height="70" rx="34" width="76" x="22" y="28" />
					<circle cx="46" cy="56" fill="#f8fafc" opacity="0.3" r="16" />
					<circle cx="74" cy="56" fill="#f8fafc" opacity="0.3" r="16" />
					<polygon fill="#f59e0b" points="55,64 65,64 60,73" />
				</>
			);
		case "bot":
			return (
				<>
					<line
						stroke={secondary}
						strokeLinecap="round"
						strokeWidth="4"
						x1="60"
						x2="60"
						y1="15"
						y2="30"
					/>
					<circle cx="60" cy="14" fill={accent} r="5.5" />
					<rect fill={secondary} height="18" rx="4" width="8" x="14" y="54" />
					<rect fill={secondary} height="18" rx="4" width="8" x="98" y="54" />
					<rect fill={primary} height="66" rx="22" width="78" x="21" y="30" />
					<rect
						fill="#0f172a"
						height="38"
						opacity="0.88"
						rx="14"
						width="64"
						x="28"
						y="41"
					/>
				</>
			);
		case "cat":
			return (
				<>
					<polygon fill={secondary} points="26,50 28,18 52,35" />
					<polygon fill="#fda4af" opacity="0.8" points="31,44 32,25 46,36" />
					<polygon fill={secondary} points="94,50 92,18 68,35" />
					<polygon fill="#fda4af" opacity="0.8" points="89,44 88,25 74,36" />
					<rect fill={primary} height="66" rx="31" width="76" x="22" y="32" />
					<path
						d="M16 66 L30 68 M16 74 L30 73 M104 66 L90 68 M104 74 L90 73"
						stroke="#0f172a"
						strokeLinecap="round"
						strokeOpacity="0.45"
						strokeWidth="2.4"
					/>
					<polygon fill="#fb7185" points="56,67 64,67 60,72" />
				</>
			);
		case "ghost":
			return (
				<path
					d="M24 62 C24 34 38 22 60 22 C82 22 96 34 96 62 L96 96 C90 90 84 98 78 92 C72 86 66 98 60 92 C54 86 48 98 42 92 C36 86 30 98 24 96 Z"
					fill={primary}
				/>
			);
		case "orb":
			return (
				<>
					<circle cx="60" cy="62" fill={accent} opacity="0.22" r="44" />
					<circle cx="60" cy="62" fill={primary} r="36" />
					<ellipse
						cx="48"
						cy="42"
						fill="#ffffff"
						opacity="0.28"
						rx="14"
						ry="7"
						transform="rotate(-24 48 42)"
					/>
				</>
			);
	}
}

function SharedEyes({
	character,
	mood,
	colors,
}: {
	readonly character: AuraMascotCharacter;
	readonly mood: AuraMascotMood;
	readonly colors: AuraMascotPaletteConfig;
}) {
	const isBot = character === "bot";
	const eyeBg = isBot ? colors.accent : "#ffffff";
	const pupilFill = "#0f172a";

	if (mood === "sleeping") {
		return (
			<g
				fill="none"
				stroke={isBot ? colors.accent : "#0f172a"}
				strokeLinecap="round"
				strokeWidth="3.2"
			>
				<path d="M38 58 Q46 64 54 58" />
				<path d="M66 58 Q74 64 82 58" />
			</g>
		);
	}

	if (mood === "celebrate") {
		return (
			<g
				fill="none"
				stroke={isBot ? colors.accent : "#0f172a"}
				strokeLinecap="round"
				strokeWidth="3.4"
			>
				<path d="M39 59 Q46 51 53 59" />
				<path d="M67 59 Q74 51 81 59" />
			</g>
		);
	}

	return (
		<g className="tw-am-eyes">
			<circle cx="46" cy="57" fill={eyeBg} r="9.5" />
			<circle cx="74" cy="57" fill={eyeBg} r="9.5" />
			<g className="tw-am-pupil">
				<circle cx="46" cy="57" fill={pupilFill} r="4.8" />
				<circle cx="74" cy="57" fill={pupilFill} r="4.8" />
				<circle cx="48" cy="55" fill="#ffffff" r="1.7" />
				<circle cx="76" cy="55" fill="#ffffff" r="1.7" />
			</g>
			{mood === "error" ? (
				<g stroke="#0f172a" strokeLinecap="round" strokeWidth="3">
					<line x1="38" x2="52" y1="44" y2="48" />
					<line x1="82" x2="68" y1="44" y2="48" />
				</g>
			) : null}
		</g>
	);
}

function SharedMouth({
	character,
	mood,
	colors,
}: {
	readonly character: AuraMascotCharacter;
	readonly mood: AuraMascotMood;
	readonly colors: AuraMascotPaletteConfig;
}) {
	const stroke = character === "bot" ? colors.accent : "#0f172a";

	if (mood === "talking") {
		return (
			<ellipse
				className="tw-am-talk"
				cx="60"
				cy="76"
				fill={stroke}
				rx="7"
				ry="5"
			/>
		);
	}

	if (mood === "happy" || mood === "celebrate") {
		return (
			<>
				<circle cx="35" cy="69" fill="#fb7185" opacity="0.45" r="4.5" />
				<circle cx="85" cy="69" fill="#fb7185" opacity="0.45" r="4.5" />
				<path
					d="M50 74 Q60 85 70 74"
					fill="none"
					stroke={stroke}
					strokeLinecap="round"
					strokeWidth="3.2"
				/>
			</>
		);
	}

	if (mood === "error") {
		return (
			<path
				d="M51 81 Q60 73 69 81"
				fill="none"
				stroke={stroke}
				strokeLinecap="round"
				strokeWidth="3.2"
			/>
		);
	}

	if (mood === "thinking" || mood === "sleeping") {
		return (
			<line
				stroke={stroke}
				strokeLinecap="round"
				strokeWidth="3"
				x1="54"
				x2="66"
				y1="77"
				y2="77"
			/>
		);
	}

	return (
		<path
			d="M53 75 Q60 81 67 75"
			fill="none"
			stroke={stroke}
			strokeLinecap="round"
			strokeWidth="3"
		/>
	);
}

function SharedPaws({
	mood,
	colors,
}: {
	readonly mood: AuraMascotMood;
	readonly colors: AuraMascotPaletteConfig;
}) {
	const leftY = mood === "shy" || mood === "peek" ? 0 : 42;
	const rightY = mood === "shy" ? 0 : mood === "peek" ? 13 : 42;
	const hidden = mood !== "shy" && mood !== "peek";

	return (
		<g opacity={hidden ? 0 : 1}>
			<g className="tw-am-paw" style={{ transform: `translateY(${leftY}px)` }}>
				<rect
					fill={colors.secondary}
					height="22"
					rx="10"
					stroke="#0f172a"
					strokeOpacity="0.18"
					strokeWidth="1.5"
					width="24"
					x="34"
					y="47"
				/>
			</g>
			<g className="tw-am-paw" style={{ transform: `translateY(${rightY}px)` }}>
				<rect
					fill={colors.secondary}
					height="22"
					rx="10"
					stroke="#0f172a"
					strokeOpacity="0.18"
					strokeWidth="1.5"
					width="24"
					x="62"
					y="47"
				/>
			</g>
		</g>
	);
}

function MoodOverlays({
	mood,
	poked,
	colors,
}: {
	readonly mood: AuraMascotMood;
	readonly poked: boolean;
	readonly colors: AuraMascotPaletteConfig;
}) {
	if (mood === "celebrate" || poked) {
		return (
			<g fill={colors.accent}>
				<circle className="tw-am-sparkle" cx="20" cy="22" r="3.5" />
				<circle
					className="tw-am-sparkle"
					cx="100"
					cy="20"
					r="4"
					style={{ animationDelay: "0.25s" }}
				/>
				<circle
					className="tw-am-sparkle"
					cx="60"
					cy="10"
					r="3"
					style={{ animationDelay: "0.5s" }}
				/>
			</g>
		);
	}

	if (mood === "thinking") {
		return (
			<g fill={colors.accent}>
				<circle className="tw-am-sparkle" cx="92" cy="26" r="2.8" />
				<circle
					className="tw-am-sparkle"
					cx="100"
					cy="19"
					r="3.5"
					style={{ animationDelay: "0.2s" }}
				/>
				<circle
					className="tw-am-sparkle"
					cx="109"
					cy="13"
					r="4.2"
					style={{ animationDelay: "0.4s" }}
				/>
			</g>
		);
	}

	if (mood === "sleeping") {
		return (
			<g
				fill={colors.accent}
				fontFamily="system-ui, sans-serif"
				fontSize="12"
				fontWeight="700"
			>
				<text className="tw-am-zzz" x="88" y="30">
					Z
				</text>
				<text
					className="tw-am-zzz"
					fontSize="9"
					style={{ animationDelay: "0.8s" }}
					x="98"
					y="22"
				>
					z
				</text>
			</g>
		);
	}

	return null;
}

/** Shared modular `viewBox="0 0 120 120"` pure-SVG mascot renderer. */
export function MascotSvg({
	character,
	mood,
	colors,
	poked,
}: CharacterSvgProps) {
	return (
		<svg
			aria-hidden="true"
			className="h-full w-full overflow-visible select-none"
			viewBox="0 0 120 120"
		>
			<ellipse
				cx="60"
				cy="108"
				fill="#0f172a"
				opacity="0.16"
				rx="28"
				ry="5.5"
			/>
			<g
				className="tw-am-rig"
				data-mood={mood}
				data-poked={poked ? "true" : "false"}
			>
				<CharacterSilhouette character={character} colors={colors} />
				<SharedEyes character={character} colors={colors} mood={mood} />
				<SharedMouth character={character} colors={colors} mood={mood} />
				<SharedPaws colors={colors} mood={mood} />
			</g>
			<MoodOverlays colors={colors} mood={mood} poked={poked} />
		</svg>
	);
}
