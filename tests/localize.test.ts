import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { LANGUAGE_CODES, translate } from "../src/localize/localize";
import { ICON_MODES, LAYOUTS, WHEN_QUIET } from "../src/types";

// The tests run from the repository root.
const FOLDER = join(process.cwd(), "src", "localize", "languages");

function keys(table: Record<string, unknown>, prefix = ""): string[] {
    return Object.entries(table).flatMap(([key, value]) =>
        value !== null && typeof value === "object" ? keys(value as Record<string, unknown>, `${prefix}${key}.`) : [`${prefix}${key}`],
    );
}

function language(code: string): Record<string, unknown> {
    return JSON.parse(readFileSync(join(FOLDER, `${code}.json`), "utf8"));
}

describe("languages", () => {
    it("are every JSON file in the languages folder", () => {
        const files = readdirSync(FOLDER)
            .filter((file) => file.endsWith(".json"))
            .map((file) => file.replace(/\.json$/, "").toLowerCase())
            .sort();
        expect(LANGUAGE_CODES).toEqual(files);
        expect(LANGUAGE_CODES).toContain("en");
    });

    it.each(LANGUAGE_CODES.filter((code) => code !== "en"))("%s has the same keys as English, no more and no fewer", (code) => {
        expect(keys(language(code)).sort()).toEqual(keys(language("en")).sort());
    });

    it("have every key the code names", () => {
        const english = keys(language("en"));
        const source = join(process.cwd(), "src");
        const named = readdirSync(source)
            .filter((file) => file.endsWith(".ts"))
            .flatMap((file) => [
                ...readFileSync(join(source, file), "utf8").matchAll(/"((?:common|editor|line|status|tile)\.[a-z_0-9]+)"/g),
            ])
            .map((match) => match[1]);
        expect(named.length).toBeGreaterThan(20);
        // A count's key is named without its plural ending.
        // The editor's choices are put together from their values.
        named.push(
            ...LAYOUTS.map((layout) => `editor.layout_${layout}`),
            ...WHEN_QUIET.map((mode) => `editor.when_quiet_${mode}`),
            ...ICON_MODES.map((mode) => `editor.icon_mode_${mode}`),
        );
        const missing = [...new Set(named)].filter((key) => !english.includes(key) && !english.includes(`${key}_other`));
        expect(missing).toEqual([]);
    });

    it("fall back to English for a language the card lacks, and to the key for a text nobody has", () => {
        expect(translate("fi", "common.name")).toBe("Päivityskortti");
        expect(translate("xx", "common.name")).toBe(translate("en", "common.name"));
        expect(translate("fi-FI", "common.name")).toBe("Päivityskortti");
        expect(translate("fi_FI", "common.name")).toBe("Päivityskortti");
        expect(translate("xx-YY", "common.name")).toBe(translate("en", "common.name"));
        expect(translate("fi", "no.such.key")).toBe("no.such.key");
    });
});
