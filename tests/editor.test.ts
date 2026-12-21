import { afterEach, describe, expect, it, vi } from "vitest";

import { UpdatesCardEditor, groupKind, tidyEntity, typedText, withFilters } from "../src/editor";
import type { UpdatesCardConfig } from "../src/types";
import { fakeHass } from "./fixtures";

describe("groupKind", () => {
    it("is a list once there is one, an empty one too, and filters otherwise", () => {
        expect(groupKind({ entities: [] })).toBe("list");
        expect(groupKind({ areas: ["cabin"] })).toBe("filter");
        expect(groupKind({})).toBe("filter");
    });
});

describe("withFilters", () => {
    it("replaces the filters and keeps the name and what the form doesn't show", () => {
        const group = { name: "Home", integration: "esphome", areas: ["cabin"], reported_attribute: "at" };
        expect(withFilters(group, { ...group, integration: "", areas: [], exclude: ["update.a"] })).toEqual({
            name: "Home",
            exclude: ["update.a"],
            reported_attribute: "at",
        });
    });
});

describe("tidyEntity", () => {
    it("keeps only the fields its kind of row reads, and the age in days with the age attribute", () => {
        expect(tidyEntity({ entity: "binary_sensor.p", name: "", list_attribute: "list", reason_attribute: "why" })).toEqual({
            entity: "binary_sensor.p",
            reason_attribute: "why",
        });
        expect(tidyEntity({ entity: "sensor.c", age_days: 30, reported_attribute: "at" })).toEqual({
            entity: "sensor.c",
            reported_attribute: "at",
        });
        expect(tidyEntity({ entity: "update.u", age_attribute: "days", age_days: 30, list_attribute: "x" })).toEqual({
            entity: "update.u",
            age_attribute: "days",
            age_days: 30,
        });
    });

    it("keeps an entity not picked yet, so it holds its place in the list", () => {
        expect(tidyEntity({ entity: "", name: "", list_attribute: "list" })).toEqual({ entity: "" });
    });
});

describe("the group list", () => {
    afterEach(() => {
        document.body.innerHTML = "";
    });

    async function editor(config: Partial<UpdatesCardConfig>) {
        const element = new UpdatesCardEditor();
        element.hass = fakeHass([]);
        element.setConfig({ type: "custom:updates-card", ...config });
        let sent: UpdatesCardConfig | undefined;
        element.addEventListener("config-changed", (event) => (sent = (event as CustomEvent<{ config: UpdatesCardConfig }>).detail.config));
        document.body.append(element);
        await element.updateComplete;
        const click = async (selector: string, index = 0) => {
            element.shadowRoot!.querySelectorAll<HTMLElement>(selector)[index]!.click();
            await element.updateComplete;
        };
        return { element, click, sent: () => sent?.groups };
    }

    it("adds a group of the kind chosen, a list with an entity to pick", async () => {
        const { element, click, sent } = await editor({});
        await click(".editor-add");
        await click(".choice", 1);
        expect(sent()).toEqual([{ entities: [{ entity: "" }] }]);
        expect(element.shadowRoot!.querySelectorAll(".choice")).toHaveLength(0);
        expect(element.shadowRoot!.querySelectorAll(".nested .editor-item.open")).toHaveLength(1);
    });

    it("keeps a list emptied of its entities a list", async () => {
        const { click, sent } = await editor({ groups: [{ name: "Network", entities: ["update.a"] }] });
        await click(".editor-list:not(.nested) > .editor-item .editor-pick");
        await click(".nested .editor-act");
        expect(sent()).toEqual([{ name: "Network", entities: [] }]);
    });

    it("keeps the open group open as groups before it move and go", async () => {
        const { element, click, sent } = await editor({ groups: [{ name: "A" }, { name: "B", integration: "esphome" }] });
        const open = () => element.shadowRoot!.querySelector(".editor-list:not(.nested) > .editor-item.open b")?.textContent;
        await click(".editor-list:not(.nested) > .editor-item .editor-pick", 1);
        // The first group's arrow down.
        await click(".editor-list:not(.nested) > .editor-item:not(.open) .editor-act", 1);
        expect(sent()!.map((group) => group.name)).toEqual(["B", "A"]);
        expect(open()).toBe("B");
        await click(".editor-list:not(.nested) > .editor-item.open .editor-act", 2);
        expect(sent()).toEqual([{ name: "A" }]);
        expect(open()).toBeUndefined();
    });

    it("offers the integrations with update entities, found again when the registry changes", async () => {
        const { element, click } = await editor({ groups: [{ name: "A", integration: "esphome" }] });
        await click(".editor-list:not(.nested) > .editor-item .editor-pick");
        const offered = () => {
            const forms = [...element.shadowRoot!.querySelectorAll("ha-form")];
            const schema = forms.flatMap((form) => (form as unknown as { schema: Array<{ name: string; selector: unknown }> }).schema);
            const field = schema.find((entry) => entry.name === "integration")!;
            return (field.selector as { select: { options: Array<{ value: string }> } }).select.options.map((option) => option.value);
        };
        expect(offered()).toEqual([""]);
        element.hass = fakeHass([{ id: "update.plug", platform: "shelly" }]);
        await element.updateComplete;
        expect(offered()).toEqual(["", "shelly"]);
    });

    it("keeps the open group open when a group before it is removed", async () => {
        const { element, click, sent } = await editor({ groups: [{ name: "A" }, { name: "B", integration: "esphome" }] });
        await click(".editor-list:not(.nested) > .editor-item .editor-pick", 1);
        // The first group's remove button, the last of its actions.
        const acts = element.shadowRoot!.querySelectorAll(".editor-list:not(.nested) > .editor-item:not(.open) .editor-act");
        (acts[acts.length - 1] as HTMLElement).click();
        await element.updateComplete;
        expect(sent()!.map((group) => group.name)).toEqual(["B"]);
        expect(element.shadowRoot!.querySelector(".editor-list:not(.nested) > .editor-item.open b")?.textContent).toBe("B");
    });
});

