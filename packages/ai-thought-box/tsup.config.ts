import { defineConfig } from "tsup";

export default defineConfig({
	entry: { index: "src/index.ts" },
	format: ["esm", "cjs"],
	dts: true,
	clean: true,
	treeshake: false,
	sourcemap: true,
	minify: false,
	target: "es2022",
	outDir: "dist",
	external: ["react", "react-dom"],
	banner: {
		js: '"use client";',
	},
});
