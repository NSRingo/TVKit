import metadata from "./template/boxjs.panel.json" with { type: "json" };
import { type ArgumentItem, defineConfig } from "@nsnanocat/arguments-builder";
import { args, argsFull, output } from "./arguments-builder.full.config.ts";

export default defineConfig({
	output: { ...output, preferencePanes: [{ path: "./dist/iRingo.TVKit.PreferencePanes.json", scope: "@iRingo.TVKit.Settings", app: { ...metadata, id: "iRingo.TVKit" } }] },
	args: argsFull.map((arg): ArgumentItem => args.includes(arg) ? arg : { ...arg, exclude: ["surge", "loon", "boxjs", "dts"] }),
});