describe("the settings outside the groups", () => {
    afterEach(() => {
        document.body.innerHTML = "";
    });

    it("leaves the defaults out and keeps an empty title and what is set in YAML only", async () => {
        const element = new UpdatesCardEditor();
        element.hass = fakeHass([]);
        const yaml = { type: "custom:updates-card", title: "", rows: 6, hide_scrollbar: true };
        element.setConfig({ ...yaml, when_quiet: "line", list_rows: 3 });
        const sent: UpdatesCardConfig[] = [];
        element.addEventListener("config-changed", (event) =>
            sent.push((event as CustomEvent<{ config: UpdatesCardConfig }>).detail.config),
        );
        document.body.append(element);
        await element.updateComplete;
        const forms = element.shadowRoot!.querySelectorAll("ha-form");
        const value = { ...yaml, when_quiet: "tiles", list_rows: 3 };
        forms[forms.length - 1].dispatchEvent(new CustomEvent("value-changed", { detail: { value } }));
        forms[forms.length - 1].dispatchEvent(
            new CustomEvent("value-changed", { detail: { value: { ...value, when_quiet: "groups", list_rows: 4 } } }),
        );
        expect(sent).toEqual([{ ...yaml, when_quiet: "tiles", list_rows: 3 }, yaml]);
    });
});

describe("the layout and read only", () => {
    afterEach(() => {
        document.body.innerHTML = "";
    });

    it("leaves out the title, when_quiet and list_rows for the line, and their defaults out of the YAML", async () => {
        const element = new UpdatesCardEditor();
        element.hass = fakeHass([]);
        element.setConfig({ type: "custom:updates-card", layout: "line", read_only: true });
        const sent: UpdatesCardConfig[] = [];
        element.addEventListener("config-changed", (event) =>
            sent.push((event as CustomEvent<{ config: UpdatesCardConfig }>).detail.config),
        );
        document.body.append(element);
        await element.updateComplete;
        const forms = [...element.shadowRoot!.querySelectorAll("ha-form")] as unknown as (HTMLElement & { schema: { name: string }[] })[];
        const fields = forms.flatMap((form) => form.schema.map((entry) => entry.name));
        expect(fields).toEqual(expect.arrayContaining(["layout", "read_only"]));
        // Read only, the card has no buttons, so no actions for them either.
        expect(
            fields.filter((name) =>
                ["title", "when_quiet", "list_rows", "install_action", "clear_action", "refresh_action"].includes(name),
            ),
        ).toEqual([]);

        const last = forms[forms.length - 1];
        last.dispatchEvent(
            new CustomEvent("value-changed", { detail: { value: { type: "custom:updates-card", layout: "line", read_only: false } } }),
        );
        forms[0].dispatchEvent(new CustomEvent("value-changed", { detail: { value: { layout: "full" } } }));
        expect(sent[0]).toEqual({ type: "custom:updates-card", layout: "line" });
        expect(sent[1].layout).toBeUndefined();
    });

    it.each([
        ["with a queue sensor", { queue_entity: "sensor.update_queue" }, true],
        ["without one", {}, false],
        ["on a read-only card", { queue_entity: "sensor.update_queue", read_only: true }, false],
    ])("offers the clearing action %s: %o", async (_case, extra, offered) => {
        const element = new UpdatesCardEditor();
        element.hass = fakeHass([]);
        element.setConfig({ type: "custom:updates-card", ...extra });
        document.body.append(element);
        await element.updateComplete;
        const forms = [...element.shadowRoot!.querySelectorAll("ha-form")] as unknown as { schema: { name: string }[] }[];
        expect(forms.some((form) => form.schema.some((entry) => entry.name === "clear_action"))).toBe(offered);
    });

    it("leaves an emptied queue sensor and its actions out of the YAML", async () => {
        const element = new UpdatesCardEditor();
        element.hass = fakeHass([]);
        const refresh_action = { action: "perform-action", perform_action: "script.check_devices" };
        const clear_action = { action: "perform-action", perform_action: "script.clear_update_queue" };
        element.setConfig({ type: "custom:updates-card", queue_entity: "sensor.update_queue", clear_action, refresh_action });
        let sent: UpdatesCardConfig | undefined;
        element.addEventListener("config-changed", (event) => (sent = (event as CustomEvent<{ config: UpdatesCardConfig }>).detail.config));
        document.body.append(element);
        await element.updateComplete;
        const form = [...element.shadowRoot!.querySelectorAll("ha-form")].at(-1)!;
        form.dispatchEvent(
            new CustomEvent("value-changed", {
                detail: { value: { queue_entity: "", clear_action: undefined, refresh_action: undefined } },
            }),
        );
        expect(Object.keys(sent!)).toEqual(["type"]);
    });
});

