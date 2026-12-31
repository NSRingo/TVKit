import metadata from "./template/boxjs.panel.json" with { type: "json" };
import { type ArgumentItem, defineConfig } from "@nsnanocat/arguments-builder";
import { args, argsFull } from "./arguments-builder.full.config.ts";

export default defineConfig({
	output: {
		surge: {
			path: "./dist/iRingo.TVKit.sgmodule",
			transformEgern: {
				path: "./dist/iRingo.TVKit.yaml",
			},
		},
		loon: {
			path: "./dist/iRingo.TVKit.lpx",
		},
		customItems: [
			{
				path: "./dist/iRingo.TVKit.snippet",
				template: "./template/quantumultx.handlebars",
			},
			{
				path: "./dist/iRingo.TVKit.stoverride",
				template: "./template/stash.handlebars",
			},
			{
				path: "./dist/iRingo.TVKit.srmodule",
				template: "./template/shadowrocket.handlebars",
			},
		],
		boxjs: {
			path: "./dist/boxjs.settings.json",
			scope: "@iRingo.TVKit.Settings",
		},
		preferencePanes: [{ path: "./dist/iRingo.TVKit.PreferencePanes.json", scope: "@iRingo.TVKit.Settings", app: metadata }],
	},
	args: argsFull.map((arg): ArgumentItem => args.includes(arg) ? arg : { ...arg, exclude: ["surge", "loon", "dts"] }),
});
