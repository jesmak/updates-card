import { afterEach, describe, expect, it } from "vitest";

import type { HomeAssistant } from "../src/hass";
import { browserLanguage, translate } from "../src/localize/localize";
import "../src/updates-card";
import type { UpdatesCard } from "../src/updates-card";
import type { UpdatesCardConfig } from "../src/types";
import { fakeHass } from "./fixtures";
import type { Fake } from "./fixtures";

// Made-up devices at a made-up house and garden shed.
const HOUSE = ["Kitchen plug", "Hall light", "Desk lamp", "Heat pump plug"];
const SHED = ["Shed sensor", "Shed heater plug", "Gate controller"];

function devices(names: string[], area: string, state: Partial<Fake> = {}): Fake[] {
    return names.map((name, i) => ({ id: `update.${area}_${i}`, device: `${area}_${i}`, friendly_name: name, ...state }));
}

/** The house and the shed, each device in the state given, and a few house devices, by their place in HOUSE, in their own. */
function home(state: Partial<Fake>, shed: Partial<Fake> = state, house: Record<number, Partial<Fake>> = {}) {
    const updates = [...devices(HOUSE, "house", state), ...devices(SHED, "shed", shed)].map((u, i) => ({ ...u, ...house[i] }));
    return fakeHass(
        updates,
        updates.map((u) => ({ id: u.device!, name: u.friendly_name!, area: u.device!.startsWith("shed") ? "cabin" : undefined })),
    );
}

const WAITING: Partial<Fake> = { state: "on", installed: "2026.1.0", latest: "2026.2.0" };

const CONFIG: Partial<UpdatesCardConfig> = {
    title: "Devices",
    groups: [
        { name: "House", integration: "esphome", exclude_areas: ["cabin"] },
        { name: "Shed", integration: "esphome", areas: ["cabin"] },
    ],
    install_action: { action: "perform-action", perform_action: "script.update_devices" },
};

async function card(hass: HomeAssistant, config: Partial<UpdatesCardConfig> = CONFIG, layout?: string): Promise<UpdatesCard> {
    const element = document.createElement("updates-card");
    element.setConfig({ type: "custom:updates-card", ...config } as UpdatesCardConfig);
    element.layout = layout;
    element.hass = hass;
    document.body.append(element);
    await element.updateComplete;
    return element;
}

function text(element: Element | null | undefined): string {
    return (element?.textContent ?? "").replace(/\s+/g, " ").trim();
}

// What is shown. A shut fold keeps its content in the page, inert, so that it can slide open.
const all = (element: UpdatesCard, selector: string) =>
    [...element.shadowRoot!.querySelectorAll(selector)].filter((e) => !e.closest("[inert]"));
const one = (element: UpdatesCard, selector: string) => all(element, selector)[0] ?? null;

afterEach(() => {
    document.body.innerHTML = "";
});

/** The groups' rows while nothing waits, each as its name, those up to date and those out of reach. */
const quietRows = (element: UpdatesCard) =>
    all(element, ".quiet-sum").map((row) =>
        [".name", ".tally", ".away"]
            .map((part) => text(row.querySelector(part)))
            .filter(Boolean)
            .join(" · "),
    );

