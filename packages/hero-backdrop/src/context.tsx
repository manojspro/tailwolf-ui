import { createContext, useContext } from "react";
import type {
	HeroBackdropIntensity,
	HeroBackdropPalette,
	HeroBackdropSpeed,
} from "./types.js";

export interface HeroBackdropContextValue {
	readonly palette: HeroBackdropPalette;
	readonly intensity: HeroBackdropIntensity;
	readonly speed: HeroBackdropSpeed;
	readonly insideStage: boolean;
}

export const HeroBackdropContext = createContext<HeroBackdropContextValue>({
	palette: "cyan",
	intensity: "medium",
	speed: "normal",
	insideStage: false,
});

export function useResolvedLayerConfig(overrides: {
	readonly palette?: HeroBackdropPalette | undefined;
	readonly intensity?: HeroBackdropIntensity | undefined;
	readonly speed?: HeroBackdropSpeed | undefined;
}): HeroBackdropContextValue {
	const ctx = useContext(HeroBackdropContext);
	return {
		palette: overrides.palette ?? ctx.palette,
		intensity: overrides.intensity ?? ctx.intensity,
		speed: overrides.speed ?? ctx.speed,
		insideStage: ctx.insideStage,
	};
}
