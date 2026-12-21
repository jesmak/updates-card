/**
 * The card's visual editor: the layout, the title and the icon, the groups each opening its own settings under it, the action that
 * updates everything, what the card shows while nothing waits, the list's greatest height and read only. The line leaves
 * out the title, what it shows while nothing waits and the list's height. The card's height in rows or pixels, for a view
 * with no layout tab, and hiding the scrollbar are set in YAML only.
 *
 * A group is either filters or a list of entities, chosen when it is added and only shown after that. A listed entity opens to
 * its name and the attributes its kind of row reads.
 */
import { LitElement, css, html, nothing } from "lit";
import { DEFAULT_LIST_ROWS, heightStyle } from "./list-size";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import {
    dropdown,
    editorList,
    editorListStyle,
    editorTools,
    helperOf,
    layoutField,
    listRowsField,
    Typing,
    typedOnly,
} from "./editor-parts";
import type { ItemRow } from "./editor-parts";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import type { EntityConfig, GroupConfig, UpdatesCardConfig } from "./types";
import { ICON_MODES, LAYOUTS, WHEN_QUIET, iconModeOf } from "./types";
import { ATTRIBUTES_BY_KIND, kindOf, normalizeConfig, updateIntegrations } from "./updates";

interface SchemaEntry {
    name: string;
}

/** Where a group's rows come from. */
export type GroupKind = "filter" | "list";

/** The domains a list can hold: update entities, sensors that count waiting updates and problem sensors. */
const ROW_DOMAINS = ["update", "sensor", "binary_sensor"];

const FILTER_KEYS = ["integration", "areas", "exclude_areas", "exclude", "names"] as const;

/** Text fields, whose changes wait for typing to pause. */
const TYPED = ["title", "name", "list_attribute", "reason_attribute", "age_attribute", "reported_attribute"];

const KIND_ICONS: Record<GroupKind, string> = { filter: "mdi:filter-outline", list: "mdi:format-list-bulleted" };

const empty = (value: unknown) =>
    value === undefined || value === null || String(value).trim() === "" || (Array.isArray(value) && value.length === 0);

/** An object with its empty fields left out. */
function tidy<T extends object>(value: T): T {
    return Object.fromEntries(Object.entries(value).filter(([, field]) => !empty(field))) as T;
}

/** A group is a list once it has one, an empty one too, and filters otherwise. */
export function groupKind(group: GroupConfig | undefined): GroupKind {
    return group?.entities !== undefined ? "list" : "filter";
}

/**
 * A listed entity with its empty fields left out, and the fields its kind of row doesn't read. The entity stays, empty
 * too, so one not picked yet keeps its place. `age_days` goes with `age_attribute`.
 */
export function tidyEntity(item: EntityConfig): EntityConfig {
    const kind = kindOf(item.entity ?? "");
    const allowed = new Set<string>(["name", ...(kind ? ATTRIBUTES_BY_KIND[kind] : [])]);
    const rest = tidy(Object.fromEntries(Object.entries(item).filter(([key]) => allowed.has(key)))) as Omit<EntityConfig, "entity">;
    if (!rest.age_attribute) {
        delete rest.age_days;
    }
    return { entity: item.entity ?? "", ...rest };
}

/** A group with its filters replaced, its name and anything the form doesn't show kept. */
export function withFilters(group: GroupConfig, value: GroupConfig): GroupConfig {
    const rest = { ...group };
    for (const key of FILTER_KEYS) delete rest[key];
    const names = (value.names ?? []).filter((entry) => entry?.entity || entry?.name);
    return { ...rest, ...tidy({ ...Object.fromEntries(FILTER_KEYS.map((key) => [key, value[key]])), names }) };
}

/** Whether only text fields were typed into, so the change can wait for typing to pause. */
export function typedText(after: object | undefined, before: object | undefined): boolean {
    return typedOnly(after, before, TYPED);
}