describe("updates-card", () => {
    it("says all is up to date when nothing waits, with a row for each group that opens to its devices", async () => {
        const element = await card(home({ installed: "2026.2.0" }));
        expect(text(one(element, ".hd"))).toBe("Devices");
        expect(one(element, ".hd .hd-icon.current ha-icon")?.getAttribute("icon")).toBe("mdi:check-circle-outline");
        expect(text(one(element, ".hd-sub"))).toBe("All up to date");
        expect(quietRows(element)).toEqual(["House · 4 up to date", "Shed · 3 up to date"]);
        expect(one(element, ".switch")).toBeNull();
        expect(all(element, ".fold.open .row")).toHaveLength(0);
        (all(element, ".quiet-sum")[0] as HTMLButtonElement).click();
        await element.updateComplete;
        expect(all(element, ".quiet-sum").map((row) => row.getAttribute("aria-expanded"))).toEqual(["true", "false"]);
        expect(all(element, ".fold.open .row.sib .name").map(text)).toEqual([...HOUSE].sort());
    });

    it("without the groups' rows, has one line of those up to date that opens to every device by group", async () => {
        const element = await card(home({ installed: "2026.2.0" }), { ...CONFIG, when_quiet: "line" });
        expect(all(element, ".quiet-sum")).toHaveLength(0);
        expect(text(one(element, ".switch.quiet"))).toBe("7 up to date Show");
        // Out of the list, which is what scrolls, so the line stays while the devices scroll.
        expect(one(element, ".switch.quiet")!.parentElement!.tagName).toBe("HA-CARD");
        (one(element, ".switch.quiet .show") as HTMLButtonElement).click();
        await element.updateComplete;
        expect(one(element, ".switch.quiet .show")!.getAttribute("aria-expanded")).toBe("true");
        expect(all(element, ".grp-h").map(text)).toEqual(["House4", "Shed3"]);
        expect(all(element, ".row.sib .name").map(text)).toEqual([...HOUSE].sort().concat([...SHED].sort()));
    });

    it("with tiles, tells what there is over that line, and the version only when every device is on the same one", async () => {
        const tiles = (element: UpdatesCard) => all(element, ".tile").map(text);
        const same = await card(home({ installed: "2026.2.0" }), { ...CONFIG, when_quiet: "tiles" });
        expect(tiles(same)).toEqual(["Devices 7", "Groups 2", "Unreachable 0", "Firmware 2026.2.0"]);
        expect(text(one(same, ".switch.quiet"))).toBe("7 up to date Show");
        expect(one(same, ".tile.warns")).toBeNull();
        const mixed = await card(home({ installed: "2026.2.0" }, { installed: "2026.1.0" }), { ...CONFIG, when_quiet: "tiles" });
        expect(tiles(mixed)).toEqual(["Devices 7", "Groups 2", "Unreachable 0"]);
    });

    it("refuses a when_quiet it doesn't know", () => {
        const element = document.createElement("updates-card");
        expect(() => element.setConfig({ type: "custom:updates-card", when_quiet: "check" } as never)).toThrow(/^Invalid when_quiet\./);
        // Left empty in YAML, it is unset.
        expect(() => element.setConfig({ type: "custom:updates-card", when_quiet: null } as never)).not.toThrow();
    });

    it("refuses a group that is no object, a quoted hide_scrollbar and a number as a title", () => {
        const element = document.createElement("updates-card");
        const error = translate(browserLanguage(), "common.invalid_configuration");
        for (const extra of [{ groups: [null] }, { groups: ["esphome"] }, { hide_scrollbar: "false" }, { title: 5 }]) {
            expect(() => element.setConfig({ type: "custom:updates-card", ...extra } as never)).toThrow(error);
        }
        expect(() => element.setConfig({ type: "custom:updates-card", hide_scrollbar: true, title: "" })).not.toThrow();
    });

    it.each(["", " "])("puts the status line in the title's place beside the icon when the title is '%s'", async (title) => {
        const element = await card(home({ installed: "2026.2.0" }), { ...CONFIG, title });
        expect(text(one(element, ".hd .hd-title.hd-status"))).toBe("All up to date");
        expect(one(element, ".hd .hd-icon.current")).not.toBeNull();
        expect(one(element, ".hd-sub")).toBeNull();
    });

    it("counts devices out of reach in its status line, and shows them in their groups", async () => {
        const element = await card(home({ installed: "2026.2.0" }, { state: "unavailable" }));
        expect(text(one(element, ".hd-sub"))).toBe("Up to date · 3 unreachable");
        expect(one(element, ".hd .hd-icon.unreachable ha-icon")?.getAttribute("icon")).toBe("mdi:minus-circle-outline");
        expect(quietRows(element)).toEqual(["House · 4 up to date", "Shed · 3 unreachable"]);
        (all(element, ".quiet-sum")[1] as HTMLButtonElement).click();
        await element.updateComplete;
        (one(element, ".off-line .show") as HTMLButtonElement).click();
        await element.updateComplete;
        expect(all(element, ".grp-body.muted .row .name").map(text)).toEqual([...SHED].sort());
        expect(all(element, ".grp-body.muted .off-state").map(text)).toEqual(["Unreachable", "Unreachable", "Unreachable"]);
    });

    it("draws itself again when a device's other entity goes down, but not when it only changes its value", async () => {
        const hass = fakeHass(
            [{ id: "update.plug", device: "plug", friendly_name: "Plug" }],
            [{ id: "plug", name: "Plug" }],
            [
                { id: "binary_sensor.plug_status", device: "plug", state: "on", device_class: "connectivity" },
                { id: "sensor.plug_power", device: "plug", state: "5" },
            ],
        );
        const element = await card(hass, { groups: [{ name: "Plugs", integration: "esphome" }] });
        let renders = 0;
        const render = (element as unknown as { render: () => unknown }).render.bind(element);
        (element as unknown as { render: () => unknown }).render = () => (renders++, render());
        const set = (id: string, state: string) => {
            element.hass = { ...element.hass!, states: { ...element.hass!.states, [id]: { ...element.hass!.states[id]!, state } } };
            return element.updateComplete;
        };
        await set("sensor.plug_power", "6");
        expect(renders).toBe(0);
        await set("binary_sensor.plug_status", "off");
        await set("sensor.plug_power", "unavailable");
        expect(renders).toBe(2);
        expect(text(one(element, ".hd-sub"))).toBe("Up to date · 1 unreachable");
    });

    describe("the Update all button", () => {
        it.each([
            ["no action", undefined, "off", ""],
            ["the action that does nothing", { action: "none" }, "off", ""],
            ["a script", { action: "perform-action", perform_action: "script.update_devices" }, "off", "Update all"],
            ["a script that runs", { action: "perform-action", perform_action: "script.update_devices" }, "on", "Stop"],
            ["an action that isn't a script", { action: "navigate", navigation_path: "/config/updates" }, "on", "Update all"],
        ])("offers Update all with %s only when it does something", async (_name, action, script, button) => {
            const hass = home({ state: "on", installed: "2026.1.0", latest: "2026.2.0" });
            hass.states["script.update_devices"] = { entity_id: "script.update_devices", state: script, last_changed: "", attributes: {} };
            const element = await card(hass, { ...CONFIG, install_action: action });
            expect(text(one(element, ".action"))).toBe(button);
        });
    });

    describe("the refresh button", () => {
        const REFRESH = { action: "perform-action", perform_action: "script.check_devices" };
        const withScript = (state: string, devices: Partial<Fake>) => {
            const hass = home(devices);
            hass.states[REFRESH.perform_action] = { entity_id: REFRESH.perform_action, state, last_changed: "", attributes: {} };
            return hass;
        };

        it.each([
            ["waiting, full", WAITING, "full"],
            ["waiting, line", WAITING, "line"],
            ["quiet, full", { installed: "2026.2.0" }, "full"],
            ["quiet, line", { installed: "2026.2.0" }, "line"],
            ["out of reach, line", { state: "unavailable" }, "line"],
        ] as [string, Partial<Fake>, "full" | "line"][])("is there with updates %s, and runs its action", async (_name, state, layout) => {
            const element = await card(withScript("off", state), { ...CONFIG, layout, refresh_action: REFRESH });
            const actions: unknown[] = [];
            element.addEventListener("hass-action", (event) => actions.push((event as CustomEvent).detail.config.tap_action));
            (one(element, ".refresh") as HTMLButtonElement).click();
            expect(actions).toEqual([REFRESH]);
        });

        it("turns and rests while its script runs, following the script's state alone", async () => {
            const element = await card(withScript("off", WAITING), { ...CONFIG, refresh_action: REFRESH });
            const button = () => one(element, ".refresh") as HTMLButtonElement;
            expect([button().disabled, button().title]).toEqual([false, "Check for updates"]);
            const states = { ...element.hass!.states };
            states[REFRESH.perform_action] = { ...states[REFRESH.perform_action]!, state: "on" };
            element.hass = { ...element.hass!, states };
            await element.updateComplete;
            expect([button().disabled, button().title]).toEqual([true, "Checking for updates"]);
            expect(button().querySelector("ha-icon")?.className).toBe("spin");
        });

        it.each([
            ["without an action", {}],
            ["with the action that does nothing", { refresh_action: { action: "none" } }],
            ["on a read-only card", { refresh_action: REFRESH, read_only: true }],
        ])("isn't there %s", async (_name, config) => {
            const element = await card(withScript("off", WAITING), { ...CONFIG, ...config });
            expect(one(element, ".refresh")).toBeNull();
        });
    });

    it("opens the rows up to date from the switch at the bottom, a group with nothing waiting whole", async () => {
        const element = await card(home({ installed: "2026.2.0" }, undefined, { 0: WAITING }));
        expect(all(element, ".grp-h").map(text)).toEqual(["House1"]);
        expect(all(element, ".row .name").map(text)).toEqual(["Kitchen plug"]);
        expect(text(one(element, ".switch"))).toBe("6 up to date Show");

        (one(element, ".switch .show") as HTMLButtonElement).click();
        await element.updateComplete;
        expect(all(element, ".grp-h").map(text)).toEqual(["House1", "Shed"]);
        expect(all(element, ".row.sib .name").map(text)).toEqual(["Desk lamp", "Hall light", "Heat pump plug", ...[...SHED].sort()]);
        expect(text(one(element, ".switch"))).toBe("6 up to date Hide");
    });

    it("puts the line of devices out of reach at the end of its group, after the rows up to date", async () => {
        const element = await card(home({ installed: "2026.2.0" }, WAITING, { 1: { state: "unavailable" } }));
        (one(element, ".switch .show") as HTMLButtonElement).click();
        await element.updateComplete;
        const house = all(element, ".group").find((g) => text(g.querySelector(".grp-h")) === "House")!;
        const order = [...house.querySelectorAll(".row.sib, .off-line")]
            .filter((e) => !e.closest("[inert]"))
            .map((e) => (e.classList.contains("off-line") ? "line" : "row"));
        expect(order).toEqual(["row", "row", "row", "line"]);
    });

    it("bunches waiting devices of the same software and version, and lists them all when opened", async () => {
        const element = await card(home({ state: "on", installed: "2026.1.0", latest: "2026.2.0" }));
        expect(text(one(element, ".hd-sub"))).toBe("7 waiting for an update");
        expect(one(element, ".hd .hd-icon.pending ha-icon")?.getAttribute("icon")).toBe("mdi:arrow-up-circle-outline");
        expect(all(element, ".sum").map(text)).toEqual(["Firmware4 2026.1.0 → 2026.2.0", "Firmware3 2026.1.0 → 2026.2.0"]);
        // A summary row has no install button of its own.
        expect(all(element, ".sum .install")).toHaveLength(0);
        (all(element, ".sum")[1] as HTMLButtonElement).click();
        await element.updateComplete;
        expect(all(element, ".row .name").map(text)).toEqual([...SHED].sort());
        expect(all(element, ".row .install")).toHaveLength(3);
        expect(text(one(element, ".action"))).toBe("Update all");
    });

    it("installs one row at a time, and calls update.install for that row alone", async () => {
        const hass = fakeHass([
            { id: "update.a", state: "on", latest: "2.0.0", friendly_name: "Alpha" },
            { id: "update.b", state: "on", latest: "2.0.0", friendly_name: "Beta", title: "Other" },
        ]);
        let finish = () => {};
        hass.callService = (...args: unknown[]) => {
            hass.calls.push(args);
            return new Promise<void>((resolve) => (finish = resolve));
        };
        const element = await card(hass, {});
        (all(element, ".install")[0] as HTMLButtonElement).click();
        await element.updateComplete;
        expect(hass.calls).toEqual([["update", "install", {}, { entity_id: "update.a" }]]);
        expect(text(one(element, ".pill.running"))).toBe("Updating");
        expect((all(element, ".install")[0] as HTMLButtonElement).disabled).toBe(true);
        expect(text(one(element, ".hd-sub"))).toBe("Updating Alpha");
        expect(one(element, ".hd .hd-icon.running ha-icon.spin")?.getAttribute("icon")).toBe("mdi:sync");
        const beta = all(element, ".install").find((b) => b.getAttribute("aria-label")?.includes("Beta")) as HTMLButtonElement;
        expect(beta.disabled).toBe(true);
        beta.click();
        await element.updateComplete;
        expect(hass.calls).toHaveLength(1);
        finish();
    });

    it("hides the row buttons while the update-all script runs, and offers to stop it", async () => {
        const hass = home({ state: "on", installed: "2026.1.0", latest: "2026.2.0" });
        hass.states["script.update_devices"] = { entity_id: "script.update_devices", state: "on", last_changed: "", attributes: {} };
        const element = await card(hass);
        expect(text(one(element, ".action"))).toBe("Stop");
        for (const sum of all(element, ".sum")) {
            (sum as HTMLButtonElement).click();
        }
        await element.updateComplete;
        expect(all(element, ".install")).toHaveLength(0);
        expect(text(one(element, ".hd-sub"))).toBe("Updating all · 0/7 done");
        // The script alone, with no row installing yet, already turns the icon.
        expect(one(element, ".hd .hd-icon.running ha-icon")?.getAttribute("icon")).toBe("mdi:sync");

        const actions: unknown[] = [];
        element.addEventListener("hass-action", (e) => actions.push((e as CustomEvent).detail));
        (one(element, ".action") as HTMLButtonElement).click();
        expect(actions).toEqual([
            {
                action: "tap",
                config: {
                    tap_action: {
                        action: "perform-action",
                        perform_action: "script.turn_off",
                        target: { entity_id: "script.update_devices" },
                        confirmation: { text: expect.any(String) },
                    },
                },
            },
        ]);
    });

    it.each([
        ["outside a sections view", undefined, {}],
        ["on rows in a sections view", "grid", { grid_options: { rows: 6 } }],
        ["in a cell set to follow its card", "grid", { grid_options: { rows: "auto" } }],
    ])("fades the bottom edge of a list that runs past it %s", async (_name, layout, extra) => {
        const element = await card(home({ state: "on", installed: "2026.1.0", latest: "2026.2.0" }), { ...CONFIG, ...extra }, layout);
        const list = one(element, ".list") as HTMLElement;
        Object.defineProperty(list, "scrollHeight", { value: 600, configurable: true });
        Object.defineProperty(list, "clientHeight", { value: 200, configurable: true });
        element.requestUpdate();
        await element.updateComplete;
        expect(["fade-top", "fade-bottom"].filter((name) => list.classList.contains(name))).toEqual(["fade-bottom"]);
    });

    /** The card with nothing waiting and these entities out of reach. */
    async function quiet(config: Partial<UpdatesCardConfig>, layout?: string, down: string[] = []): Promise<UpdatesCard> {
        const element = await card(home({ installed: "2026.2.0" }), { ...CONFIG, ...config }, layout);
        const states = { ...element.hass!.states };
        for (const id of down) {
            states[id] = { ...states[id]!, state: "unavailable" };
        }
        Object.defineProperty(element, "hass", { configurable: true, value: { ...element.hass!, states } });
        element.requestUpdate();
        await element.updateComplete;
        return element;
    }

    // A named group with devices has a row of its own. Groups without a name share one row, named by its count, where each
    // device counts once.
    it.each([
        ["two named groups", CONFIG.groups!, ["update.shed_2"], ["House · 4 up to date", "Shed · 2 up to date · 1 unreachable"]],
        ["one group without a name", [{ integration: "esphome" }], ["update.shed_2"], ["6 up to date · 1 unreachable"]],
        [
            "two groups without names",
            [
                { integration: "esphome", exclude_areas: ["cabin"] },
                { integration: "esphome", areas: ["cabin"] },
            ],
            ["update.shed_2"],
            ["6 up to date · 1 unreachable"],
        ],
        [
            "a named group and one without a name",
            [
                { name: "House", integration: "esphome", exclude_areas: ["cabin"] },
                { integration: "esphome", areas: ["cabin"] },
            ],
            ["update.shed_2"],
            ["House · 4 up to date", "2 up to date · 1 unreachable"],
        ],
        [
            "a group with every device out of reach",
            CONFIG.groups!,
            ["update.shed_0", "update.shed_1", "update.shed_2"],
            ["House · 4 up to date", "Shed · 3 unreachable"],
        ],
        ["one named group alone", [{ name: "House", integration: "esphome" }], ["update.shed_2"], ["House · 6 up to date · 1 unreachable"]],
        [
            "a named group and two without names, which share a line",
            [
                { name: "House", integration: "esphome", exclude_areas: ["cabin"] },
                { entities: ["update.shed_0"] },
                { entities: ["update.shed_1", "update.shed_2"] },
            ],
            ["update.shed_2"],
            ["House · 4 up to date", "2 up to date · 1 unreachable"],
        ],
        [
            "a named group and one without a name with every device out of reach",
            [
                { name: "House", integration: "esphome", exclude_areas: ["cabin"] },
                { integration: "esphome", areas: ["cabin"] },
            ],
            ["update.shed_0", "update.shed_1", "update.shed_2"],
            ["House · 4 up to date", "3 unreachable"],
        ],
        [
            "two groups without names that share a device, which counts once",
            [
                { name: "House", integration: "esphome", exclude_areas: ["cabin"] },
                { entities: ["update.shed_0", "update.shed_1"] },
                { entities: ["update.shed_1", "update.shed_2"] },
            ],
            ["update.shed_2"],
            ["House · 4 up to date", "2 up to date · 1 unreachable"],
        ],
        [
            "a named group with no devices and one without a name",
            [{ name: "Nothing", entities: ["update.not_there"] }, { integration: "esphome" }],
            [],
            ["7 up to date"],
        ],
        [
            "a named group with no devices and one with them",
            [
                { name: "Nothing", entities: ["update.not_there"] },
                { name: "House", integration: "esphome", exclude_areas: ["cabin"] },
            ],
            [],
            ["House · 4 up to date"],
        ],
        [
            "a named group with devices and one without a name and without them",
            [{ name: "House", integration: "esphome", exclude_areas: ["cabin"] }, { entities: ["update.not_there"] }],
            [],
            ["House · 4 up to date"],
        ],
        [
            "a device both a named group and one without a name hold, counted on both rows as both groups list it",
            [{ name: "House", integration: "esphome", exclude_areas: ["cabin"] }, { entities: ["update.house_0", "update.shed_0"] }],
            [],
            ["House · 4 up to date", "2 up to date"],
        ],
    ])("with nothing waiting, sums up %s", async (_name, groups, down, rows) => {
        const element = await quiet({ groups }, undefined, down);
        expect(quietRows(element)).toEqual(rows);
    });

    it("gives every text the card may cut short its own text as a tooltip", async () => {
        const quietCard = await quiet({});
        for (const selector of [".hd-title", ".hd-sub", ".quiet-sum .name"]) {
            const element = one(quietCard, selector)!;
            expect(element.getAttribute("title")).toBe(text(element));
        }
        // The house's devices wait and the shed's are up to date, so the line of those up to date is there too.
        const waiting = await card(home(WAITING, { installed: "2026.2.0" }), CONFIG);
        for (const selector of [".hd-title", ".hd-sub", ".grp-name", ".switch-text"]) {
            const element = one(waiting, selector)!;
            expect(element.getAttribute("title")).toBe(text(element));
        }
    });

    it("leaves its rows to its content in a sections view unless it has rows of its own", async () => {
        const element = await card(home({ installed: "2026.2.0" }));
        expect(element.getGridOptions()).toEqual({ columns: 12, min_columns: 6, min_rows: 5 });
        const taller = await card(home({ installed: "2026.2.0" }), { ...CONFIG, rows: 7 });
        expect(taller.getGridOptions()).toMatchObject({ rows: 7, min_rows: 5 });
    });

    it.each([
        ["follows its content outside a sections view, its list four rows at most", undefined, {}, "--uc-list: 256px", "follows"],
        ["follows its content with the list's rows from its config", undefined, { list_rows: 2 }, "--uc-list: 128px", "follows"],
        ["is held to its own rows in pixels outside a sections view", undefined, { rows: 7 }, "height: 440px", "held"],
        ["follows its content in a sections view", "grid", {}, "--uc-list: 256px", "follows"],
        ["follows its content in a cell set to follow its card", "grid", { grid_options: { rows: "auto" } }, "--uc-list: 256px", "follows"],
        ["fills its cell on rows set in the layout tab", "grid", { grid_options: { rows: 8 } }, "height: 100%", "held"],
        ["fills its cell on rows set in the layout tab's older form", "grid", { layout_options: { grid_rows: 8 } }, "height: 100%", "held"],
        [
            "is held to its own rows in a cell set to follow its card",
            "grid",
            { rows: 7, grid_options: { rows: "auto" } },
            "height: 440px",
            "held",
        ],
    ])("%s", async (_name, layout, extra, style, mode) => {
        const element = await card(home({ installed: "2026.2.0" }), { ...CONFIG, ...extra } as Partial<UpdatesCardConfig>, layout);
        expect(one(element, "ha-card")!.getAttribute("style")).toBe(style);
        expect(one(element, "ha-card")!.classList.contains(mode)).toBe(true);
    });

    it("sets no height of its own outside a sections view, where there are no rows to end on", async () => {
        const element = await card(home({ installed: "2026.2.0" }), CONFIG, "");
        element["fillRows"]();
        expect((one(element, "ha-card") as HTMLElement).style.minHeight).toBe("");
    });

    it("refuses the removed height options by name, a height under five rows, and rows that are not a whole number from five up", () => {
        const element = document.createElement("updates-card");
        const config = (extra: Record<string, unknown>) => ({ type: "custom:updates-card", ...CONFIG, ...extra }) as UpdatesCardConfig;
        expect(() => element.setConfig(config({ height_mode: "max", max_height: 300 }))).toThrow(/in use, height_mode, max_height\./);
        expect(() => element.setConfig(config({ row_step: "half" }))).toThrow(/in use, row_step\./);
        expect(() => element.setConfig(config({ height: 300 }))).toThrow(
            translate(browserLanguage(), "common.invalid_height").replace("{min}", "312"),
        );
        expect(() => element.setConfig(config({ height: 320 }))).not.toThrow();
        expect(() => element.setConfig(config({ scroll_indicator: "fade" }))).toThrow(/in use, scroll_indicator\./);
        for (const value of [0, 1.5, "2"]) {
            expect(() => element.setConfig(config({ list_rows: value }))).toThrow(translate(browserLanguage(), "common.invalid_list_rows"));
        }
        expect(() => element.setConfig(config({ list_rows: 1 }))).not.toThrow();
        const error = translate(browserLanguage(), "common.invalid_rows").replace("{min}", "5");
        for (const value of [4, 5.5, "6", 0]) {
            expect(() => element.setConfig(config({ rows: value }))).toThrow(error);
        }
        // Left empty in YAML, it is unset.
        expect(() => element.setConfig(config({ rows: null }))).not.toThrow();
        expect(() => element.setConfig(config({ rows: 5 }))).not.toThrow();
    });
});