describe("the icon's settings", () => {
    afterEach(() => {
        document.body.innerHTML = "";
    });

    it("offer the picker for a custom icon and the colour while there is one, and leave the defaults out", async () => {
        const element = new UpdatesCardEditor();
        element.hass = fakeHass([]);
        element.setConfig({ type: "custom:updates-card" });
        let sent: UpdatesCardConfig | undefined;
        element.addEventListener("config-changed", (event) => (sent = (event as CustomEvent<{ config: UpdatesCardConfig }>).detail.config));
        document.body.append(element);
        await element.updateComplete;
        const form = element.shadowRoot!.querySelector("ha-form") as unknown as HTMLElement & { schema: { name: string }[]; data: object };
        const fields = () => form.schema.map((entry) => entry.name).filter((name) => name.startsWith("icon"));
        const set = async (value: object) => {
            form.dispatchEvent(new CustomEvent("value-changed", { detail: { value: { ...form.data, ...value } } }));
            await element.updateComplete;
            return sent;
        };
        expect(fields()).toEqual(["icon_mode", "icon_color"]);
        expect(await set({ icon_mode: "custom" })).toEqual({ type: "custom:updates-card", icon_mode: "custom" });
        expect(fields()).toEqual(["icon_mode", "icon"]);
        expect(await set({ icon: "mdi:chip" })).toEqual({ type: "custom:updates-card", icon_mode: "custom", icon: "mdi:chip" });
        expect(fields()).toEqual(["icon_mode", "icon", "icon_color"]);
        expect(await set({ icon_mode: "auto", icon_color: false })).toEqual({ type: "custom:updates-card", icon_color: false });
    });
});

describe("sending", () => {
    afterEach(() => {
        vi.useRealTimers();
        document.body.innerHTML = "";
    });

    async function typing() {
        const element = new UpdatesCardEditor();
        element.hass = fakeHass([]);
        element.setConfig({ type: "custom:updates-card", groups: [{ name: "A" }] });
        const sent: UpdatesCardConfig[] = [];
        element.addEventListener("config-changed", (event) =>
            sent.push((event as CustomEvent<{ config: UpdatesCardConfig }>).detail.config),
        );
        document.body.append(element);
        await element.updateComplete;
        element.shadowRoot!.querySelector<HTMLElement>(".editor-list:not(.nested) > .editor-item .editor-pick")!.click();
        await element.updateComplete;
        vi.useFakeTimers();
        element
            .shadowRoot!.querySelector(".editor-item-form ha-form")!
            .dispatchEvent(new CustomEvent("value-changed", { detail: { value: { group_name: "AB" } } }));
        return { element, sent: () => sent.map((config) => config.groups?.map((group) => group.name)) };
    }

    it("waits for typing to pause", async () => {
        const { sent } = await typing();
        vi.advanceTimersByTime(349);
        expect(sent()).toEqual([]);
        vi.advanceTimersByTime(1);
        expect(sent()).toEqual([["AB"]]);
    });

    it("goes when the field is left, once", async () => {
        const { element, sent } = await typing();
        element.dispatchEvent(new Event("focusout"));
        expect(sent()).toEqual([["AB"]]);
        vi.advanceTimersByTime(1000);
        expect(sent()).toEqual([["AB"]]);
    });

    it("goes with a choice made meanwhile, once", async () => {
        const { element, sent } = await typing();
        element.shadowRoot!.querySelector<HTMLElement>(".editor-add")!.click();
        await element.updateComplete;
        element.shadowRoot!.querySelector<HTMLElement>(".choice")!.click();
        expect(sent()).toEqual([["AB", undefined]]);
        vi.advanceTimersByTime(1000);
        expect(sent()).toEqual([["AB", undefined]]);
    });
});

describe("typedText", () => {
    it("lets only a change of text fields wait for typing to pause", () => {
        expect(typedText({ entity: "sensor.a", name: "We" }, { entity: "sensor.a", name: "W" })).toBe(true);
        expect(typedText({ entity: "sensor.b" }, { entity: "sensor.a" })).toBe(false);
        expect(typedText({ entity: "sensor.a", age_days: 3 }, { entity: "sensor.a" })).toBe(false);
        expect(typedText({ title: "Up" }, { title: "Up" })).toBe(false);
    });
});
