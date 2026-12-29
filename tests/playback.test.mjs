import assert from "node:assert/strict";
import test from "node:test";
import { Console, Storage } from "@nsnanocat/util";
import { Response, ResponseDev } from "./host.mjs";

Console.logLevel = "OFF";

const playlist = "/WebObjects/MZPlayLocal.woa/hls/subscription/playlist.m3u8?cc=US&id=";
const original = `https://play-edge.itunes.apple.com${playlist}`;
const rewritten = `https://play-edge-cdn.itunes.apple.com${playlist}`;

for (const [variant, processResponse] of [
	["release", Response],
	["dev", ResponseDev],
]) {
	for (const endpoint of ["extras", "playables"]) {
		test(`${variant}: ${endpoint} trailer follows the playback URL setting`, async t => {
			t.mock.method(Storage, "getItem", () => ({}));
			const url = `https://uts-api.itunes.apple.com/uts/v3/${endpoint}/umc.cmc.34hgj3qzl88jackdtepixz9dk?pfm=iphone&sf=143441&v=101`;
			const key = "tvs.sbd.4000:A0079601001TRL4:f0133578";
			const trailer = { assets: { hlsUrl: `${original}1550331910`, fpsKeyServerUrl: "https://play-edge.itunes.apple.com/WebObjects/MZPlayLocal.woa/wa/fpsRequest" } };
			const playables = endpoint === "extras" ? { [key]: trailer } : [trailer];
			for (const enabled of [false, true]) {
				const response = await processResponse({ url, headers: {}, $argument: `isWorkaroundSSLPinning=${enabled}&LogLevel=OFF` }, { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: { playables } }) });
				const expected = { assets: { hlsUrl: `${enabled ? rewritten : original}1550331910`, fpsKeyServerUrl: trailer.assets.fpsKeyServerUrl } };
				assert.deepEqual(JSON.parse(response.body).data.playables, endpoint === "extras" ? { [key]: expected } : [expected]);
			}
		});
	}

	for (const [path, tallId, wideId] of [
		["movies/umc.cmc.3t6dvnnr87zwd4wmvpdx5came", "1550335112", "1550331425"],
		["shows/umc.cmc.1srk2goyh2q2zdxcx605w8vtx", "1555090388", "1555088263"],
	]) {
		test(`${variant}: ${path} tall and wide previews follow the playback URL setting`, async t => {
			t.mock.method(Storage, "getItem", () => ({}));
			const url = `https://uts-api.itunes.apple.com/uts/v3/${path}?pfm=atv&sf=143441&v=101`;
			const content = {
				previewVideoTall: { playables: [{ assets: { hlsUrl: original + tallId } }] },
				previewVideoWide: { playables: [{ assets: { hlsUrl: original + wideId } }] },
			};
			for (const enabled of [false, true]) {
				const response = await processResponse({ url, headers: {}, $argument: `isWorkaroundSSLPinning=${enabled}&LogLevel=OFF` }, { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: { content } }) });
				const actual = JSON.parse(response.body).data.content;
				assert.equal(actual.previewVideoTall.playables[0].assets.hlsUrl, (enabled ? rewritten : original) + tallId);
				assert.equal(actual.previewVideoWide.playables[0].assets.hlsUrl, (enabled ? rewritten : original) + wideId);
			}
		});
	}
}