describe("updates-card following an update-all script", () => {
    it("takes on the rows that wait once there are some, when it saw the script start before them", async () => {
        const hass = home({ installed: "2026.2.0" });
        hass.states["script.update_devices"] = { entity_id: "script.update_devices", state: "on", last_changed: "", attributes: {} };
        const element = await card(hass);
        expect(text(one(element, ".hd-sub"))).toBe("All up to date");

        const waiting = home({ state: "on", installed: "2026.1.0", latest: "2026.2.0" });
        waiting.states["script.update_devices"] = hass.states["script.update_devices"];
        element.hass = waiting;
        await element.updateComplete;
        expect(text(one(element, ".hd-sub"))).toBe("Updating all · 0/7 done");
        expect(all(element, ".seg")).toHaveLength(7);
    });
});

describe("updates-card's own elements", () => {
    // Bunches and rows are keyed and every group has one fold, so each keeps its element through the changes below.
    const CURRENT: Partial<Fake> = { installed: "2026.2.0" };
    const AWAY: Partial<Fake> = { state: "unavailable" };
    /** Four Alpha and four Beta devices, of which those from `first` up to the count given wait for 2.0. */
    const bunched = (alpha: number, beta: number, first = 1) =>
        fakeHass(
            [..."1234"].flatMap((n) =>
                ["a", "b"].map((s) => {
                    const waits = Number(n) >= first && Number(n) <= (s === "a" ? alpha : beta);
                    return {
                        id: `update.${s}${n}`,
                        state: waits ? "on" : "off",
                        installed: waits ? "1.0" : "2.0",
                        latest: "2.0",
                        title: s === "a" ? "Alpha" : "Beta",
                        friendly_name: `${s}${n}`,
                    };
                }),
            ),
        );
    // The shed waits throughout, so that the card never folds into one line.
    const house = (devices: Record<number, Partial<Fake>>) => home(CURRENT, WAITING, devices);
    const named = (element: UpdatesCard, selector: string, name: string) =>
        [...element.shadowRoot!.querySelectorAll(selector)].find((e) => text(e.querySelector(".name, .grp-h") ?? e).startsWith(name))!;
    const click = async (element: UpdatesCard, target: Element) => {
        (target as HTMLElement).click();
        await element.updateComplete;
    };
    const shown = (e: Element) => e.closest("[inert]") === null;
    const rowIn = (group: Element, name: string) =>
        [...group.querySelectorAll(".row")].find((r) => text(r.querySelector(".name")) === name)!;

    it.each([
        {
            name: "an open bunch, when a bunch before it dissolves",
            before: bunched(3, 3),
            open: (e: UpdatesCard) => click(e, named(e, ".sum", "Beta")),
            after: bunched(2, 3),
            pick: (e: UpdatesCard) => named(e, ".sum", "Beta").nextElementSibling!,
            then: (_e: UpdatesCard, fold: Element) => expect(fold.classList.contains("open")).toBe(true),
        },
        {
            name: "an open bunch, when a bunch forms before it",
            before: bunched(2, 3),
            open: (e: UpdatesCard) => click(e, named(e, ".sum", "Beta")),
            after: bunched(3, 3),
            pick: (e: UpdatesCard) => named(e, ".sum", "Beta").nextElementSibling!,
            then: (_e: UpdatesCard, fold: Element) => expect(fold.classList.contains("open")).toBe(true),
        },
        {
            name: "a row in a bunch, when a row before it leaves",
            before: bunched(0, 4),
            open: (e: UpdatesCard) => click(e, named(e, ".sum", "Beta")),
            after: bunched(0, 4, 2),
            pick: (e: UpdatesCard) => named(e, ".row", "b3"),
            then: (_e: UpdatesCard, row: Element) => expect(text(row.querySelector(".name"))).toBe("b3"),
        },
        {
            name: "a group, when its last waiting row leaves while the rest are open",
            before: house({ 0: WAITING }),
            open: (e: UpdatesCard) => click(e, one(e, ".switch .show")!),
            after: house({}),
            pick: (e: UpdatesCard) => named(e, ".group", "House"),
            then: (_e: UpdatesCard, group: Element) => expect(shown(rowIn(group, "Hall light"))).toBe(true),
        },
        {
            name: "a group, when its last waiting row leaves while the rest are shut",
            before: house({ 0: WAITING }),
            after: house({}),
            pick: (e: UpdatesCard) => named(e, ".group", "House"),
            hidden: true,
        },
        {
            name: "a group, when its first row starts waiting while the rest are shut",
            before: house({}),
            after: house({ 0: WAITING }),
            pick: (e: UpdatesCard) => named(e, ".group", "House"),
            then: (_e: UpdatesCard, group: Element) => expect(shown(rowIn(group, "Hall light"))).toBe(false),
        },
        {
            name: "a group, when its first row starts waiting while the rest are open",
            before: house({}),
            open: (e: UpdatesCard) => click(e, one(e, ".switch .show")!),
            after: house({ 0: WAITING }),
            pick: (e: UpdatesCard) => named(e, ".group", "House"),
            then: (_e: UpdatesCard, group: Element) => expect(shown(rowIn(group, "Hall light"))).toBe(true),
        },
        {
            name: "a group, when its only device out of reach comes back while the rest are shut",
            before: house({ 0: AWAY }),
            after: house({}),
            pick: (e: UpdatesCard) => named(e, ".group", "House"),
            hidden: true,
        },
        {
            name: "a group, when a device of it goes out of reach while the rest are shut",
            before: house({}),
            after: house({ 0: AWAY }),
            pick: (e: UpdatesCard) => named(e, ".group", "House"),
            then: (_e: UpdatesCard, group: Element) => expect(shown(rowIn(group, "Hall light"))).toBe(false),
        },
        {
            name: "a group, when a device of it goes out of reach while the rest are open",
            before: house({}),
            open: (e: UpdatesCard) => click(e, one(e, ".switch .show")!),
            after: house({ 0: AWAY }),
            pick: (e: UpdatesCard) => named(e, ".group", "House"),
            then: (_e: UpdatesCard, group: Element) => expect(shown(rowIn(group, "Hall light"))).toBe(true),
        },
        {
            name: "a group, when its only device out of reach comes back while the rest are open",
            before: house({ 0: AWAY }),
            open: (e: UpdatesCard) => click(e, one(e, ".switch .show")!),
            after: house({}),
            pick: (e: UpdatesCard) => named(e, ".group", "House"),
            then: (_e: UpdatesCard, group: Element) => expect(shown(rowIn(group, "Hall light"))).toBe(true),
        },
        {
            name: "a row up to date, when a row before it starts waiting",
            before: house({}),
            open: (e: UpdatesCard) => click(e, one(e, ".switch .show")!),
            after: house({ 2: WAITING }),
            pick: (e: UpdatesCard) => named(e, ".row.sib", "Hall light"),
            then: (_e: UpdatesCard, row: Element) => expect(text(row.querySelector(".name"))).toBe("Hall light"),
        },
        {
            name: "a waiting row, when a row before it starts waiting",
            before: house({ 1: WAITING }),
            after: house({ 1: WAITING, 2: { ...WAITING, title: "Other" } }),
            pick: (e: UpdatesCard) => named(e, ".row", "Hall light"),
            then: (_e: UpdatesCard, row: Element) => expect(text(row.querySelector(".name"))).toBe("Hall light"),
        },
        {
            name: "a row out of reach, when a row before it goes away",
            before: house({ 1: AWAY }),
            open: (e: UpdatesCard) => click(e, named(e, ".off-line", "").querySelector(".show")!),
            after: house({ 1: AWAY, 2: AWAY }),
            pick: (e: UpdatesCard) => named(e, ".row", "Hall light"),
            then: (_e: UpdatesCard, row: Element) => expect(text(row.querySelector(".name"))).toBe("Hall light"),
        },
        {
            name: "a row out of reach while nothing waits, when a row before it goes away",
            before: home(CURRENT, CURRENT, { 1: AWAY }),
            open: async (e: UpdatesCard) => {
                await click(e, one(e, ".quiet-sum")!);
                await click(e, named(e, ".off-line", "").querySelector(".show")!);
            },
            after: home(CURRENT, CURRENT, { 1: AWAY, 2: AWAY }),
            pick: (e: UpdatesCard) => named(e, ".row", "Hall light"),
            then: (_e: UpdatesCard, row: Element) => expect(text(row.querySelector(".name"))).toBe("Hall light"),
        },
        {
            name: "a row up to date while nothing waits, when a row before it goes away",
            before: home(CURRENT),
            open: (e: UpdatesCard) => click(e, one(e, ".quiet-sum")!),
            after: home(CURRENT, CURRENT, { 2: AWAY }),
            pick: (e: UpdatesCard) => named(e, ".row.sib", "Hall light"),
            then: (_e: UpdatesCard, row: Element) => expect(text(row.querySelector(".name"))).toBe("Hall light"),
        },
    ])("keeps $name", async ({ before, open, after, pick, then, hidden }) => {
        const element = await card(before);
        await open?.(element);
        const picked = pick(element);
        expect(picked).toBeDefined();
        element.hass = after;
        await element.updateComplete;
        expect(pick(element)).toBe(picked);
        expect(picked.isConnected).toBe(true);
        expect(shown(picked)).toBe(!hidden);
        then?.(element, picked);
    });

    it("keeps a row through its own install failing, with its error line after it", async () => {
        const hass = house({ 1: WAITING });
        hass.callService = () => Promise.reject(new Error("Device busy"));
        const element = await card(hass);
        const row = named(element, ".row", "Hall light");
        (row.querySelector(".install") as HTMLButtonElement).click();
        await element.updateComplete;
        await Promise.resolve();
        await element.updateComplete;
        expect(named(element, ".row", "Hall light")).toBe(row);
        expect(text(row.nextElementSibling)).toBe("Device busy");

        element.hass = house({ 1: WAITING, 2: WAITING });
        await element.updateComplete;
        expect(named(element, ".row", "Hall light")).toBe(row);
        expect(text(row.nextElementSibling)).toBe("Device busy");
    });
});

