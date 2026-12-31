import metadata from "./template/boxjs.panel.dev.json" with { type: "json" };
import { type ArgumentItem, defineConfig } from "@nsnanocat/arguments-builder";
import { devBrands, locales, logLevel, lumenKey, publicArgs, storage } from "./arguments-builder.full.config.ts";

const devArgs: ArgumentItem[] = [...publicArgs, ...locales, devBrands, lumenKey, storage, logLevel];

export default defineConfig({
	output: {
		preferencePanes: [{ path: "./dist/iRingo.TVKit.dev.PreferencePanes.json", scope: "@iRingo.TVKit.Settings", app: { ...metadata, id: "iRingo.TVKit" } }],
		surge: {
			path: "./dist/iRingo.TVKit.dev.sgmodule",
			template: "./template/surge.dev.handlebars",
			transformEgern: {
				path: "./dist/iRingo.TVKit.dev.yaml",
			},
		},
		loon: {
			path: "./dist/iRingo.TVKit.dev.plugin",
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
		boxjs: {
			path: "./dist/iRingo.TVKit.dev.boxjs.json",
			scope: "@iRingo.TVKit.Settings",
		},
	},
	args: devArgs,
});
