/**
 * The card's visual editor: the layout and the title, the groups each opening its own settings under it, the action that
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

import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import type { EntityConfig, GroupConfig, UpdatesCardConfig } from "./types";
import { LAYOUTS, WHEN_QUIET } from "./types";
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

/** How long typing pauses before the change goes to Home Assistant. */
const TYPING_MS = 350;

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

/**
 * Whether the only fields that differ between two versions of an object are text fields typed into, so the change can
 * wait for typing to pause. A choice from a list or a picker goes at once.
 */
export function typedOnly(after: object | undefined, before: object | undefined): boolean {
    const a = (after ?? {}) as Record<string, unknown>;
    const b = (before ?? {}) as Record<string, unknown>;
    const changed = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((key) => JSON.stringify(a[key]) !== JSON.stringify(b[key]));
    return changed.length > 0 && changed.every((key) => TYPED.includes(key));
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
    /** A typed change waiting to go to Home Assistant, so the card isn't rebuilt on every key. */
    private pending?: number;

    constructor() {
        super();
        // Leaving a text field sends what was typed in it, before a click on the dialog's save button lands. An event sent
        // once the editor has left the page would reach nobody.
        this.addEventListener("focusout", () => {
            if (this.pending !== undefined) this.send();
        });
    }

    public setConfig(config: UpdatesCardConfig): void {
        // An older configuration shows in today's shape, and is written so at the first change.
        this.config = normalizeConfig(config);
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        // The line has no title, and while nothing waits it says so in words, whatever when_quiet says.
        const line = this.config.layout === "line";
        return html`${this.form(
            [
                {
                    name: "layout",
                    required: true,
                    selector: {
                        select: {
                            mode: "dropdown",
                            options: LAYOUTS.map((value) => ({ value, label: this.text(`editor.layout_${value}`) })),
                        },
                    },
                },
                ...(line ? [] : [{ name: "title", selector: { text: {} } }]),
            ],
            { layout: this.config.layout ?? LAYOUTS[0], title: this.config.title },
            (value) =>
                this.setTop({
                    layout: value.layout as UpdatesCardConfig["layout"],
                    ...(line ? {} : { title: value.title as string | undefined }),
                }),
        )}
        ${this.groupList()}
        ${this.form(
            [
                { name: "install_action", selector: { ui_action: { actions: ["perform-action", "navigate", "url"] } } },
                ...(line
                    ? []
                    : [
                          {
                              name: "when_quiet",
                              required: true,
                              selector: {
                                  select: {
                                      mode: "dropdown",
                                      options: WHEN_QUIET.map((value) => ({ value, label: this.text(`editor.when_quiet_${value}`) })),
                                  },
                              },
                          },
                      ]),
                // Held to a height, by the layout tab's rows or its own, the card gives its list the room there is.
                ...(line || heightStyle(this.config, "grid")
                    ? []
                    : [{ name: "list_rows", selector: { number: { min: 1, max: 20, mode: "box" } } }]),
                { name: "read_only", selector: { boolean: {} } },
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
                        options: [{ value: "", label: "–" }, ...updateIntegrations(this.hass!).map((value) => ({ value, label: value }))],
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

    /** The groups, each a row that opens its settings under it. */
    private groupList(): TemplateResult {
        const groups = this.config.groups ?? [];
        const row = (group: GroupConfig, index: number) => {
            const open = this.openGroup === index;
            return html`<div class="item ${open ? "open" : ""}">
                    <button class="pick" @click=${() => this.toggleGroup(index)}>
                        <span class="icon"><ha-icon icon=${KIND_ICONS[groupKind(group)]}></ha-icon></span>
                        <span class="text"><b>${this.groupName(group, index)}</b><small>${this.groupSummary(index)}</small></span>
                        <ha-icon class="chev" icon=${open ? "mdi:chevron-down" : "mdi:chevron-right"}></ha-icon>
                    </button>
                    ${this.tools(
                        index,
                        groups.length,
                        (by) => this.moveGroup(index, by),
                        () => this.removeGroup(index),
                    )}
                </div>
                ${
                    open
                        ? html`<div class="item-form">
                              ${this.form([{ name: "group_name", selector: { text: {} } }], { group_name: group.name }, (value) =>
                                  this.setGroupName(index, value.group_name as string | undefined),
                              )}
                              ${this.source(index)}
                          </div>`
                        : nothing
                }`;
        };
        return html`<div class="section">
            <div class="heading">${this.text("editor.groups")}<span>${groups.length}</span></div>
            ${groups.length ? groups.map(row) : html`<div class="none">${this.text("editor.groups_none")}</div>`}
            <button class="add" aria-expanded=${this.choosing ? "true" : "false"} @click=${() => (this.choosing = !this.choosing)}>
                <ha-icon icon=${this.choosing ? "mdi:close" : "mdi:plus"}></ha-icon
                >${this.text(this.choosing ? "editor.group_cancel" : "editor.group_add")}
            </button>
            ${
                this.choosing
                    ? html`<div class="choices">
                          ${(["filter", "list"] as const).map(
                              (kind) =>
                                  html`<button class="choice" @click=${() => this.addGroup(kind)}>
                                      <ha-icon icon=${KIND_ICONS[kind]}></ha-icon>
                                      <span class="text"
                                          ><b>${this.text(`editor.kind_${kind}`)}</b
                                          ><small>${this.text(`editor.kind_${kind}_helper`)}</small></span
                                      >
                                  </button>`,
                          )}
                      </div>`
                    : nothing
            }
        </div>`;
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

    /** A group's listed entities, each a row that opens its settings under it. */
    private entityList(group: number): TemplateResult {
        const items = this.listOf(group);
        const row = (item: EntityConfig, index: number) => {
            const open = this.openEntity === index;
            const state = item.entity ? this.hass?.states[item.entity] : undefined;
            const title = item.name || (state?.attributes.friendly_name as string | undefined) || item.entity;
            return html`<div class="entity ${open ? "open" : ""}">
                    <button class="pick" @click=${() => (this.openEntity = open ? undefined : index)}>
                        <span class="icon"><ha-icon icon=${this.entityIcon(item.entity)}></ha-icon></span>
                        <span class="text"><b>${title || this.text("editor.entity_new")}</b><small>${item.entity}</small></span>
                    </button>
                    <button class="act" title=${this.text("editor.remove")} @click=${() => this.removeEntity(group, index)}>
                        <ha-icon icon="mdi:delete-outline"></ha-icon>
                    </button>
                </div>
                ${open ? html`<div class="entity-form">${this.entityForm(group, index)}</div>` : nothing}`;
        };
        return html`<div class="entities">
            <div class="heading">${this.text("editor.entities")}<span>${items.length}</span></div>
            ${items.length ? items.map(row) : html`<div class="none">${this.text("editor.entities_none")}</div>`}
            <button class="add" @click=${() => this.addEntity(group)}>
                <ha-icon icon="mdi:plus"></ha-icon>${this.text("editor.entity_add")}
            </button>
        </div>`;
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

    /** Buttons to move a group up or down and to remove it. A list's rows are sorted by name, so its entities have none to move. */
    private tools(index: number, count: number, move: (by: number) => void, remove: () => void): TemplateResult {
        return html`<button class="act" title=${this.text("editor.move_up")} ?disabled=${index === 0} @click=${() => move(-1)}>
                <ha-icon icon="mdi:arrow-up"></ha-icon>
            </button>
            <button class="act" title=${this.text("editor.move_down")} ?disabled=${index === count - 1} @click=${() => move(1)}>
                <ha-icon icon="mdi:arrow-down"></ha-icon>
            </button>
            <button class="act" title=${this.text("editor.remove")} @click=${remove}>
                <ha-icon icon="mdi:delete-outline"></ha-icon>
            </button>`;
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
        this.setEntities(group, items, typedOnly(items[index], before));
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
        this.commit(config, typedOnly({ title: config.title }, { title: this.config.title }));
    }

    /** Tidies a configuration and hands it to Home Assistant. */
    private commit(value: UpdatesCardConfig, typed = false): void {
        const config = { ...value };
        // An empty title is kept, as it hides the title. Only a title never set is left out.
        if (config.title == null) delete config.title;
        for (const key of ["groups", "install_action"] as const) {
            if (empty(config[key])) delete config[key];
        }
        // The defaults are left out of the YAML.
        if (config.when_quiet === WHEN_QUIET[0]) delete config.when_quiet;
        if (config.layout === LAYOUTS[0]) delete config.layout;
        if (!config.read_only) delete config.read_only;
        if (config.list_rows == null || config.list_rows === DEFAULT_LIST_ROWS) delete config.list_rows;
        this.config = config;
        // A typed change goes once typing pauses, a click at once, along with anything typed before it.
        window.clearTimeout(this.pending);
        if (typed) this.pending = window.setTimeout(() => this.send(), TYPING_MS);
        else this.send();
    }

    private send(): void {
        window.clearTimeout(this.pending);
        this.pending = undefined;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private helper(name: string): string | undefined {
        const key = `editor.${name}_helper`;
        const helper = translate(this.language(), key);
        return helper === key ? undefined : helper;
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static styles = css`
        .section {
            margin: 16px 0;
        }
        .heading {
            display: flex;
            justify-content: space-between;
            font-weight: 500;
            margin-bottom: 6px;
        }
        .heading span,
        .none {
            color: var(--secondary-text-color);
            font-weight: 400;
        }
        .item,
        .entity {
            display: flex;
            align-items: center;
            border-radius: 8px;
        }
        .item.open {
            background: var(--secondary-background-color);
            border-radius: 8px 8px 0 0;
        }
        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            cursor: pointer;
        }
        button:disabled {
            cursor: default;
            opacity: 0.35;
        }
        .pick {
            flex: 1;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 6px;
            text-align: left;
            border-radius: 8px;
        }
        .item:not(.open) .pick:hover {
            background: var(--secondary-background-color);
        }
        .icon {
            flex: none;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            background: var(--secondary-background-color);
            color: var(--state-icon-color);
            --mdc-icon-size: 18px;
            line-height: 0;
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
        .text b,
        .text small {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .text small {
            color: var(--secondary-text-color);
            font-size: 12px;
        }
        .chev,
        .act {
            color: var(--secondary-text-color);
        }
        .act {
            flex: none;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            --mdc-icon-size: 20px;
        }
        .act:not(:disabled):hover {
            background: var(--secondary-background-color);
            color: var(--primary-text-color);
        }
        .item-form {
            background: var(--secondary-background-color);
            border-radius: 0 0 8px 8px;
            padding: 4px 12px 12px;
            margin-bottom: 6px;
        }
        .entities {
            margin: 12px 0 4px;
        }
        .entity .pick {
            padding: 4px;
        }
        .entity.open {
            background: var(--secondary-background-color);
            border-radius: 8px 8px 0 0;
        }
        .item-form .entity.open,
        .item-form .entity:not(.open) .pick:hover,
        .item-form .entity .icon,
        .item-form .entity-form {
            background: var(--card-background-color);
        }
        .item-form .act:not(:disabled):hover {
            background: var(--card-background-color);
        }
        .entity-form {
            background: var(--secondary-background-color);
            border-radius: 0 0 8px 8px;
            padding: 4px 8px;
            margin-bottom: 6px;
        }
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
            padding: 10px 12px;
            text-align: left;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
        }
        .choice:hover {
            background: var(--secondary-background-color);
        }
        .kind .text small,
        .choice .text small {
            white-space: normal;
        }
        .add {
            display: flex;
            align-items: center;
            gap: 6px;
            margin-top: 6px;
            padding: 6px 8px;
            color: var(--primary-color);
            border-radius: 8px;
            --mdc-icon-size: 20px;
        }
        .add:hover {
            background: var(--secondary-background-color);
        }
    `;
}

declare global {
    interface HTMLElementTagNameMap {
        "updates-card-editor": UpdatesCardEditor;
    }
}