describe("a waiting row", () => {
    it("has no end slot without a button or a pill", async () => {
        const row = async (features: number) => {
            const element = await card(fakeHass([{ id: "update.a", ...WAITING, features }]), { groups: [{ entities: ["update.a"] }] });
            return one(element, ".list .row")!;
        };
        expect((await row(1)).querySelector(".end .install")).not.toBeNull();
        expect((await row(0)).querySelector(".end")).toBeNull();
    });
});

describe("the line layout", () => {
    const LINE: Partial<UpdatesCardConfig> = { ...CONFIG, layout: "line" };
    const parts = (element: UpdatesCard) => [
        text(one(element, ".look-line-main")),
        text(one(element, ".look-rest-long")),
        one(element, ".hd-icon")?.className.match(/\b(current|pending|running|failed|unreachable|problem)\b/)?.[1],
    ];

    it("is always one row, at least six columns wide", async () => {
        const element = await card(home(WAITING), LINE);
        expect(element.getGridOptions()).toEqual({ columns: 12, min_columns: 6, rows: 1, min_rows: 1, max_rows: 1 });
        expect(element.getCardSize()).toBe(2);
        expect(one(element, ".look-title")).toBeNull();
    });

    it("says all is up to date with how many devices there are and the version they share", async () => {
        const element = await card(home({ installed: "2026.2.0", latest: "2026.2.0" }), LINE);
        expect(parts(element)).toEqual(["All up to date", "7 devices · Firmware 2026.2.0", "current"]);
        expect(one(element, ".action")).toBeNull();
    });

    it("puts what is out of reach first while nothing waits, with how many are up to date after it", async () => {
        const element = await card(home({ installed: "2026.2.0" }, { state: "unavailable" }), LINE);
        expect(parts(element)).toEqual(["3 unreachable", "4 up to date", "unreachable"]);
    });

    it("says how many wait, the version they all go to and what is out of reach, with the header's button", async () => {
        const element = await card(home(WAITING, { state: "unavailable" }), LINE);
        expect(parts(element)).toEqual([
            translate("en", "line.pending").replace("{n}", "4"),
            "Firmware 2026.2.0 · 3 unreachable",
            "pending",
        ]);
        expect(text(one(element, ".action"))).toBe("Update all");
        expect(one(element, ".action .look-line-label")).not.toBeNull();
    });

    it("says only that none were found without entities, its icon beside the text", async () => {
        const element = await card(fakeHass([]), { layout: "line" });
        expect(text(one(element, "ha-card.look-line > .look-beside .look-message-words"))).toBe("Update entities not found");
        expect(one(element, ".hd-icon")).toBeNull();
    });

    it("refuses an unknown layout and a read_only that isn't true or false", () => {
        const element = document.createElement("updates-card");
        expect(() => element.setConfig({ type: "custom:updates-card", layout: "compact" } as never)).toThrow(
            translate(browserLanguage(), "common.invalid_layout"),
        );
        expect(() => element.setConfig({ type: "custom:updates-card", read_only: "yes" } as never)).toThrow(
            translate(browserLanguage(), "common.invalid_read_only"),
        );
    });
});

