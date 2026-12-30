import assert from "node:assert/strict";
import test from "node:test";
import { Console, Storage } from "@nsnanocat/util";
import { Response, ResponseDev } from "./host.mjs";

const id = "tvs.sbd.yangshipin";
const home = { data: { canvas: { shelves: [{ displayType: "doorLockupWithSections", sections: [{ id: "uts.shlfsect.moretv", items: [{ id: "tvs.sbd.1000383" }] }] }] } } };
Console.logLevel = "OFF";

/**
 * 回放 Apple TV 的入口响应。
 * Replay a navigation response for Apple TV.
 * @param {Function} response - 响应处理器 / Response handler.
 * @param {string} path - UTS 路径 / UTS path.
 * @param {object} data - 原站正文 / Original body.
 * @param {string} brands - 选择的品牌 / Selected brands.
 * @param {string} method - 请求方法 / HTTP method.
 * @returns {Promise<object>} 处理后的 UTS 正文 / Processed UTS body.
 */
async function replay(response, path, data, brands, method = "GET") {
	const input = { method, url: `https://uts-api.itunes.apple.com/uts/v3/${path}?pfm=atv&sf=143441&v=101`, headers: {}, $argument: `Brands=${brands}&LogLevel=OFF` };
	const result = await response(input, { headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
	return JSON.parse(result.body);
}

for (const [variant, response] of [
	["dev", ResponseDev],
	["release", Response],
]) {
	test(`${variant}: 持久化品牌选择只读取 TVKit，优先于模块参数`, async t => {
		t.mock.method(Storage, "getItem", () => ({ TV: { Settings: { Brands: ["Netflix"] } }, TVKit: { Settings: { Brands: ["Yangshipin"] } } }));
		const result = await replay(response, "canvases/Roots/tahoma_watchnow", home, "F1");
		assert.equal(result.data.canvas.shelves[0].sections[0].items[0].id, id);
		assert.deepEqual(Object.keys(result.data.channels), [id]);
	});

	test(`${variant}: 内置央视频只由 TV 的 Brands 控制，不读取直播订阅`, async t => {
		const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("不应请求订阅"));
		t.mock.method(Storage, "getItem", () => ({ TVKit: { Settings: { LiveSources: "https://example.org/feed.json" } } }));
		const path = "canvases/Roots/tahoma_watchnow";
		assert.deepEqual(await replay(response, path, home, "[]"), home);
		const enabled = await replay(response, path, home, "Yangshipin");
		const [card, original] = enabled.data.canvas.shelves[0].sections[0].items;
		assert.equal(card.type, "Brand");
		assert.equal(card.id, id);
		assert.equal(card.title, "央视频");
		assert.equal(new URL(card.url).pathname, "/us/channel/yangshipin/tvs.sbd.yangshipin");
		assert.ok(card.images.shelfItemImage.url.startsWith("https://"));
		assert.equal(original.id, "tvs.sbd.1000383");
		assert.deepEqual(enabled.data.channels[id], card);
		assert.deepEqual(await replay(response, path, enabled, "Yangshipin"), enabled);
		const channels = await replay(response, "channels", { data: {} }, "Yangshipin,Lumen,Netflix");
		assert.deepEqual(channels.data.channels[id], card);
		assert.ok(channels.data.channels["tvs.sbd.lumen"]);
		assert.ok(channels.data.channels["tvs.sbd.9000"]);
		for (const method of ["GET", "POST"]) {
			const configuration = await replay(response, "configurations", { data: { applicationProps: { tabs: [{ type: "Library" }] } } }, "Yangshipin", method);
			const [group] = configuration.data.applicationProps.tabs;
			assert.equal(group.type, "ChannelsAndApps");
			assert.equal(group.subTabs.length, 1);
			const [tab] = group.subTabs;
			assert.equal(tab.type, "Brand");
			assert.equal(tab.brandType, "Channel");
			assert.deepEqual(tab.target, card);
			assert.ok(tab.images.defaultImage);
			assert.deepEqual(await replay(response, "configurations", configuration, "Yangshipin", method), configuration);
		}
		const hidden = { data: { brandSidebarSetting: { [id]: { isPinned: true, isHidden: true } } } };
		assert.deepEqual(await replay(response, "user/settings", hidden, "Yangshipin"), hidden);
		const landing = { data: { canvas: { shelves: [] } } };
		assert.deepEqual(await replay(response, "search/landing", landing, "Yangshipin"), landing);
		assert.equal(fetch.mock.calls.length, 0);
	});
}