@customElement("updates-card-editor")
export class UpdatesCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: UpdatesCardConfig = { type: "custom:updates-card" };
    /** The group whose settings are open, one at a time. */
    @state() private openGroup?: number;
    /** The open group's listed entity whose settings are open. */
    @state() private openEntity?: number;
    /** Whether a new group's kind is being chosen. */
    @state() private choosing = false;
    private typing = new Typing(this, () => this.send());
    /** The integrations with update entities, found again only when the entity registry changes, not on every state change. */
    private integrations?: { entities: HomeAssistant["entities"]; found: string[] };

    public setConfig(config: UpdatesCardConfig): void {
        // An older configuration shows in today's shape, and is written so at the first change.
        this.config = normalizeConfig(config);
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        // The line has no title, and while nothing waits it says so in words, whatever when_quiet says.
        const line = this.config.layout === "line";
        const customIcon = iconModeOf(this.config) === "custom";
        return html`${this.form(
            [
                layoutField(LAYOUTS, (key) => this.text(key)),
                ...(line ? [] : [{ name: "title", selector: { text: {} } }]),
                dropdown("icon_mode", ICON_MODES, (key) => this.text(key)),
                ...(customIcon ? [{ name: "icon", selector: { icon: {} } }] : []),
                ...(customIcon && !this.config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }]),
            ],
            {
                layout: this.config.layout ?? LAYOUTS[0],
                title: this.config.title,
                icon_mode: iconModeOf(this.config),
                icon: this.config.icon,
                icon_color: this.config.icon_color ?? true,
            },
            (value) => this.setTop(value),
        )}
        ${this.groupList()}
        ${this.form(
            [
                ...(line ? [] : [dropdown("when_quiet", WHEN_QUIET, (key) => this.text(key))]),
                ...(line ? [] : listRowsField(heightStyle(this.config, "grid") !== "")),
                { name: "read_only", selector: { boolean: {} } },
                // A card with no buttons has nothing to update everything with.
                ...(this.config.read_only
                    ? []
                    : [{ name: "install_action", selector: { ui_action: { actions: ["perform-action", "navigate", "url"] } } }]),
                { name: "queue_entity", selector: { entity: { filter: { domain: "sensor" } } } },
                // Without a queue sensor the card clears its own rows, with nothing to set.
                ...(this.config.read_only || !this.config.queue_entity
                    ? []
                    : [{ name: "clear_action", selector: { ui_action: { actions: ["perform-action", "navigate", "url"] } } }]),
                ...(this.config.read_only
                    ? []
                    : [{ name: "refresh_action", selector: { ui_action: { actions: ["perform-action", "navigate", "url"] } } }]),
            ],
            {
                ...this.config,
                when_quiet: this.config.when_quiet ?? WHEN_QUIET[0],
                list_rows: this.config.list_rows ?? DEFAULT_LIST_ROWS,
            },
            (value) => this.setTop(value),
        )}`;
    }

    private form(schema: unknown[], data: object, changed: (value: Record<string, unknown>) => void): TemplateResult {
        return html`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
            .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
            @value-changed=${(event: CustomEvent<{ value: Record<string, unknown> }>) => {
                event.stopPropagation();
                changed(event.detail.value);
            }}
        ></ha-form>`;
    }

    /** The kind a group was added as, and the fields of that kind only. */
    private source(index: number): TemplateResult {
        const group = this.config.groups?.[index] ?? {};
        const kind = groupKind(group);
        const label = html`<div class="kind">
            <ha-icon icon=${KIND_ICONS[kind]}></ha-icon>
            <span class="text"><b>${this.text(`editor.kind_${kind}`)}</b><small>${this.text(`editor.kind_${kind}_helper`)}</small></span>
        </div>`;
        if (kind === "list") {
            return html`${label}${this.entityList(index)}`;
        }
        const fields = [
            {
                name: "integration",
                selector: {
                    select: {
                        mode: "dropdown",
                        options: [{ value: "", label: "–" }, ...this.integrationList().map((value) => ({ value, label: value }))],
                    },
                },
            },
            { name: "areas", selector: { area: { multiple: true } } },
            { name: "exclude_areas", selector: { area: { multiple: true } } },
            { name: "exclude", selector: { entity: { multiple: true, filter: { domain: "update" } } } },
            {
                name: "names",
                selector: {
                    object: {
                        multiple: true,
                        label_field: "name",
                        fields: {
                            entity: {
                                label: this.text("editor.names_entity"),
                                required: true,
                                selector: { entity: { filter: { domain: "update" } } },
                            },
                            name: { label: this.text("editor.names_name"), required: true, selector: { text: {} } },
                        },
                    },
                },
            },
        ];
        return html`${label}${this.form(fields, { integration: "", ...group }, (value) => this.setGroup(index, withFilters(group, value)))}`;
    }

    private integrationList(): string[] {
        const hass = this.hass as HomeAssistant;
        if (this.integrations?.entities !== hass.entities) {
            this.integrations = { entities: hass.entities, found: updateIntegrations(hass) };
        }
        return this.integrations!.found;
    }

    /** The groups, each a row that opens its settings under it, and the kinds to choose from while one is being added. */
    private groupList(): TemplateResult {
        const groups = this.config.groups ?? [];
        const row = (group: GroupConfig, index: number): ItemRow => ({
            icon: KIND_ICONS[groupKind(group)],
            title: this.groupName(group, index),
            sub: this.groupSummary(index),
            open: this.openGroup === index,
            toggle: () => this.toggleGroup(index),
            tools: editorTools(
                index,
                groups.length,
                this.toolTexts(),
                (by) => this.moveGroup(index, by),
                () => this.removeGroup(index),
            ),
            form: () =>
                html`${this.form([{ name: "group_name", selector: { text: {} } }], { group_name: group.name }, (value) =>
                    this.setGroupName(index, value.group_name as string | undefined),
                )}
                ${this.source(index)}`,
        });
        const choices = this.choosing
            ? html`<div class="choices">
                  ${(["filter", "list"] as const).map(
                      (kind) =>
                          html`<button class="choice" @click=${() => this.addGroup(kind)}>
                              <ha-icon icon=${KIND_ICONS[kind]}></ha-icon>
                              <span class="text"
                                  ><b>${this.text(`editor.kind_${kind}`)}</b><small>${this.text(`editor.kind_${kind}_helper`)}</small></span
                              >
                          </button>`,
                  )}
              </div>`
            : nothing;
        return editorList(
            groups.map(row),
            {
                heading: this.text("editor.groups"),
                none: this.text("editor.groups_none"),
                add: this.text(this.choosing ? "editor.group_cancel" : "editor.group_add"),
            },
            () => (this.choosing = !this.choosing),
            { adding: this.choosing, after: choices },
        );
    }

    private toolTexts() {
        return { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") };
    }

    private groupName(group: GroupConfig, index: number): string {
        return group.name || this.text("editor.group_unnamed").replace("{number}", String(index + 1));
    }

    /** What a group holds, in a few words: its filters, or how many entities it lists. */
    private groupSummary(index: number): string {
        const group = this.config.groups?.[index] ?? {};
        if (groupKind(group) === "list") {
            const count = (group.entities ?? []).length;
            return this.text(count === 1 ? "editor.entities_one" : "editor.entities_other").replace("{count}", String(count));
        }
        const count = (key: string, list: string[] | undefined) =>
            list?.length ? this.text(`editor.${key}_${list.length === 1 ? "one" : "other"}`).replace("{count}", String(list.length)) : "";
        const parts = [
            group.integration ?? "",
            count("summary_areas", group.areas),
            count("summary_exclude_areas", group.exclude_areas),
        ].filter(Boolean);
        return parts.length ? parts.join(" · ") : this.text("editor.summary_all");
    }

    /** A group's listed entities, each a row that opens its settings under it. A list's rows are sorted by name, so they have no order to move. */
    private entityList(group: number): TemplateResult {
        const row = (item: EntityConfig, index: number): ItemRow => {
            const open = this.openEntity === index;
            const state = item.entity ? this.hass?.states[item.entity] : undefined;
            const title = item.name || (state?.attributes.friendly_name as string | undefined) || item.entity;
            return {
                icon: this.entityIcon(item.entity),
                title: title || this.text("editor.entity_new"),
                sub: item.entity,
                open,
                toggle: () => (this.openEntity = open ? undefined : index),
                tools: html`<button class="editor-act" title=${this.text("editor.remove")} @click=${() => this.removeEntity(group, index)}>
                    <ha-icon icon="mdi:delete-outline"></ha-icon>
                </button>`,
                form: () => this.entityForm(group, index),
            };
        };
        return editorList(
            this.listOf(group).map(row),
            { heading: this.text("editor.entities"), none: this.text("editor.entities_none"), add: this.text("editor.entity_add") },
            () => this.addEntity(group),
            { nested: true },
        );
    }

    private entityIcon(entity: string): string {
        const kind = kindOf(entity);
        return kind === "count" ? "mdi:counter" : kind === "problem" ? "mdi:alert-circle-outline" : "mdi:package-up";
    }

    /** A listed entity's name and the attributes its kind of row reads, `age_days` once `age_attribute` is set. */
    private entityForm(group: number, index: number): TemplateResult {
        const item = this.listOf(group)[index] ?? { entity: "" };
        const kind = kindOf(item.entity);
        const attributes = (kind ? ATTRIBUTES_BY_KIND[kind] : []).filter((name) => name !== "age_days" || item.age_attribute);
        const schema = [
            { name: "entity", required: true, selector: { entity: { filter: { domain: ROW_DOMAINS } } } },
            ...(item.entity ? [{ name: "entity_name", selector: { text: {} } }] : []),
            ...attributes.map((name) => ({ name, selector: name === "age_days" ? { number: { min: 1, mode: "box" } } : { text: {} } })),
        ];
        return this.form(schema, { ...item, entity_name: item.name }, (value) => {
            const { entity_name: name, ...rest } = value;
            this.setEntity(group, index, { ...rest, name } as EntityConfig);
        });
    }

    private listOf(group: number): EntityConfig[] {
        return (this.config.groups?.[group]?.entities ?? []).map((item) => (typeof item === "string" ? { entity: item } : item));
    }

    private setGroup(index: number, group: GroupConfig, typed = false): void {
        this.commit({ ...this.config, groups: (this.config.groups ?? []).map((old, i) => (i === index ? group : old)) }, typed);
    }

    private setEntities(group: number, entities: EntityConfig[], typed = false): void {
        this.setGroup(group, { ...this.config.groups?.[group], entities }, typed);
    }

    private setEntity(group: number, index: number, value: EntityConfig): void {
        const items = this.listOf(group);
        const before = items[index];
        items[index] = tidyEntity(value);
        this.setEntities(group, items, typedText(items[index], before));
    }

    private removeEntity(group: number, index: number): void {
        if (this.openEntity === index) this.openEntity = undefined;
        else if (this.openEntity !== undefined && this.openEntity > index) this.openEntity -= 1;
        this.setEntities(
            group,
            this.listOf(group).filter((_, i) => i !== index),
        );
    }

    private addEntity(group: number): void {
        const items = [...this.listOf(group), { entity: "" }];
        this.openEntity = items.length - 1;
        this.setEntities(group, items);
    }

    private toggleGroup(index: number): void {
        this.openGroup = this.openGroup === index ? undefined : index;
        this.openEntity = undefined;
    }

    private setGroupName(index: number, name: string | undefined): void {
        const rest = { ...this.config.groups?.[index] };
        delete rest.name;
        this.setGroup(index, name?.trim() ? { name, ...rest } : rest, true);
    }

    private moveGroup(index: number, by: number): void {
        const groups = [...(this.config.groups ?? [])];
        const target = index + by;
        if (target < 0 || target >= groups.length) return;
        [groups[index], groups[target]] = [groups[target]!, groups[index]!];
        if (this.openGroup === index) this.openGroup = target;
        else if (this.openGroup === target) this.openGroup = index;
        this.commit({ ...this.config, groups });
    }

    private removeGroup(index: number): void {
        const groups = (this.config.groups ?? []).filter((_, i) => i !== index);
        if (this.openGroup === index) {
            this.openGroup = undefined;
            this.openEntity = undefined;
        } else if (this.openGroup !== undefined && this.openGroup > index) {
            this.openGroup -= 1;
        }
        this.commit({ ...this.config, groups });
    }

    /** A new group opens, and a list starts with one entity to pick. */
    private addGroup(kind: GroupKind): void {
        const groups = [...(this.config.groups ?? []), kind === "list" ? { entities: [{ entity: "" }] } : {}];
        this.choosing = false;
        this.openGroup = groups.length - 1;
        this.openEntity = kind === "list" ? 0 : undefined;
        this.commit({ ...this.config, groups });
    }

    /** The title and the settings below the groups. The forms fill in defaults, which the configuration leaves out. */
    private setTop(value: Record<string, unknown>): void {
        const config = { ...this.config, ...value } as UpdatesCardConfig;
        this.commit(config, typedText({ title: config.title }, { title: this.config.title }));
    }

    /** Tidies a configuration and hands it to Home Assistant. */
    private commit(value: UpdatesCardConfig, typed = false): void {
        const config = { ...value };
        // A cleared title is unset, which brings the default back. A space is kept, as it is the way to have none.
        if (config.title == null) delete config.title;
        for (const key of ["groups", "install_action", "clear_action", "refresh_action"] as const) {
            if (empty(config[key])) delete config[key];
        }
        // The defaults are left out of the YAML.
        if (config.when_quiet === WHEN_QUIET[0]) delete config.when_quiet;
        if (config.layout === LAYOUTS[0]) delete config.layout;
        if (!config.read_only) delete config.read_only;
        if (!config.queue_entity) delete config.queue_entity;
        // A custom icon left empty is no icon, so the mode is kept whenever it is custom. Automatic is the default, and has no icon.
        if (config.icon_mode === ICON_MODES[0]) {
            delete config.icon_mode;
            delete config.icon;
        }
        if (!config.icon) delete config.icon;
        if (config.icon_color !== false) delete config.icon_color;
        if (config.list_rows == null || config.list_rows === DEFAULT_LIST_ROWS) delete config.list_rows;
        this.config = config;
        this.typing.changed(typed);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private helper(name: string): string | undefined {
        return helperOf((key) => this.text(key), name, this.text("common.title"));
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static styles = [
        editorListStyle,
        css`
            .kind,
            .choice {
                display: flex;
                align-items: center;
                gap: 10px;
                --mdc-icon-size: 20px;
            }
            .kind {
                margin: 12px 0;
                color: var(--secondary-text-color);
            }
            .choices {
                display: flex;
                flex-direction: column;
                gap: 6px;
                margin-top: 6px;
            }
            .choice {
                font: inherit;
                color: inherit;
                background: none;
                cursor: pointer;
                padding: 10px 12px;
                text-align: left;
                border: 1px solid var(--divider-color);
                border-radius: 8px;
            }
            .text {
                flex: 1;
                min-width: 0;
                display: flex;
                flex-direction: column;
            }
            .text b {
                font-weight: 500;
            }
            .text small {
                color: var(--secondary-text-color);
                font-size: 12px;
            }
            @media (hover: hover) {
                .choice:hover {
                    border-color: var(--secondary-text-color);
                }
            }
        `,
    ];
}

declare global {
    interface HTMLElementTagNameMap {
        "updates-card-editor": UpdatesCardEditor;
    }
}