describe("without an entity to show", () => {
    const message = (element: UpdatesCard) => [
        text(one(element, ".look-message-words")),
        one(element, ".look-message > ha-icon")?.getAttribute("icon"),
        all(element, ".look-ids > div").map(text),
    ];

    it("asks for entities when its lists are still empty", async () => {
        const element = await card(fakeHass([]), { groups: [{ entities: [{ entity: "" }] }, { entities: [] }] });
        expect(message(element)).toEqual(["Add the entities in the card's settings", "mdi:cog-outline", []]);
    });

    it("names the listed ones it didn't find only in their popup, under the header's icon and title", async () => {
        const element = await card(fakeHass([]), {
            ...CONFIG,
            groups: [{ entities: ["update.a", "update.b"] }, { entities: [{ entity: "update.a" }] }],
        });
        expect(message(element)).toEqual(["Update entities not found", "mdi:help-circle-outline", ["update.a", "update.b"]]);
        expect(text(one(element, ".hd"))).toBe("Devices");
        expect(one(element, ".hd .hd-icon ha-icon")?.getAttribute("icon")).toBe("mdi:update");
        expect(one(element, ".action, .hd-sub")).toBeNull();
    });

    it("has no header without a title and an icon", async () => {
        const element = await card(fakeHass([]), { title: " ", icon_mode: "custom" });
        expect(message(element)).toEqual(["Update entities not found", "mdi:help-circle-outline", []]);
        expect(one(element, ".hd")).toBeNull();
    });
});

