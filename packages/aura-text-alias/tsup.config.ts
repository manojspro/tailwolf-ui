import { defineConfig } from "tsup";

export default defineConfig({
	entry: { index: "src/index.ts" },
	format: ["esm", "cjs"],
	dts: true,
	clean: true,
	bundle: false,
	sourcemap: true,
	minify: false,
	target: "es2022",
	outDir: "dist",
	banner: {
		js: '"use client";',
	},
});
