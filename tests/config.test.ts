import { describe, expect, it } from "vitest";

import type { UpdatesCardConfig } from "../src/types";
import { groupConfigs, groupsOf, normalizeConfig } from "../src/updates";
import { fakeHass } from "./fixtures";

const TYPE = "custom:updates-card";

describe("normalizeConfig", () => {
    it("gives a listed entity its name and the attributes its row reads, and drops what a list ignored", () => {
        const config: UpdatesCardConfig = {
            type: TYPE,
            groups: [
                {
                    name: "Servers",
                    integration: "mqtt",
                    areas: ["attic"],
                    entities: ["update.web_os", "sensor.web_packages", "binary_sensor.web_problem", "sensor.gone"],
                    exclude: ["sensor.gone"],
                    list_attribute: "list",
                    reason_attribute: "reasons",
                    age_attribute: "oldest_days",
                    age_days: 30,
                    reported_attribute: "reported",
                },
            ],
            names: [
                { entity: "update.web_os", name: "Web OS" },
                { entity: "update.elsewhere", name: "Elsewhere" },
            ],
        };
        expect(normalizeConfig(config)).toEqual({
            type: TYPE,
            groups: [
                {
                    name: "Servers",
                    entities: [
                        {
                            entity: "update.web_os",
                            name: "Web OS",
                            age_attribute: "oldest_days",
                            age_days: 30,
                            reported_attribute: "reported",
                        },
                        {
                            entity: "sensor.web_packages",
                            list_attribute: "list",
                            age_attribute: "oldest_days",
                            age_days: 30,
                            reported_attribute: "reported",
                        },
                        { entity: "binary_sensor.web_problem", reason_attribute: "reasons", reported_attribute: "reported" },
                    ],
                },
            ],
        });
    });

    it("changes nothing the second time", () => {
        const config: UpdatesCardConfig = {
            type: TYPE,
            groups: [
                { integration: "mqtt", entities: ["sensor.a", "update.b"], exclude: ["update.b"], list_attribute: "list" },
                { areas: ["attic"] },
            ],
            names: [{ entity: "sensor.a", name: "A" }],
        };
        expect(normalizeConfig(normalizeConfig(config))).toEqual(normalizeConfig(config));
    });

    it("keeps the place of a listed item without an entity", () => {
        const config = { type: TYPE, groups: [{ entities: [{ name: "X" }] }] } as unknown as UpdatesCardConfig;
        expect(normalizeConfig(config).groups).toEqual([{ entities: [{ entity: "", name: "X" }] }]);
    });

    it("lets an entity's own name and attributes win over the old shared ones", () => {
        const config: UpdatesCardConfig = {
            type: TYPE,
            groups: [{ entities: [{ entity: "sensor.a", name: "Mine", list_attribute: "own" }], list_attribute: "shared" }],
            names: [{ entity: "sensor.a", name: "Old" }],
        };
        expect(normalizeConfig(config)).toEqual({
            type: TYPE,
            groups: [{ entities: [{ entity: "sensor.a", name: "Mine", list_attribute: "own" }] }],
        });
    });

    it("gives the old names to a group of filters, and without groups to one of every update entity", () => {
        const names = [{ entity: "update.a", name: "A" }];
        expect(normalizeConfig({ type: TYPE, names })).toEqual({ type: TYPE, groups: [{ names }] });
        expect(normalizeConfig({ type: TYPE, names, groups: [{ integration: "esphome" }] }).groups).toEqual([
            { integration: "esphome", names },
        ]);
    });

    it("leaves a configuration already in shape as it is, an empty list too", () => {
        const config: UpdatesCardConfig = {
            type: TYPE,
            title: "Firmware",
            groups: [
                { name: "Home", integration: "esphome", exclude_areas: ["cabin"], names: [{ entity: "update.a", name: "A" }] },
                { entities: [{ entity: "update.router", name: "Router" }] },
                { name: "Empty", entities: [] },
            ],
        };
        expect(normalizeConfig(config)).toEqual(config);
        expect(normalizeConfig({ type: TYPE })).toEqual({ type: TYPE });
    });
});

describe("groupConfigs", () => {
    it("holds every update entity without groups", () => {
        expect(groupConfigs({ type: TYPE })).toEqual([{}]);
    });
});

describe("names", () => {
    const hass = fakeHass(
        ["a", "b", "c"].map((id) => ({ id: `update.${id}`, device: id, platform: "esphome", state: "off", installed: "1", latest: "1" })),
        ["a", "b", "c"].map((id) => ({ id, name: id.toUpperCase() })),
    );

    it("come from the entity, then its group, then the old names of the whole card", () => {
        const config: UpdatesCardConfig = {
            type: TYPE,
            names: [
                { entity: "update.a", name: "Card A" },
                { entity: "update.b", name: "Card B" },
                { entity: "update.c", name: "Card C" },
            ],
            groups: [
                { name: "Filter", integration: "esphome", names: [{ entity: "update.b", name: "Group B" }] },
                { name: "List", entities: [{ entity: "update.a", name: "Own A" }, "update.c"] },
            ],
        };
        const [filter, list] = groupsOf(hass, normalizeConfig(config), "en");
        expect(filter!.rows.map((row) => row.name)).toEqual(["Card A", "Card C", "Group B"]);
        expect(list!.rows.map((row) => row.name)).toEqual(["Card C", "Own A"]);
    });
});