describe("a listed entity that isn't there among others that are", () => {
    const listing = (state: Partial<Fake>, config: Partial<UpdatesCardConfig> = {}) =>
        card(home(state), {
            groups: [
                { name: "House", entities: ["update.house_0", "update.gone"] },
                { name: "Shed", entities: ["update.lost", "update.missing"] },
            ],
            ...config,
        });
    const lines = (element: UpdatesCard, selector: string) =>
        all(element, selector).map((line) => [
            text(line.querySelector(".missing-text")),
            [...line.querySelectorAll(".look-ids > div")].map(text),
        ]);

    it("is counted on a line of its group, with its ID in the popup, while nothing waits", async () => {
        const element = await listing({ installed: "2026.2.0" });
        expect(quietRows(element)).toEqual(["House · 1 up to date"]);
        expect(lines(element, ".missing")).toEqual([
            ["1 not found", ["update.gone"]],
            ["Shed · 2 not found", ["update.lost", "update.missing"]],
        ]);
    });

    it("keeps its group on show while updates wait", async () => {
        const element = await listing(WAITING);
        expect(all(element, ".grp-name").map(text)).toEqual(["House", "Shed"]);
        expect(lines(element, ".off-line")).toEqual([
            ["1 not found", ["update.gone"]],
            ["2 not found", ["update.lost", "update.missing"]],
        ]);
    });

    it.each(["line", "tiles"] as const)("is on one line outside the fold with when_quiet %s", async (when_quiet) => {
        const element = await listing({ installed: "2026.2.0" }, { when_quiet });
        expect(lines(element, "ha-card > .missing")).toEqual([["3 not found", ["update.gone", "update.lost", "update.missing"]]]);
    });

    it("is counted in the line layout, its ID in the tooltip", async () => {
        const quiet = await listing({ installed: "2026.2.0" }, { layout: "line" });
        expect(text(one(quiet, ".look-rest-long"))).toBe("1 device · 3 not found");
        expect(one(quiet, ".look-rest-long [title]")?.getAttribute("title")).toBe("update.gone, update.lost, update.missing");
        const waiting = await listing(WAITING, { layout: "line" });
        expect(text(one(waiting, ".look-rest-long"))).toContain("3 not found");
    });

    it("gets its row as soon as it exists, with no change in the registry", async () => {
        const element = await listing({ installed: "2026.2.0" });
        const hass = element.hass!;
        element.hass = {
            ...hass,
            states: { ...hass.states, "update.gone": { ...hass.states["update.house_0"]!, entity_id: "update.gone" } },
        };
        await element.updateComplete;
        expect(quietRows(element)).toEqual(["House · 2 up to date"]);
        expect(lines(element, ".missing").map(([words]) => words)).toEqual(["Shed · 2 not found"]);
    });
});

