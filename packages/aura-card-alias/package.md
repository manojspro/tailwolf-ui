{
"name": "aura-card",
"version": "0.1.0",
"description": "Convenient alias for @tailwolf-ui/aura-card — Lightweight (<5 KB) pure-CSS React + Tailwind Spotlight, 3D Tilt, Border Beam, Foil & Flip cards. 0 deps.",
"license": "MIT",
"author": "Manoj <https://github.com/manojspro>",
"homepage": "https://tailwolf.pages.dev/components/aura-card",
"repository": {
"type": "git",
"url": "git+https://github.com/manojspro/tailwolf-ui.git",
"directory": "packages/aura-card-alias"
},
"bugs": {
"url": "https://github.com/manojspro/tailwolf-ui/issues"
},
"keywords": [
"tailwolf",
"tailwind",
"react",
"nextjs",
"card",
"aura-card",
"spotlight-card",
"border-beam",
"3d-tilt",
"flip-card"
],
"publishConfig": {
"access": "public"
},
"type": "module",
"sideEffects": false,
"files": [
"dist",
"README.md",
"LICENSE"
],
"main": "./dist/index.cjs",
"module": "./dist/index.js",
"types": "./dist/index.d.ts",
"exports": {
".": {
"import": {
"types": "./dist/index.d.ts",
"default": "./dist/index.js"
},
"require": {
"types": "./dist/index.d.cts",
"default": "./dist/index.cjs"
}
}
},
"dependencies": {
"@tailwolf-ui/aura-card": "workspace:^"
},
"peerDependencies": {
"react": "^18.0.0 || ^19.0.0",
"react-dom": "^18.0.0 || ^19.0.0"
},
"engines": {
"node": ">=20.0.0"
},
"scripts": {
"build": "tsup",
"typecheck": "tsc --noEmit",
"check:pkg": "publint && pnpm pack && attw aura-card-_.tgz && rm -f aura-card-_.tgz"
}
}
