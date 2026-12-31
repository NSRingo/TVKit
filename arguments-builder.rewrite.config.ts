import { defineConfig } from "@nsnanocat/arguments-builder";
import { endpoint } from "./arguments-builder.full.config.ts";

export default defineConfig({
	args: [endpoint],
	output: {
		surge: {
			path: "./dist/iRingo.TVKit.Rewrite.sgmodule",
			template: "./template/surge.rewrite.handlebars",
			transformEgern: {
				path: "./dist/iRingo.TVKit.Rewrite.yaml",
			},
		},
		loon: {
			path: "./dist/iRingo.TVKit.Rewrite.lpx",
			template: "./template/loon.rewrite.handlebars",
		},
		customItems: [
			{
				path: "./dist/iRingo.TVKit.Rewrite.srmodule",
				template: "./template/shadowrocket.rewrite.handlebars",
			},
			{
				path: "./dist/iRingo.TVKit.Rewrite.stoverride",
				template: "./template/stash.rewrite.handlebars",
			},
		],
	},
});