describe("the icon", () => {
    const icon = async (config: Partial<UpdatesCardConfig>) => {
        const disc = one(await card(home(WAITING), { ...CONFIG, ...config }), ".hd-icon");
        return disc && [disc.querySelector("ha-icon")!.getAttribute("icon"), disc.classList.contains("pending")];
    };

    it.each(["full", "line"] as const)(
        "is the state's or the user's own, coloured by the state unless told not to, as %s",
        async (layout) => {
            expect(await icon({ layout })).toEqual(["mdi:arrow-up-circle-outline", true]);
            expect(await icon({ layout, icon_color: false })).toEqual(["mdi:arrow-up-circle-outline", false]);
            expect(await icon({ layout, icon: "mdi:chip" })).toEqual(["mdi:chip", true]);
            expect(await icon({ layout, icon: "mdi:chip", icon_mode: "auto" })).toEqual(["mdi:arrow-up-circle-outline", true]);
            expect(await icon({ layout, icon_mode: "custom" })).toBeNull();
        },
    );

    it("refuses an unknown icon_mode and an icon_color that isn't true or false", () => {
        const element = document.createElement("updates-card");
        expect(() => element.setConfig({ type: "custom:updates-card", icon_mode: "state" } as never)).toThrow(/icon_mode/);
        expect(() => element.setConfig({ type: "custom:updates-card", icon_color: "no" } as never)).toThrow(/icon_color/);
    });
});

