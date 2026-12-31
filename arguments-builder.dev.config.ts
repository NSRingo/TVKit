import metadata from "./template/boxjs.panel.json" with { type: "json" };
import { type ArgumentItem, defineConfig } from "@nsnanocat/arguments-builder";
import { devBrands, locales, logLevel, lumenKey, publicArgs, storage } from "./arguments-builder.full.config.ts";

const devArgs: ArgumentItem[] = [...publicArgs, ...locales, devBrands, lumenKey, storage, logLevel];

export default defineConfig({
	output: {
		dts: { isExported: true, path: "./src/types.d.ts" },
		preferencePanes: [{ path: "./dist/iRingo.TVKit.PreferencePanes.json", scope: "@iRingo.TVKit.Settings", app: metadata }],
		surge: {
			path: "./dist/iRingo.TVKit.dev.sgmodule",
			template: "./template/surge.dev.handlebars",
			transformEgern: {
				path: "./dist/iRingo.TVKit.dev.yaml",
			},
		},
		loon: {
			path: "./dist/iRingo.TVKit.dev.lpx",
			template: "./template/loon.dev.handlebars",
		},
		customItems: [
			{
				path: "./dist/iRingo.TVKit.dev.snippet",
				template: "./template/quantumultx.dev.handlebars",
			},
			{
				path: "./dist/iRingo.TVKit.dev.stoverride",
				template: "./template/stash.dev.handlebars",
			},
			{
				path: "./dist/iRingo.TVKit.dev.srmodule",
				template: "./template/shadowrocket.dev.handlebars",
			},
		],
	},
	args: devArgs,
});