describe("read_only", () => {
    it("hides Update all and each row's update button, and says the same", async () => {
        // One device on a version of its own is a row of its own, with its button showing.
        const lone = home(WAITING, WAITING, { 0: { latest: "2026.3.0" } });
        expect(one(await card(lone, CONFIG), ".install")).not.toBeNull();
        expect(one(await card(home(WAITING), CONFIG), ".action")).not.toBeNull();
        expect(one(await card(lone, { ...CONFIG, read_only: true }), ".install")).toBeNull();
        const element = await card(home(WAITING), { ...CONFIG, read_only: true });
        expect(one(element, ".action")).toBeNull();
        expect(text(one(element, ".hd-sub"))).toBe(translate("en", "common.pending_count").replace("{n}", "7"));
    });

    it("hides the Show buttons, as nobody taps them", async () => {
        const quiet = home({ installed: "2026.2.0" });
        expect(one(await card(quiet, { ...CONFIG, when_quiet: "tiles" }), ".show")).not.toBeNull();
        expect(one(await card(quiet, { ...CONFIG, when_quiet: "tiles", read_only: true }), ".show")).toBeNull();
    });

    it("hides Stop while the script runs", async () => {
        const hass = home(WAITING);
        hass.states["script.update_devices"] = { entity_id: "script.update_devices", state: "on", last_changed: "", attributes: {} };
        expect(one(await card(hass, { ...CONFIG, read_only: true }), ".action")).toBeNull();
    });

    it("hides the line's button too", async () => {
        const element = await card(home(WAITING), { ...CONFIG, layout: "line", read_only: true });
        expect(one(element, ".action")).toBeNull();
    });
});
