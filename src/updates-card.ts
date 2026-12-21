/**
 * A dashboard card for Home Assistant's update entities, in groups. With nothing waiting, it says so in its header, and
 * each group has a row that opens to its entities. With updates waiting, each group shows only those, and waiting rows that update
 * the same software to the same version fold into one summary row. A group may also list sensors that count waiting
 * updates, such as a host's packages, and problem sensors, which show only while on.
 *
 * A row's button installs that row alone, one at a time. Installing everything is left to an action of the user's own,
 * such as a script that installs one device after another. While such a script runs, the card follows it, hides the
 * rows' buttons so that nothing installs alongside it, and offers to stop it.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { CARD_VERSION, DONE_KEEP } from "./const";
import { ScrollFade, fadeStyles } from "./fade";
import "./editor";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { idsInfo, lineRest, lookHeader, lookLine, lookMessage, lookScroll, markBar, measureLine, problem, revealIn } from "./look";
import type { LineFit, LinePart } from "./look";
import {
    cardSize,
    filledHeights,
    gridRows,
    heightStyle,
    listHeight,
    removedOptions,
    rowsHeight,
    validHeight,
    validListRows,
    validRows,
    wholeRows,
} from "./list-size";
import { ICON_MODES, LAYOUTS, WHEN_QUIET, iconModeOf } from "./types";
import type { ActionConfig, Bunch, Group, Row, UpdatesCardConfig } from "./types";
import {
    bunchesOf,
    groupsOf,
    isDown,
    listedEntities,
    normalizeConfig,
    queueInstalls,
    queueOf,
    scriptOf,
    startOf,
    statusOf,
} from "./updates";
import type { Install, Status } from "./updates";

/** The formatters of how long ago, one per language, as making one costs far more than using it. */
const relativeFormats = new Map<string, Intl.RelativeTimeFormat>();

console.info(
    `%c  UPDATES-CARD \n%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "updates-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/updates-card",
    preview: true,
});

const px = (value: string) => parseFloat(value) || 0;

/** A run's rows it is past, done or failed, as many as its bar shows coloured. */
const handled = (runs: Install[]) => runs.filter((i) => i.doneAt !== undefined || i.queued === "failed").length;

/**
 * Room for a measure read in fractions of a pixel, so a text exactly as wide as its room still fits. Smaller than the
 * 1/64 px a browser lays out in.
 */
const SLACK_PX = 0.01;

/**
 * The least rows the card can be held to. At the narrowest the card's columns give, they fit the header, the status
 * line, a group's header, one waiting row with its name and versions wrapped, and the line of those up to date.
 */
const MIN_ROWS = 5;

/** The room between the list and the line under it, as in the styles. */
const LIST_END_PX = 8;

/** Under this width the card's padding is 12 px, and what goes with it tightens. */
const NARROW_PX = 400;

/** How much taller a part gets once its folds have slid open or shut: nothing while none is sliding. */
function slideLeft(part: HTMLElement): number {
    return [...part.querySelectorAll<HTMLElement>(".fold")]
        .filter((fold) => !fold.parentElement?.closest(".fold:not(.open)"))
        .reduce((sum, fold) => {
            const full = fold.classList.contains("open") ? (fold.firstElementChild?.scrollHeight ?? 0) : 0;
            return sum + full - fold.getBoundingClientRect().height;
        }, 0);
}

type HeaderState = "current" | "unreachable" | "pending" | "problem" | "running" | "failed";

const HEADER_ICONS: Record<HeaderState, string> = {
    current: "mdi:check-circle-outline",
    unreachable: "mdi:minus-circle-outline",
    pending: "mdi:arrow-up-circle-outline",
    problem: "mdi:alert-circle-outline",
    running: "mdi:sync",
    failed: "mdi:alert-circle-outline",
};

/** The card's own icon while it has no state, as when none of its entities was found. */
const STATELESS_ICON = "mdi:update";

/** A row as shown: a finished one keeps the version it moved from, so it stays with its bunch. */
interface Shown {
    row: Row;
    status: Status;
    install?: Install;
}

/** Rows, each keeping its element as rows come and go before it. */
function keyed(rows: Row[], render: (row: Row) => TemplateResult) {
    return repeat(rows, (row) => row.entity_id, render);
}

/** A configured action, unless it is the one that does nothing. */
function realAction(action: ActionConfig | undefined): ActionConfig | undefined {
    return action?.action === "none" ? undefined : action;
}

@customElement("updates-card")
export class UpdatesCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: UpdatesCardConfig;
    /** Whether the up-to-date rows are open. */
    @state() private open = false;
    /** The bunches and the unreachable lines that are open, by group and key. */
    @state() private opened = new Set<string>();
    /** The installs the card follows, by entity, until the page is reloaded. */
    @state() private installs = new Map<string, Install>();
    @state() private now = Date.now();
    /** As last measured, whether the waiting rows' and bunches' versions fit beside their names. */
    @state() private beside = false;
    private timer?: number;
    private minuteTimer?: number;
    /** Whether a fold is sliding open or shut, which hides the scrollbar's thumb, as it would change size on every frame. */
    @state() private sliding = false;

    /** Whether the card is under NARROW_PX wide, as measured. */
    @state() private narrow = false;

    /** How the line fits its width, as `measureLine()` measured it. */
    @state() private lineFit: LineFit = { rest: "words", label: true };
    /** Whether the header's button is only its icon, as its text would cut the title short. */
    @state() private tight = false;
    private slideTimer?: number;
    private frame?: number;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());
    /** Whether the install-all script was running at the last update, whether its run has taken on its rows, and when it last stopped. */
    private running = false;
    private tookOn = false;
    private runEnded?: number;
    private groupList: Group[] = [];
    /** The entities whose changes matter: the rows, the actions' scripts and the queue sensor. */
    private watched: string[] = [];
    /** The rows' devices' other entities, which matter only for whether they exist and are down. */
    private watchedSiblings: string[] = [];
    private siblings = new Map<string, string[]>();
    private siblingsOf?: HomeAssistant["entities"];

    constructor() {
        super();
        // Fades the edges of the list where it scrolls, through the card's own lifecycle.
        new ScrollFade(
            this,
            () => this.renderRoot.querySelectorAll<HTMLElement>(".list"),
            () => this.config?.hide_scrollbar === true,
        );
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("updates-card-editor");
    }

    public static getStubConfig(): Record<string, unknown> {
        return {};
    }

    public setConfig(config: UpdatesCardConfig): void {
        if (
            !config ||
            (config.groups !== undefined && !Array.isArray(config.groups)) ||
            (config.names !== undefined && !Array.isArray(config.names)) ||
            (config.groups ?? []).some(
                (group) => group === null || typeof group !== "object" || (group.entities != null && !Array.isArray(group.entities)),
            ) ||
            // A quoted "false" would otherwise count as set, and a number as a title would fail later.
            (config.hide_scrollbar != null && typeof config.hide_scrollbar !== "boolean") ||
            (config.title != null && typeof config.title !== "string")
        ) {
            throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
        }
        const removed = removedOptions(config);
        if (removed.length > 0) {
            throw new Error(translate(browserLanguage(), "common.removed_options").replace("{options}", removed.join(", ")));
        }
        if (!validRows(config, MIN_ROWS)) {
            throw new Error(translate(browserLanguage(), "common.invalid_rows").replace("{min}", String(MIN_ROWS)));
        }
        if (!validHeight(config, MIN_ROWS)) {
            throw new Error(translate(browserLanguage(), "common.invalid_height").replace("{min}", String(rowsHeight(MIN_ROWS))));
        }
        if (!validListRows(config)) {
            throw new Error(translate(browserLanguage(), "common.invalid_list_rows"));
        }
        if (config.when_quiet != null && !WHEN_QUIET.includes(config.when_quiet)) {
            throw new Error(translate(browserLanguage(), "common.invalid_when_quiet"));
        }
        if (config.layout != null && !LAYOUTS.includes(config.layout)) {
            throw new Error(translate(browserLanguage(), "common.invalid_layout"));
        }
        if (config.read_only != null && typeof config.read_only !== "boolean") {
            throw new Error(translate(browserLanguage(), "common.invalid_read_only"));
        }
        if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) {
            throw new Error(translate(browserLanguage(), "common.invalid_icon_mode"));
        }
        if (config.icon_color != null && typeof config.icon_color !== "boolean") {
            throw new Error(translate(browserLanguage(), "common.invalid_icon_color"));
        }
        this.config = normalizeConfig(config);
    }

    public getCardSize(): number {
        return this.config?.layout === "line" ? 2 : cardSize(this.config ?? {});
    }

    /**
     * With no rows or height of its own the card follows its content, which the layout tab calls automatic. The line is
     * always one row.
     */
    public getGridOptions(): Record<string, unknown> {
        if (this.config?.layout === "line") {
            return { columns: 12, min_columns: 6, rows: 1, min_rows: 1, max_rows: 1 };
        }
        const rows = gridRows(this.config ?? {});
        return { columns: 12, min_columns: 6, min_rows: MIN_ROWS, ...(rows === undefined ? {} : { rows }) };
    }

    /** Whether the title is set empty or to spaces, the one way to have none in the editor, so the status line takes its place. */
    private untitled(): boolean {
        return this.config?.title?.trim() === "";
    }

    /** The header: the icon and the title, or without a title the status line in its place, and the line under it. */
    private header(icon: TemplateResult | typeof nothing, title: string, status: string, action: unknown = nothing): TemplateResult {
        if (this.untitled()) {
            return html`<div class="look-header hd">
                ${icon}
                <div class="look-title hd-title hd-status" title=${status}>${status}</div>
                ${action}
            </div>`;
        }
        return html`<div class="look-header hd">
                ${icon}
                <div class="look-title hd-title" title=${title}>${title}</div>
                ${action}
            </div>
            <div class="look-sub hd-sub" title=${status}>${status}</div>`;
    }

    public connectedCallback(): void {
        super.connectedCallback();
        this.now = Date.now();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        window.clearInterval(this.timer);
        this.timer = undefined;
        window.clearInterval(this.minuteTimer);
        this.minuteTimer = undefined;
        this.resizes?.disconnect();
        cancelAnimationFrame(this.frame ?? 0);
        window.clearTimeout(this.slideTimer);
        this.sliding = false;
    }

    protected updated(): void {
        if (!this.isConnected) {
            return;
        }
        const card = this.renderRoot.querySelector("ha-card");
        if (card) {
            this.resizes?.observe(card);
        }
        this.measureSoon();
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => {
            markBar(this, this.renderRoot.querySelector<HTMLElement>(".look-scroll"));
            const width = this.renderRoot.querySelector<HTMLElement>("ha-card")?.offsetWidth ?? 0;
            if (width > 0 && width < NARROW_PX !== this.narrow) {
                this.narrow = !this.narrow;
                return;
            }
            if (this.config?.layout === "line") {
                this.fitLine();
                return;
            }
            if (!this.measureAction()) {
                return;
            }
            // A layout that changes is drawn on the next render, which measures again.
            if (this.measureBeside()) {
                this.fillRows();
            }
        });
    }

    /**
     * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows. What
     * that leaves over goes to a list that scrolls, and otherwise is between the list and the line under it. The height
     * is the one the card comes to once its folds have slid, so the card slides there with them rather than a row at a time.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const list = card?.querySelector<HTMLElement>(":scope > .list");
        if (!card) {
            return;
        }
        if (this.layout !== "grid" || heightStyle(this.config ?? {}, this.layout) !== "") {
            card.style.minHeight = "";
            list?.style.removeProperty("max-height");
            return;
        }
        const box = card.getBoundingClientRect();
        const style = getComputedStyle(card);
        const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
        if (!list) {
            // A message fills the card, so the card is measured without the height it was given the last time.
            card.style.minHeight = "";
            const end = card.lastElementChild?.getBoundingClientRect().bottom ?? box.top;
            card.style.minHeight = `${wholeRows(end - box.top + foot - SLACK_PX)}px`;
            return;
        }
        const line = list.nextElementSibling;
        const under = (line instanceof HTMLElement ? LIST_END_PX + line.getBoundingClientRect().height : 0) + foot;
        const listBox = list.getBoundingClientRect();
        // A scroll height is a whole number, so a list that shows all of its content is measured by its box.
        const tall = (list.scrollHeight > list.clientHeight ? list.scrollHeight : listBox.height) + slideLeft(list);
        const fill = filledHeights(listBox.top - box.top + under, tall, listHeight(this.config ?? {}));
        card.style.minHeight = `${fill.card}px`;
        if (fill.list === undefined) {
            list.style.removeProperty("max-height");
        } else {
            list.style.maxHeight = `${fill.list}px`;
        }
    }

    /**
     * Puts the waiting rows' and bunches' versions beside their names only when they fit there: when a name's longest word,
     * the gap and the whole version fit in the row's texts, and no row is taller than with its version under its name. Then
     * every such row, shut folds' included, so the list keeps one layout. The list is held to its drawn height meanwhile,
     * its overflow clipped, so nothing around it moves. Returns false when the layout changed.
     */
    private measureBeside(): boolean {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const list = card?.querySelector<HTMLElement>(":scope > .list");
        const infos = list ? [...list.querySelectorAll<HTMLElement>(".row:not(.sib) > .info, .sum > .info")] : [];
        if (!card || !list?.clientWidth || infos.length === 0) {
            return true;
        }
        const heights = (): number[] => infos.map((info) => px(getComputedStyle(info).height));
        const was = card.classList.contains("beside");
        // A computed height has six significant digits, which can fall short of the 1/64 px a browser lays out in, and the
        // list held to that would shrink by a fraction while it is measured. So it is held to the 1/64 px it rounds to. Its
        // content is held too, so a list that scrolls keeps its place while the rows measured beside are shorter.
        const content = list.firstElementChild as HTMLElement | null;
        list.style.height = `${Math.round(px(getComputedStyle(list).height) * 64) / 64}px`;
        list.style.overflow = "hidden";
        list.style.overflowAnchor = "none";
        content?.style.setProperty("min-height", `${Math.round(px(getComputedStyle(content).height) * 64) / 64}px`);
        card.classList.remove("beside");
        const under = heights();
        card.classList.add("beside");
        const sideBySide = heights();
        card.classList.add("measuring");
        const fits = infos.every((info, i) => {
            const style = getComputedStyle(info);
            const parts = [...info.children].reduce((sum, part) => sum + px(getComputedStyle(part).width), 0);
            return parts + px(style.columnGap) <= px(style.width) + SLACK_PX && sideBySide[i] <= under[i] + SLACK_PX;
        });
        card.classList.remove("measuring");
        card.classList.toggle("beside", was);
        list.style.height = "";
        list.style.overflow = "";
        list.style.overflowAnchor = "";
        content?.style.removeProperty("min-height");
        if (fits === this.beside) return true;
        this.beside = fits;
        return false;
    }

    /**
     * The header's button gives up its text when the title would be cut short beside it, as measured with the text shown.
     * Returns false when that changed.
     */
    private measureAction(): boolean {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const texts = card?.querySelector(".action") ? [...card.querySelectorAll<HTMLElement>(".look-header .look-title")] : [];
        if (!card || texts.length === 0) {
            return true;
        }
        const was = card.classList.contains("tight");
        card.classList.remove("tight");
        const cut = texts.some((text) => text.scrollWidth > text.clientWidth);
        card.classList.toggle("tight", was);
        if (cut === this.tight) {
            return true;
        }
        this.tight = cut;
        return false;
    }

    /** The card's inline style: the height it is held to, or the most its list takes while it follows its content. */
    private cardStyle(): string {
        return heightStyle(this.config ?? {}, this.layout) || `--uc-list: ${listHeight(this.config ?? {})}px`;
    }

    private readonly toggleAll = (): void => {
        this.open = !this.open;
        this.slide();
    };

    /** A fold set sliding, until its slide ends, or a second in case no end comes. */
    private slide(): void {
        this.sliding = true;
        window.clearTimeout(this.slideTimer);
        this.slideTimer = window.setTimeout(() => (this.sliding = false), 1000);
        // With motion reduced nothing slides and no slide ends, so what opened is shown once it is drawn.
        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
            const before = new Set(this.renderRoot.querySelectorAll(".fold.open"));
            void this.updateComplete.then(() =>
                requestAnimationFrame(() => {
                    this.renderRoot.querySelectorAll<HTMLElement>(".fold.open").forEach((fold) => !before.has(fold) && this.reveal(fold));
                    window.clearTimeout(this.slideTimer);
                    this.sliding = false;
                }),
            );
        }
    }

    /** Scrolls the list to show a fold that opened, with the line that opened it, as it may have opened under the list's edge. */
    private reveal(fold: HTMLElement): void {
        const scroller = fold.closest<HTMLElement>(".list");
        if (!scroller) {
            return;
        }
        const opener = fold.previousElementSibling;
        // A fold that ends its panel is shown with the panel's end, so the list can come to rest at its own.
        const panel = fold.parentElement;
        const last = panel?.classList.contains("panel") && panel.lastElementChild === fold ? panel : fold;
        revealIn(scroller, opener instanceof HTMLElement && opener.matches(".sum, .off-line") ? opener : fold, last);
    }

    /** A fold that has slid open is scrolled into view. */
    private readonly slid = (event: TransitionEvent): void => {
        const target = event.target as HTMLElement;
        if (event.propertyName !== "grid-template-rows" || !target.classList?.contains("fold")) {
            return;
        }
        if (target.classList.contains("open")) {
            this.reveal(target);
        }
        // Another fold may still be sliding, as one reversed halfway ends before the one opening beside it.
        const moving = [...this.renderRoot.querySelectorAll(".fold")].some(
            (fold) => fold !== target && (fold.getAnimations?.().length ?? 0) > 0,
        );
        if (!moving) {
            window.clearTimeout(this.slideTimer);
            this.sliding = false;
        }
    };

    private cardClass(): string {
        const held = heightStyle(this.config ?? {}, this.layout) !== "";
        return [
            held ? "held" : "follows",
            this.beside && "beside",
            this.narrow && "narrow",
            this.tight && "tight",
            this.sliding && "look-sliding",
        ]
            .filter(Boolean)
            .join(" ");
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        if (!this.config || !changed.has("hass") || changed.size > 1) {
            return true;
        }
        const previous = changed.get("hass") as HomeAssistant | undefined;
        if (!previous || !this.hass) {
            return true;
        }
        if (
            previous.entities !== this.hass.entities ||
            previous.devices !== this.hass.devices ||
            previous.areas !== this.hass.areas ||
            (previous.locale?.language ?? previous.language) !== (this.hass.locale?.language ?? this.hass.language)
        ) {
            return true;
        }
        // Home Assistant hands the card every state change in the house. A new update entity comes with a registry change.
        const hass = this.hass;
        const down = (states: HomeAssistant["states"], id: string) => (states[id] ? isDown(states[id]) : undefined);
        return (
            this.watched.some((id) => previous.states[id] !== hass.states[id]) ||
            this.watchedSiblings.some((id) => down(previous.states, id) !== down(hass.states, id))
        );
    }

    /** Works out the groups, follows the install-all script and the installs, and keeps a clock running while one goes on. */
    protected willUpdate(): void {
        if (!this.hass || !this.config) {
            return;
        }
        const hass = this.hass;
        this.groupList = groupsOf(hass, this.config, this.language());
        const rows = new Map(this.groupList.flatMap((g) => g.rows.map((r) => [r.entity_id, r] as const)));
        const script = scriptOf(this.config.install_action);
        // With a queue sensor the run is the sensor's, and without one the card follows the script.
        const queue = queueOf(hass, this.config.queue_entity);
        const installs = queue ? queueInstalls(queue, rows, this.installs, this.now) : new Map(this.installs);

        const runOn = queue ? queue.running : !!script && hass.states[script]?.state === "on";
        if (!queue && runOn && !this.running) {
            // A new run counts only its own rows, not those the last one left on show.
            for (const [id, install] of installs) {
                if (install.by === "run") {
                    installs.delete(id);
                }
            }
            this.tookOn = false;
        }
        // A done row with an update waiting is let go, so it gets its button back. A run's stays done until the run ends,
        // so that its count holds.
        for (const [id, install] of installs) {
            const row = rows.get(id);
            if (row?.pending && statusOf(row, install, this.now) === "done" && !(install.by === "run" && runOn)) {
                installs.delete(id);
            }
        }
        // A run takes on every waiting row it can install once, when it starts, or as soon as it can if it could take none
        // on then.
        // A page opened mid-run starts its count there. It leaves out a row whose own install is still going, and while
        // it runs, it takes on a row whose own install fails, as the script installs that row all the same.
        if (!queue && runOn) {
            let took = false;
            for (const row of rows.values()) {
                const own = installs.get(row.entity_id);
                const ownStatus = own?.by === "row" ? statusOf(row, own, this.now) : undefined;
                const starting = !this.tookOn && own?.by !== "run" && ownStatus !== "running";
                if (row.pending && row.canInstall && (starting || ownStatus === "failed")) {
                    installs.set(row.entity_id, { ...startOf(row), by: "run" });
                    took ||= starting;
                }
            }
            this.tookOn ||= took;
            if (!this.running) {
                this.runEnded = undefined;
            }
        } else if (!queue && this.running) {
            this.runEnded = Date.now();
        }
        this.running = runOn;

        for (const [id, install] of installs) {
            const row = rows.get(id);
            const status = row ? statusOf(row, install, this.now) : undefined;
            // What the script never reached is let go when it stops.
            if (!row || (install.by === "run" && !install.queued && !this.running && status !== "done")) {
                installs.delete(id);
                continue;
            }
            if (status === "done" && install.doneAt === undefined) {
                installs.set(id, { ...install, doneAt: this.now });
                continue;
            }
            // A finished row stays on show while its run goes on, and for a while after.
            const since =
                install.by === "run" ? (this.running ? undefined : Math.max(install.doneAt ?? 0, this.runEnded ?? 0)) : install.doneAt;
            if (status === "done" && since !== undefined && this.now - since > DONE_KEEP) {
                installs.delete(id);
            }
        }
        this.installs = installs;

        // A failed item waits for nothing, unless its device came back on the new version and is let go like any done row.
        const ticking =
            this.running ||
            [...installs.values()].some((i) => i.queued !== "failed" || i.doneAt !== undefined) ||
            [...rows.values()].some((r) => r.installing);
        if (ticking && this.timer === undefined) {
            this.timer = window.setInterval(() => (this.now = Date.now()), 5000);
        } else if (!ticking && this.timer !== undefined) {
            window.clearInterval(this.timer);
            this.timer = undefined;
        }
        // When a row last reported is told in minutes, so a slower clock keeps it current while nothing else moves.
        const reporting = [...rows.values()].some((r) => r.reported !== undefined);
        if (reporting && this.minuteTimer === undefined) {
            this.minuteTimer = window.setInterval(() => (this.now = Date.now()), 60_000);
        } else if (!reporting && this.minuteTimer !== undefined) {
            window.clearInterval(this.minuteTimer);
            this.minuteTimer = undefined;
        }
        // Every entity the groups hold, as a problem sensor that is off has no row until it turns on.
        const held = [...new Set(this.groupList.flatMap((g) => g.entities))];
        this.watched = [
            ...held,
            ...this.missing(),
            ...[script, scriptOf(this.config.refresh_action)].filter((id) => id !== undefined),
            ...(this.config.queue_entity ? [this.config.queue_entity] : []),
        ];
        this.watchedSiblings = held.flatMap((id) => this.siblingIds(hass, id));
    }

    /** The other entities of an entity's device, which tell whether the device is out of reach. */
    private siblingIds(hass: HomeAssistant, entityId: string): string[] {
        if (this.siblingsOf !== hass.entities) {
            this.siblings = new Map();
            for (const entry of Object.values(hass.entities ?? {})) {
                if (entry?.device_id) {
                    this.siblings.set(entry.device_id, [...(this.siblings.get(entry.device_id) ?? []), entry.entity_id]);
                }
            }
            this.siblingsOf = hass.entities;
        }
        const device = hass.entities?.[entityId]?.device_id;
        return device ? (this.siblings.get(device) ?? []).filter((id) => id !== entityId) : [];
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const title = this.config.title ?? this.text("common.title");
        const all = new Map(this.groupList.flatMap((g) => g.rows.map((r) => [r.entity_id, r] as const)));
        // A group may hold only problem sensors that are off, which have no rows and mean all is well.
        if (this.groupList.every((g) => g.entities.length === 0)) {
            return this.renderProblem(title);
        }
        const shown = new Map([...all.values()].map((row) => [row.entity_id, this.shown(row)] as const));
        const active = [...shown.values()].filter((s) => s.status !== "pending" || s.row.pending);
        const current = [...all.values()].filter(
            (r) => !shown.get(r.entity_id)!.row.pending && !r.unreachable && !this.installs.has(r.entity_id),
        );
        const unreachable = [...all.values()].filter((r) => r.unreachable && !this.installs.has(r.entity_id));

        const line = this.config.layout === "line";
        if (active.length === 0) {
            return line ? this.quietLine(current.length, unreachable.length) : this.folded(title, current.length, unreachable.length);
        }

        const script = scriptOf(this.config.install_action);
        const runs = [...this.installs.values()].filter((i) => i.by === "run");
        const busy = active.some((s) => s.status === "running");
        let action: TemplateResult | typeof nothing = nothing;
        if (this.config.read_only) {
            // No buttons, but what the card says stays the same.
        } else if (this.running && script) {
            action = html`<button class="action ghost" @click=${() => this.stop(script)}>
                <ha-icon icon="mdi:stop"></ha-icon><span class="look-line-label">${this.text("common.stop")}</span>
            </button>`;
        } else if (realAction(this.config.install_action) && active.some((s) => s.row.pending && s.row.canInstall)) {
            const label = this.text("common.update_all");
            action = html`<button
                class="action"
                title=${label}
                aria-label=${label}
                ?disabled=${busy}
                @click=${() => this.act(this.config!.install_action!)}
            >
                <ha-icon icon="mdi:update"></ha-icon><span class="look-line-label">${label}</span>
            </button>`;
        } else if (!this.running && !busy && this.clearable(active)) {
            const label = this.text("common.clear");
            action = html`<button class="action" title=${label} aria-label=${label} @click=${this.clear}>
                <ha-icon icon="mdi:check"></ha-icon><span class="look-line-label">${label}</span>
            </button>`;
        }

        const status = this.statusLine(active, runs);
        // In the status line's order, so the icon and the line tell of the same thing.
        const state: HeaderState =
            busy || this.running
                ? "running"
                : active.some((s) => s.status === "failed")
                  ? "failed"
                  : active.some((s) => s.row.pending && s.row.kind !== "problem")
                    ? "pending"
                    : active.some((s) => s.row.pending)
                      ? "problem"
                      : "current";
        if (line) {
            return this.renderLine(state, html`${this.refreshButton()}${action}`, this.lineParts(active, runs, unreachable.length));
        }
        const currentText = this.text("common.current_count", { n: current.length });
        return html`
            <ha-card class=${this.cardClass()} style=${this.cardStyle()} @transitionend=${this.slid}>
                ${this.header(this.headerIcon(state), title, status, html`${this.refreshButton()}${action}`)}
                ${this.running && runs.length > 0 ? this.progress(runs) : nothing}
                <div class="list look-scroll">
                    <div class="cols">${this.groupList.map((group) => this.waitingGroup(group, shown, busy))}</div>
                </div>
                ${
                    current.length > 0
                        ? html`<div class="switch">
                              <span class="switch-text" title=${currentText}>${currentText}</span>
                              ${this.toggleButton(this.open, this.toggleAll)}
                          </div>`
                        : nothing
                }
            </ha-card>
        `;
    }

    /** Without an entity to show: that none is chosen yet, or that none was found, with the IDs of those listed. */
    private renderProblem(title: string): TemplateResult {
        const line = this.config!.layout === "line";
        const ids = listedEntities(this.config!);
        const text =
            ids?.length === 0
                ? problem("setup", this.text("common.add_entities"), { beside: line })
                : problem("missing", this.text("common.no_entities"), { ids, beside: line });
        if (line) {
            return html`<ha-card class="look-line">${text}</ha-card>`;
        }
        const icon = this.headerIcon();
        return html`<ha-card class=${this.cardClass()} style=${this.cardStyle()}>
            ${
                icon === nothing && this.untitled()
                    ? nothing
                    : html`<div class="look-header hd">
                          ${icon}
                          <div class="look-title hd-title" title=${title}>${title}</div>
                      </div>`
            }
            ${text}
        </ha-card>`;
    }

    /** The line: the state's disc, the status in words in its colour, the rest after it, and the header's button. */
    private renderLine(state: HeaderState, action: unknown, { main, parts }: { main: string; parts: LinePart[] }): TemplateResult {
        const classes = ["as-line", "look-line", `look-fit-${this.lineFit.rest}`, this.lineFit.label ? "" : "look-line-iconic"];
        return html`<ha-card class=${classes.join(" ")}>
            ${this.headerIcon(state)}
            <span class="look-line-main line-tone ${state}" title=${main}>${main}</span>
            ${lineRest(parts, this.lineFit)} ${action}
        </ha-card>`;
    }

    /** The listed entities that weren't found, in every group. */
    private missing(): string[] {
        return [...new Set(this.groupList.flatMap((group) => group.missing))];
    }

    /** How many listed entities weren't found, with their IDs in the info button's popup, after the group's name if given one. */
    private missingLine(ids: string[], classes = "missing", name?: string): TemplateResult | typeof nothing {
        if (ids.length === 0) {
            return nothing;
        }
        const count = this.text("common.missing_count", { n: ids.length });
        const words = name ? `${name} · ${count}` : count;
        return html`<div class=${classes}>
            <ha-icon icon="mdi:help-circle-outline"></ha-icon>
            <span class="missing-text" title=${words}>${words}</span>
            ${idsInfo(ids)}
        </div>`;
    }

    /** The same on the line, which has no room for the button, so the IDs are its tooltip. */
    private missingPart(): LinePart[] {
        const ids = this.missing();
        return ids.length > 0
            ? [
                  {
                      long: this.text("common.missing_count", { n: ids.length }),
                      icon: "mdi:help-circle-outline",
                      short: ids.length,
                      title: ids.join(", "),
                  },
              ]
            : [];
    }

    /** The line while nothing waits: all up to date, or what is out of reach, with how many there are. */
    private quietLine(current: number, unreachable: number): TemplateResult {
        if (current + unreachable === 0) {
            return this.renderLine("current", this.refreshButton(), {
                main: this.text("common.all_current"),
                parts: this.missingPart(),
            });
        }
        if (unreachable > 0) {
            return this.renderLine("unreachable", this.refreshButton(), {
                main: this.text("common.unreachable_count", { n: unreachable }),
                parts: [
                    ...(current > 0
                        ? [{ long: this.text("common.current_count", { n: current }), icon: "mdi:check", short: current }]
                        : []),
                    ...this.missingPart(),
                ],
            });
        }
        const shared = this.sharedRow((row) => row.installed);
        const devices = this.text(current === 1 ? "line.devices_one" : "line.devices_other", { n: current });
        return this.renderLine("current", this.refreshButton(), {
            main: this.text("common.all_current"),
            parts: [
                { long: devices, icon: "mdi:devices", short: current },
                ...this.missingPart(),
                ...(shared?.installed ? [{ long: `${shared.software} ${shared.installed}`, minor: true }] : []),
            ],
        });
    }

    /**
     * What the line says while something waits, as the status line does: what is being updated and how far the run is,
     * what failed and what still waits, or what waits, with the version they all go to and what is out of reach.
     */
    private lineParts(active: Shown[], runs: Install[], unreachable: number): { main: string; parts: LinePart[] } {
        const names = (status: Status) =>
            active
                .filter((s) => s.status === status)
                .map((s) => s.row.name)
                .join(", ");
        const pending = active.filter((s) => s.row.pending && s.row.kind !== "problem").length;
        const problems = active.filter((s) => s.row.pending && s.row.kind === "problem").length;
        const away: LinePart[] =
            unreachable > 0
                ? [
                      {
                          long: this.text("common.unreachable_count", { n: unreachable }),
                          icon: "mdi:lan-disconnect",
                          short: unreachable,
                          tone: "warns",
                      },
                  ]
                : [];
        away.push(...this.missingPart());
        const progress: LinePart[] = this.running && runs.length > 0 ? [{ long: this.runAt(runs) }] : [];
        if (names("running")) {
            return { main: this.text("common.updating", { name: names("running") }), parts: progress };
        }
        if (this.running) {
            return { main: this.text("common.update_all_running"), parts: progress };
        }
        const waiting: LinePart[] =
            pending > 0 ? [{ long: this.text("line.pending", { n: pending }), icon: "mdi:arrow-up", short: pending }] : [];
        const attention: LinePart[] =
            problems > 0
                ? [{ long: this.text("common.attention_count", { n: problems }), icon: "mdi:alert-outline", short: problems }]
                : [];
        if (names("failed")) {
            return { main: this.text("common.failed", { name: names("failed") }), parts: [...waiting, ...attention, ...away] };
        }
        if (pending === 0 && problems === 0) {
            return { main: this.text("common.all_updated"), parts: away };
        }
        const pendingRows = active.filter((s) => s.row.pending && s.row.kind === "update").map((s) => s.row);
        const target =
            pendingRows.length > 1 &&
            pendingRows.every((r) => r.softwareKey === pendingRows[0].softwareKey && r.latest === pendingRows[0].latest)
                ? pendingRows[0]
                : undefined;
        const version: LinePart[] = target?.latest ? [{ long: `${target.software} ${target.latest}`, minor: true }] : [];
        return pending > 0
            ? { main: this.text("line.pending", { n: pending }), parts: [...attention, ...version, ...away] }
            : { main: attention[0].long!, parts: away };
    }

    /** The one row whose software every reachable update entity shares, at the same version as `version` reads it. */
    private sharedRow(version: (row: Row) => string): Row | undefined {
        const rows = [...new Map(this.groupList.flatMap((group) => group.rows).map((row) => [row.entity_id, row] as const)).values()];
        const updating = rows.filter((row) => row.kind === "update" && !row.unreachable);
        return updating.length > 1 &&
            updating.every((row) => row.softwareKey === updating[0].softwareKey && version(row) === version(updating[0]))
            ? updating[0]
            : undefined;
    }

    /** Measures the line, as `measureLine()` says. */
    private fitLine(): void {
        const fit = measureLine(this.renderRoot, this.lineFit);
        if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) {
            this.lineFit = fit;
        }
    }

    /** The header's button that checks for updates, whose icon turns while the script it runs is on. */
    private refreshButton(): TemplateResult | typeof nothing {
        const action = realAction(this.config!.refresh_action);
        if (!action || this.config!.read_only) {
            return nothing;
        }
        const script = scriptOf(action);
        const checking = !!script && this.hass!.states[script]?.state === "on";
        const label = this.text(checking ? "common.refreshing" : "common.refresh");
        return html`<button class="refresh" title=${label} aria-label=${label} ?disabled=${checking} @click=${() => this.act(action)}>
            <ha-icon class=${checking ? "spin" : ""} icon="mdi:refresh"></ha-icon>
        </button>`;
    }

    /** A Show or Hide button for what opens under it. A read-only card has none, as nobody taps it. */
    private toggleButton(open: boolean, toggle: () => void): TemplateResult | typeof nothing {
        if (this.config!.read_only) {
            return nothing;
        }
        return html`<button class="show" aria-expanded=${open ? "true" : "false"} @click=${toggle}>
            ${this.text(open ? "common.hide" : "common.show")}
        </button>`;
    }

    /**
     * The icon before the title, which tells at a glance what the status line under it says: its picture unless the user
     * has chosen one, and its colour unless the user has turned it off.
     */
    private headerIcon(state?: HeaderState): TemplateResult | typeof nothing {
        const { icon, icon_color: color } = this.config!;
        const custom = iconModeOf(this.config!) === "custom";
        if (custom && !icon) {
            return nothing;
        }
        const picture = custom ? icon : state ? HEADER_ICONS[state] : STATELESS_ICON;
        return html`<span class="look-disc hd-icon ${color === false ? "" : (state ?? "")}"
            ><ha-icon class=${!custom && state === "running" ? "spin" : ""} icon=${picture!}></ha-icon
        ></span>`;
    }

    /**
     * While nothing waits: the header with a check, or with a sign while a device is out of reach, and as `when_quiet`
     * says a row for each group, which opens to its rows, or one line of those up to date that opens to them all, with
     * tiles of what there is over it or without. With no rows at all, as when the groups hold only problem sensors that
     * are off, there is only the header.
     */
    private folded(title: string, current: number, unreachable: number): TemplateResult {
        const status = unreachable > 0 ? this.text("common.current_unreachable", { n: unreachable }) : this.text("common.all_current");
        const icon = this.headerIcon(unreachable > 0 ? "unreachable" : "current");
        const header = this.header(icon, title, status, this.refreshButton());
        const card = (content: unknown) =>
            html`<ha-card class=${this.cardClass()} style=${this.cardStyle()} @transitionend=${this.slid}>${header}${content}</ha-card>`;
        if (current + unreachable === 0) {
            return card(this.missingLine(this.missing()));
        }
        const mode = this.config!.when_quiet ?? WHEN_QUIET[0];
        if (mode === "groups") {
            return card(
                html`<div class="list look-scroll">
                    <div class="cols">${this.quietGroups().map((group) => this.quietRow(group))}</div>
                </div>`,
            );
        }
        const count =
            current > 0 ? this.text("common.current_count", { n: current }) : this.text("common.unreachable_count", { n: unreachable });
        return card(
            html`${mode === "tiles" ? this.tiles() : nothing}
                <div class="switch quiet">
                    <span class="switch-text" title=${count}>${count}</span>
                    ${this.toggleButton(this.open, this.toggleAll)}
                </div>
                ${this.missingLine(this.missing())}
                <div class="list look-scroll">
                    ${this.fold(this.open, html`<div class="cols">${this.groupList.map((group) => this.quietGroup(group))}</div>`)}
                </div>`,
        );
    }

    /**
     * What there is, while nothing waits: the devices, the groups, how many are out of reach, and the version every
     * device that updates is on, when they all run the same software on the same one.
     */
    private tiles(): TemplateResult {
        const rows = [...new Map(this.groupList.flatMap((group) => group.rows).map((row) => [row.entity_id, row] as const)).values()];
        const groups = this.groupList.filter((group) => group.rows.length > 0).length;
        const away = rows.filter((row) => row.unreachable).length;
        const shared = this.sharedRow((row) => row.installed);
        const tile = (value: string | number, name: string, warns = false) =>
            html`<div class="tile ${warns ? "warns" : ""}">
                <div class="tile-name" title=${name}>${name}</div>
                <div class="tile-value" title=${value}>${value}</div>
            </div>`;
        return html`<div class="tiles">
            ${tile(rows.length, this.text("tile.devices"))} ${tile(groups, this.text("tile.groups"))}
            ${tile(away, this.text("tile.unreachable"), away > 0)} ${shared?.installed ? tile(shared.installed, shared.software) : nothing}
        </div>`;
    }

    /** The groups with rows, those with a name first. The ones without share one row, where a device two of them hold counts once. */
    private quietGroups(): Group[] {
        const groups = this.groupList.filter((group) => group.rows.length > 0 || group.missing.length > 0);
        const unnamed = groups.filter((group) => !group.name);
        const rows = [...new Map(unnamed.flatMap((group) => group.rows).map((row) => [row.entity_id, row] as const)).values()];
        const missing = [...new Set(unnamed.flatMap((group) => group.missing))];
        return [...groups.filter((group) => group.name), ...(unnamed.length > 0 ? [{ ...unnamed[0], rows, missing }] : [])];
    }

    /**
     * A group's row while nothing waits: its name, how many are out of reach and up to date, and under it a line for
     * each row that tells when it last reported and one for the entities not found. It opens to the group's rows, between its
     * row and those lines. A group without a name is named by its count, and one with nothing found is only its last line.
     */
    private quietRow(group: Group): TemplateResult | typeof nothing {
        if (group.rows.length === 0) {
            return html`<div class="group">${this.missingLine(group.missing, "missing", group.name)}</div>`;
        }
        const unreachable = group.rows.filter((r) => r.unreachable);
        const current = group.rows.filter((r) => !r.unreachable);
        const currentText = current.length > 0 ? this.text("common.current_count", { n: current.length }) : "";
        const awayText = unreachable.length > 0 ? this.text("common.unreachable_count", { n: unreachable.length }) : "";
        const name = group.name || currentText || awayText;
        const key = `${group.key}\u0000quiet`;
        const isOpen = this.opened.has(key);
        return html`<div class="group">
            <button class="sum quiet-sum" aria-expanded=${isOpen ? "true" : "false"} @click=${() => this.toggle(key)}>
                <span class="info"><span class="name" title=${name}>${name}</span></span>
                <span class="end">
                    ${awayText && awayText !== name ? html`<span class="away">${awayText}</span>` : nothing}
                    ${currentText && currentText !== name ? html`<span class="tally">${currentText}</span>` : nothing}
                    <span class="chev-end"><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></span>
                </span>
            </button>
            ${this.fold(
                isOpen,
                html`<div class="panel">
                    ${current.length > 0 ? html`<div class="grp-body">${keyed(current, (r) => this.currentRow(r))}</div>` : nothing}
                    ${this.unreachableLine(group, unreachable)}
                </div>`,
            )}
            ${group.rows
                .filter((row) => row.reported !== undefined)
                .map((row) => {
                    const line = this.reportLine(row);
                    return html`<div class="report" title=${line}>${line}</div>`;
                })}
            ${this.missingLine(group.missing)}
        </div>`;
    }

    /** For a row that tells it: when it last reported, and whether it is out of reach. */
    private reportLine(row: Row): string {
        return [
            row.name,
            row.unreachable ? this.text("status.unreachable") : "",
            this.text("common.reported", { time: this.ago(row.reported!) }),
        ]
            .filter(Boolean)
            .join(" · ");
    }

    /** How long ago a moment was, in minutes, hours or days, in the viewer's language. */
    private ago(time: number): string {
        const minutes = Math.max(0, Math.floor((this.now - time) / 60_000));
        const language = this.language();
        let format = relativeFormats.get(language);
        if (!format) {
            format = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
            relativeFormats.set(language, format);
        }
        if (minutes < 60) {
            return format.format(-minutes, "minute");
        }
        return minutes < 48 * 60 ? format.format(-Math.floor(minutes / 60), "hour") : format.format(-Math.floor(minutes / 1440), "day");
    }

    /** A group while nothing waits: its rows up to date, then its line of those out of reach. */
    private quietGroup(group: Group): TemplateResult | typeof nothing {
        const current = group.rows.filter((r) => !r.unreachable);
        const unreachable = group.rows.filter((r) => r.unreachable);
        if (group.rows.length === 0) {
            return nothing;
        }
        return html`<div class="group">
            <div class=${group.name ? "panel" : "plain"}>
                ${group.name ? html`<div class="grp-h"><span class="grp-name" title=${group.name}>${group.name}</span><span class="count">${current.length}</span></div>` : nothing}
                ${current.length > 0 ? html`<div class="grp-body">${keyed(current, (r) => this.currentRow(r))}</div>` : nothing}
                ${this.unreachableLine(group, unreachable)}
            </div>
        </div>`;
    }

    /** A group while updates wait: its bunches and single rows, its line of those out of reach, and when opened, the rest. */
    private waitingGroup(group: Group, shown: Map<string, Shown>, busy: boolean): TemplateResult | typeof nothing {
        const mine = group.rows.map((r) => shown.get(r.entity_id)!);
        const active = mine.filter((s) => s.status !== "pending" || s.row.pending);
        const unreachable = group.rows.filter((r) => r.unreachable && !this.installs.has(r.entity_id));
        const current = mine.filter((s) => !active.includes(s) && !s.row.unreachable).map((s) => s.row);
        const rest = html`<div class="grp-body">${keyed(current, (r) => this.currentRow(r))}</div>`;
        const header = group.name
            ? html`<div class="grp-h">
                  <span class="grp-name" title=${group.name}>${group.name}</span
                  >${active.length > 0 ? html`<span class="count">${active.length}</span>` : nothing}
              </div>`
            : nothing;
        const quiet = active.length === 0 && unreachable.length === 0 && group.missing.length === 0;
        if (quiet && current.length === 0) {
            return nothing;
        }
        const { bunches, singles } = bunchesOf(active.map((s) => s.row));
        const byId = new Map(active.map((s) => [s.row.entity_id, s] as const));
        // A group with nothing waiting, out of reach or missing shows only while the rest are open. Every group is in a fold,
        // so that it keeps its element when that changes.
        return this.fold(
            !quiet || this.open,
            html`<div class="group">
                <div class=${group.name ? "panel" : "plain"}>
                    ${header}
                    ${repeat(
                        bunches,
                        (bunch) => bunch.key,
                        (bunch) => this.bunch(group, bunch, byId, busy),
                    )}
                    ${singles.length > 0 ? html`<div class="grp-body">${keyed(singles, (r) => this.waitingRow(byId.get(r.entity_id)!, busy))}</div>` : nothing}
                    ${current.length > 0 ? this.fold(quiet || this.open, rest) : nothing} ${this.missingLine(group.missing, "off-line")}
                    ${this.unreachableLine(group, unreachable)}
                </div>
            </div>`,
        );
    }

    private bunch(group: Group, bunch: Bunch, byId: Map<string, Shown>, busy: boolean): TemplateResult {
        const key = `${group.key}\u0000${bunch.key}`;
        const isOpen = this.opened.has(key);
        const statuses = bunch.rows.map((r) => byId.get(r.entity_id)!.status);
        // During a run the count is of the run's rows, as the header's is.
        const runs = bunch.rows.map((r) => byId.get(r.entity_id)!).filter((s) => s.install?.by === "run");
        let pill: TemplateResult | typeof nothing = nothing;
        if (this.running && runs.length > 0) {
            const done = runs.filter((s) => s.status === "done").length;
            const installing = runs.some((s) => s.status === "running");
            // Where the bunch is, as the header counts it: the rows done or failed, and the one installing now
            const at = Math.min(
                runs.length,
                runs.filter((s) => s.status === "done" || s.status === "failed").length + (installing ? 1 : 0),
            );
            const kind = statuses.includes("running") ? "running" : done === runs.length ? "done" : "off";
            pill = html`<span class="pill ${kind}">
                ${statuses.includes("running") ? html`<ha-icon class="spin" icon="mdi:sync"></ha-icon>` : nothing}${at}/${runs.length}
            </span>`;
        } else if (statuses.includes("running")) {
            pill = this.pill("running");
        } else if (statuses.includes("failed")) {
            pill = this.pill("failed");
        }
        return html`
            <button class="sum" aria-expanded=${isOpen ? "true" : "false"} @click=${() => this.toggle(key)}>
                <span class="info">
                    <span class="name">${bunch.software}<span class="count">${bunch.rows.length}</span></span>
                    ${this.versions(bunch.from, bunch.latest)}
                </span>
                <span class="end"
                    >${pill}<span class="chev-end"><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></span
                ></span>
            </button>
            ${this.fold(isOpen, html`<div class="grp-body kids">${keyed(bunch.rows, (r) => this.waitingRow(byId.get(r.entity_id)!, busy))}</div>`)}
        `;
    }

    private waitingRow(shown: Shown, busy: boolean): TemplateResult {
        const { row, status, install } = shown;
        if (row.kind === "count") {
            return this.countRow(row);
        }
        if (row.kind === "problem") {
            return this.problemRow(row);
        }
        const offerInstall =
            !this.config!.read_only && row.canInstall && !row.unreachable && !this.running && (status === "pending" || status === "failed");
        const label = this.text("common.install", { name: row.name });
        // Without a button or a pill there is no slot for one, whose gap would set the version apart from the other rows'.
        let end: TemplateResult | typeof nothing = nothing;
        if (offerInstall) {
            end = html`<button
                class="install"
                ?disabled=${busy}
                title=${label}
                aria-label=${label}
                @click=${(e: Event) => this.install(e, row)}
            >
                <ha-icon icon="mdi:arrow-up"></ha-icon>
            </button>`;
        } else if (status === "running" || status === "done" || status === "failed") {
            // A failed row that can't be tried again, as its device is away, says so where its button would be.
            end = this.pill(status);
        }
        return html`
            <div
                class="row ${status === "waiting" ? "muted" : ""}"
                role="button"
                tabindex="0"
                @click=${() => this.moreInfo(row.entity_id)}
                @keydown=${this.onKey(row.entity_id)}
            >
                <div class="info">
                    <div class="name">${row.name}</div>
                    ${this.versions(row.installed, row.latest, row.old)}
                </div>
                ${end === nothing ? nothing : html`<div class="end">${end}</div>`}
            </div>
            ${status === "failed" ? html`<div class="errline">${install?.error || this.text("common.not_installed", { version: row.installed })}</div>` : nothing}
        `;
    }

    /**
     * A sensor counting waiting updates, with its count. One with a list opens to it, as a bunch opens to its rows, and
     * one without opens its entity.
     */
    private countRow(row: Row): TemplateResult {
        const items = row.items ?? [];
        if (items.length === 0) {
            return html`<div
                class="row"
                role="button"
                tabindex="0"
                @click=${() => this.moreInfo(row.entity_id)}
                @keydown=${this.onKey(row.entity_id)}
            >
                <div class="info">
                    <div class="name">${row.name}</div>
                    ${this.quantity(row)}
                </div>
            </div>`;
        }
        const key = `list\u0000${row.entity_id}`;
        const isOpen = this.opened.has(key);
        return html`
            <button class="sum" aria-expanded=${isOpen ? "true" : "false"} @click=${() => this.toggle(key)}>
                <span class="info"><span class="name">${row.name}</span>${this.quantity(row)}</span>
                <span class="end"
                    ><span class="chev-end"><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></span
                ></span>
            </button>
            ${this.fold(isOpen, html`<div class="grp-body kids">${items.map((item) => html`<div class="item">${item}</div>`)}</div>`)}
        `;
    }

    /** A problem sensor that is on, with what its list says the problem is. */
    private problemRow(row: Row): TemplateResult {
        const items = row.items ?? [];
        return html`
            <div class="row" role="button" tabindex="0" @click=${() => this.moreInfo(row.entity_id)} @keydown=${this.onKey(row.entity_id)}>
                <div class="info"><div class="name">${row.name}</div></div>
                <div class="end"><ha-icon class="alert" icon="mdi:alert-circle-outline"></ha-icon></div>
            </div>
            ${items.length > 0 ? html`<div class="noteline">${items.map((item) => html`<div>${item}</div>`)}</div>` : nothing}
        `;
    }

    private quantity(row: Row): TemplateResult {
        return html`<span class="ver qty ${row.old ? "old" : ""}">${row.quantity}</span>`;
    }

    private currentRow(row: Row): TemplateResult {
        return html`<div
            class="row sib muted"
            role="button"
            tabindex="0"
            @click=${() => this.moreInfo(row.entity_id)}
            @keydown=${this.onKey(row.entity_id)}
        >
            <div class="info"><div class="name">${row.name}</div></div>
            <div class="end"><span class="ver">${row.kind === "count" ? row.quantity : row.installed}</span></div>
        </div>`;
    }

    /**
     * A group's devices out of reach: a muted line at the group's end, set apart by a rule, that opens to them. Their
     * versions may be unknown while they're away.
     */
    private unreachableLine(group: Group, rows: Row[]): TemplateResult | typeof nothing {
        if (rows.length === 0) {
            return nothing;
        }
        const key = `${group.key}\u0000unreachable`;
        const isOpen = this.opened.has(key);
        return html`
            <div class="off-line">
                <ha-icon icon="mdi:lan-disconnect"></ha-icon>
                <span class="grow">${this.text("common.unreachable_count", { n: rows.length })}</span>
                ${this.toggleButton(isOpen, () => this.toggle(key))}
            </div>
            ${this.fold(
                isOpen,
                html`<div class="grp-body muted">
                    ${keyed(
                        rows,
                        (row) =>
                            html`<div
                                class="row sib"
                                role="button"
                                tabindex="0"
                                @click=${() => this.moreInfo(row.entity_id)}
                                @keydown=${this.onKey(row.entity_id)}
                            >
                                <div class="info">
                                    <div class="name">${row.name}</div>
                                    ${row.latest && row.latest !== row.installed ? this.versions(row.installed, row.latest) : nothing}
                                </div>
                                <div class="end"><span class="off-state">${this.text("status.unreachable")}</span></div>
                            </div>`,
                    )}
                </div>`,
            )}
        `;
    }

    /** Content that slides open and shut. A shut one stays in the page, so the change can be animated. */
    private fold(isOpen: boolean, content: TemplateResult): TemplateResult {
        return html`<div class="fold ${isOpen ? "open" : ""}" ?inert=${!isOpen}>
            <div class="fold-in">${content}</div>
        </div>`;
    }

    private versions(from: string | undefined, to: string, old = false): TemplateResult {
        return html`<span class="ver ${old ? "old" : ""}"
            >${
                from
                    ? html`<span class="old"
                          >${from} <span class="arrow"><ha-icon icon="mdi:arrow-right"></ha-icon>→</span></span
                      > `
                    : html`<span class="arrow"><ha-icon icon="mdi:arrow-right"></ha-icon>→</span>&nbsp;`
            }<span class="new">${to}</span></span
        >`;
    }

    private pill(status: "running" | "done" | "failed"): TemplateResult {
        return html`<span class="pill ${status}">
            ${status === "running" ? html`<ha-icon class="spin" icon="mdi:sync"></ha-icon>` : nothing}${this.text(`status.${status}`)}
        </span>`;
    }

    /** One line under the title: what is installing, what failed, or how much is waiting. */
    private statusLine(active: Shown[], runs: Install[]): string {
        const names = (status: Status) =>
            active
                .filter((s) => s.status === status)
                .map((s) => s.row.name)
                .join(", ");
        const progress = this.running && runs.length > 0 ? this.runAt(runs) : "";
        if (names("running")) {
            return [this.text("common.updating", { name: names("running") }), progress].filter(Boolean).join(" · ");
        }
        if (this.running) {
            return [this.text("common.update_all_running"), progress].filter(Boolean).join(" · ");
        }
        if (names("failed")) {
            return this.text("common.failed", { name: names("failed") });
        }
        // A problem, such as a reboot, isn't an update, so it is counted apart.
        const pending = active.filter((s) => s.row.pending && s.row.kind !== "problem").length;
        const problems = active.filter((s) => s.row.pending && s.row.kind === "problem").length;
        const parts = [
            pending > 0 ? this.text("common.pending_count", { n: pending }) : "",
            problems > 0 ? this.text("common.attention_count", { n: problems }) : "",
        ].filter(Boolean);
        return parts.length > 0 ? parts.join(" · ") : this.text("common.all_updated");
    }

    /** Whether one of the run's rows is installing now: the queue sensor's word, or the entity's own without one. */
    private runInstalling(runs: Install[]): boolean {
        if (runs.some((i) => i.queued)) {
            return runs.some((i) => i.doneAt === undefined && i.queued === "running");
        }
        return [...this.installs.entries()].some(
            ([id, i]) => i.by === "run" && i.doneAt === undefined && this.hass?.states[id]?.attributes.in_progress,
        );
    }

    /** Where the run is, as its bar shows it: the rows it is past, and the one installing now. */
    private runAt(runs: Install[]): string {
        const at = Math.min(runs.length, handled(runs) + (this.runInstalling(runs) ? 1 : 0));
        return this.text("common.progress", { at, n: runs.length });
    }

    /** A thin bar with a segment per row of the run, coloured by how it is going. */
    private progress(runs: Install[]): TemplateResult {
        if (runs.some((i) => i.queued)) {
            return html`<div class="bar" role="presentation">
                ${runs.map((i) => html`<span class="seg ${i.doneAt !== undefined ? "done" : i.queued}"></span>`)}
            </div>`;
        }
        const done = runs.filter((i) => i.doneAt !== undefined).length;
        const running = this.runInstalling(runs);
        return html`<div class="bar" role="presentation">
            ${runs.map((_, index) => html`<span class="seg ${index < done ? "done" : index === done && running ? "running" : ""}"></span>`)}
        </div>`;
    }

    /**
     * A row as shown, with how its install goes. A finished one reads from the version it moved from to the one it has.
     * One the card follows that has no versions while it is away reads as it did when its install started, so it stays
     * in its bunch too.
     */
    private shown(row: Row): Shown {
        const install = this.installs.get(row.entity_id);
        const status = statusOf(row, install, this.now);
        if (!install) {
            return { row, status };
        }
        const away = !row.latest;
        const base = away ? { ...row, software: install.software, softwareKey: install.softwareKey } : row;
        if (status === "done") {
            return { row: { ...base, installed: install.from, latest: away ? install.to : row.installed }, status, install };
        }
        return { row: away ? { ...base, installed: install.from, latest: install.to } : row, status, install };
    }

    private toggle(key: string): void {
        const opened = new Set(this.opened);
        if (!opened.delete(key)) {
            opened.add(key);
        }
        this.opened = opened;
        this.slide();
    }

    private async install(event: Event, row: Row): Promise<void> {
        // The button is its own thing to click; the row under it opens the entity.
        event.stopPropagation();
        if (!this.hass) {
            return;
        }
        this.installs = new Map(this.installs).set(row.entity_id, { ...startOf(row), by: "row" });
        this.now = Date.now();
        let error: string | undefined;
        try {
            // Home Assistant answers when the install has ended, which for a device can take minutes.
            await this.hass.callService("update", "install", {}, { entity_id: row.entity_id });
        } catch (e) {
            error = e instanceof Error ? e.message : String((e as { message?: unknown })?.message ?? e);
        }
        const install = this.installs.get(row.entity_id);
        if (install?.by === "row") {
            this.installs = new Map(this.installs).set(row.entity_id, { ...install, settled: Date.now(), error });
        }
    }

    /** Runs a configured action the way the dashboard runs any card's, confirmation and all. */
    private act(action: ActionConfig): void {
        this.dispatchEvent(
            new CustomEvent("hass-action", { detail: { config: { tap_action: action }, action: "tap" }, bubbles: true, composed: true }),
        );
    }

    /** Whether finished or failed rows are on show that can be put away. Those of a queue sensor need an action that empties it. */
    private clearable(active: Shown[]): boolean {
        const ended = active.filter((s) => s.status === "done" || s.status === "failed");
        return ended.length > 0 && (!ended.some((s) => s.install?.queued) || !!realAction(this.config!.clear_action));
    }

    /** Puts the finished and failed rows away. A queue sensor's go once its action has emptied it, on every screen. */
    private clear = (): void => {
        const installs = [...this.installs];
        this.installs = new Map(installs.filter(([, install]) => install.queued));
        const action = realAction(this.config!.clear_action);
        if (action && this.installs.size > 0) {
            this.act(action);
        }
    };

    private stop(script: string): void {
        this.act({
            action: "perform-action",
            perform_action: "script.turn_off",
            target: { entity_id: script },
            confirmation: { text: this.text("common.stop_confirm") },
        });
    }

    private onKey(entityId: string): (event: KeyboardEvent) => void {
        return (event) => {
            if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
                event.preventDefault();
                this.moreInfo(entityId);
            }
        };
    }

    private moreInfo(entityId: string): void {
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    private text(key: string, values: Record<string, string | number> = {}): string {
        return translate(this.language(), key).replace(/\{(\w+)\}/g, (match, name: string) =>
            name in values ? String(values[name]) : match,
        );
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static get styles(): CSSResultGroup {
        return [
            lookHeader,
            lookLine,
            lookMessage,
            lookScroll,
            css`
                /* A column held to its rows: the header and the bottom line stay put and the list scrolls. */
                ha-card {
                    /* ha-card's own transition covers every property, so a change of its height would animate. */
                    transition: none;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    padding: 16px;
                    container-type: inline-size;
                    --uc-info: var(--info-color, #039be5);
                    --uc-neutral: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    /* How far a row's hover reaches past its text. */
                    --uc-tint: 6px;
                }

                /* Under 400 px the card's padding is 12 px. A hover still reaches 4 px. */
                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                    --uc-tint: 4px;
                }

                /* The scrollbar is 1 px out of the padding's middle, so it stays off a row's hover. */
                .narrow .list {
                    --look-before-bar: 5px;
                }

                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    padding: 0;
                    text-align: left;
                    cursor: pointer;
                }

                button:focus-visible,
                .row:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: -2px;
                }

                .action:focus-visible,
                .refresh:focus-visible,
                .show:focus-visible,
                .install:focus-visible {
                    outline-offset: 1px;
                }

                /* The disc before the title takes the colour of the card's state. Green is for nothing to do. */
                :is(.hd-icon, .line-tone).current {
                    --look-state: var(--success-color, #43a047);
                }

                :is(.hd-icon, .line-tone):is(.pending, .running) {
                    --look-state: var(--uc-info);
                }

                :is(.hd-icon, .line-tone):is(.unreachable, .problem) {
                    --look-state: var(--warning-color, #ffa600);
                }

                :is(.hd-icon, .line-tone).failed {
                    --look-state: var(--error-color, #db4437);
                }

                /* The line says the card's status in the state's colour, as the disc beside it. Not named line, which
                   when_quiet's line already is. */
                .line-tone {
                    color: var(--look-state);
                }

                .as-line .warns {
                    color: var(--warning-color, #ffa600);
                }

                /* On a narrow line the button is its icon, as the header's on a tight card. */
                .look-line-iconic .action {
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    border-radius: 50%;
                    justify-content: center;
                    --mdc-icon-size: 20px;
                }

                .look-line-iconic .action ha-icon {
                    display: inline-flex;
                }

                /* With no title, the status line takes its place beside the icon, at its own size. */
                .hd-title.hd-status {
                    font-size: 12px;
                    line-height: 16px;
                }

                /* The texts above the list and the line under it keep to one line, cut short with their text as a tooltip. */
                .hd-sub,
                .grp-name,
                .switch-text {
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                /* The card's one call to action, so it looks like one on any theme. */
                .action {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 12px;
                    line-height: 18px;
                    font-weight: 500;
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                    border-radius: 999px;
                    padding: 5px 12px;
                    white-space: nowrap;
                    --mdc-icon-size: 16px;
                }

                .action ha-icon {
                    display: none;
                }

                /* Stopping the run: the error colour says that it ends something. */
                .action.ghost {
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                }

                .action.ghost ha-icon {
                    display: inline-flex;
                }

                .action:disabled {
                    opacity: 0.5;
                    cursor: default;
                }

                .refresh {
                    flex: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    border-radius: 50%;
                    color: var(--secondary-text-color);
                    --mdc-icon-size: 20px;
                }

                .refresh ha-icon {
                    display: inline-flex;
                }

                .refresh:disabled {
                    cursor: default;
                }

                .bar {
                    flex: none;
                    display: flex;
                    gap: 3px;
                    margin-top: 8px;
                }

                .seg {
                    flex: 1 1 0;
                    height: 4px;
                    border-radius: 2px;
                    background-color: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    transition: background-color 0.6s ease-out;
                }

                .seg.running {
                    background-color: color-mix(in srgb, var(--uc-info) 60%, transparent);
                }

                .seg.done {
                    background-color: var(--success-color, #43a047);
                }

                .seg.failed {
                    background-color: var(--error-color, #db4437);
                }

                /*
                 * The room above it is a margin, so the scrollbar starts where the first row does. A row's hover reaches
                 * past its text at both ends: the list makes room for it at its start, and at its end it is the room the
                 * scrollbar leaves.
                 */
                .list {
                    flex: 1 1 auto;
                    min-height: 0;
                    margin-top: 10px;
                    margin-inline-start: calc(-1 * var(--uc-tint));
                    padding-inline-start: var(--uc-tint);
                }

                /*
                 * The scrollbar starts and ends where the list's content does: at a panel's edge, and otherwise at the
                 * text of the first and last rows, whose paddings the track leaves out.
                 */
                .list::-webkit-scrollbar-track {
                    margin-block: 4px;
                }

                .list:has(.quiet-sum)::-webkit-scrollbar-track {
                    margin-block: 13px;
                }

                .list:has(.group:last-child > :is(.report, .missing, .fold.open):last-child)::-webkit-scrollbar-track {
                    margin-bottom: 8px;
                }

                .list:has(.grp-h)::-webkit-scrollbar-track {
                    margin-block: 0;
                }

                /* Following its content, the list is as tall as its rows, up to the height the config gives it. */
                .follows > .list {
                    flex: 0 1 auto;
                    max-height: var(--uc-list);
                }

                /* The list's end keeps off the line under it. */
                .list + .switch {
                    margin-top: 8px;
                }

                /* Following its content, the line under the list is at the card's end, whatever a whole row leaves over. */
                .follows > .list:not(:last-child) {
                    margin-bottom: 8px;
                }

                .follows > .list + .switch {
                    margin-top: auto;
                }

                /* The card slides to its new height with the fold that changes it. */
                ha-card.look-sliding {
                    transition: min-height var(--ha-animation-duration-normal, 250ms) ease;
                }

                .fold {
                    display: grid;
                    grid-template-rows: 0fr;
                    min-width: 0;
                    transition: grid-template-rows var(--ha-animation-duration-normal, 250ms) ease;
                }

                .fold.open {
                    grid-template-rows: 1fr;
                }

                /* It clips what slides, so it reaches as far as a row's hover does. */
                .fold-in {
                    min-height: 0;
                    overflow: hidden;
                    margin: 0 calc(-1 * var(--uc-tint));
                    padding: 0 var(--uc-tint);
                }

                /* Side by side when there is room, each group laid out by its own width. */
                .group {
                    container-type: inline-size;
                    min-width: 0;
                }

                /* From 700 px of card, less its padding and border. */
                @container (min-width: 666px) {
                    .cols {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        column-gap: 16px;
                        align-items: start;
                    }

                    /* A group with nothing waiting, while shut, leaves its column to those that have something. */
                    .cols > .fold:not(.open) {
                        order: 1;
                    }
                }

                .grp-h {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 6px 0 7px;
                    font-size: 14px;
                    line-height: 18px;
                    font-weight: 600;
                }

                /*
                 * Where a group has a heading, the groups are 10 px apart. Each has the room above it and the list takes
                 * the first one's back, so a column's first group is at the list's top wherever it is among them.
                 */
                .cols:has(.grp-h) {
                    margin-top: -10px;
                }

                .cols:has(.grp-h) > .fold > .fold-in > .group,
                .cols:has(.grp-h) > .group {
                    margin-top: 10px;
                }

                .grp-h .count {
                    margin-left: 0;
                    font-weight: 400;
                }

                /*
                 * A named group is a panel, its name the first line, so what belongs to the group is plain to see. A lit
                 * row keeps at least 4 px off its every side, and the name has as much room under it as above.
                 */
                .panel {
                    padding: 4px calc(var(--uc-tint) + 4px) 2px;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                /*
                 * A rule above each row and bunch but a panel's first, which is under the panel's edge or its heading. It
                 * is a line of its own, as wide as the row's text, as one drawn by the row would bend with its corners.
                 */
                .panel .row:not(.sib),
                .panel .sum,
                .group + .group > .quiet-sum {
                    position: relative;
                }

                .panel .row:not(.sib)::before,
                .panel .sum::before,
                .group + .group > .quiet-sum::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: var(--uc-tint);
                    right: var(--uc-tint);
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                }

                .panel > .sum:first-child::before,
                .panel > .grp-h + .sum::before,
                .panel > :is(.grp-body:first-child, .grp-h + .grp-body) > .row:first-child::before {
                    content: none;
                }

                /* What a bunch or a count opens to is a level under it. */
                .kids {
                    padding-left: 16px;
                }

                .row,
                .sum {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    width: calc(100% + 2 * var(--uc-tint));
                    box-sizing: border-box;
                    margin: 0 calc(-1 * var(--uc-tint));
                    /* A pixel more above than under, as the lit area is: what the row holds is in the lit area's middle. */
                    padding: 3px var(--uc-tint) 2px;
                    border-radius: 8px;
                    min-height: 40px;
                    cursor: pointer;
                }

                /*
                 * What lights on hover is drawn inside the row and reaches 4 px past the row's text at both ends, which
                 * keeps it off the scrollbar. It is 2 px off the rule above the row and the one under it.
                 */
                .row {
                    position: relative;
                    /* Keeps the lit area behind the row's own content and in front of what is behind the row. */
                    isolation: isolate;
                }

                .row::after {
                    content: "";
                    position: absolute;
                    inset: 3px calc(var(--uc-tint) - 4px) 2px;
                    z-index: -1;
                    border-radius: 8px;
                }

                .sum {
                    min-height: 44px;
                }

                /*
                 * A fold's chevron at a row's end stands where the row's content ends, as the row's start does. The
                 * arrow is narrower than its 20 px icon, so the icon is in a box that shows 15 px of it: pointing right
                 * the arrow ends 2 px short of the box's end, pointing down at it. The box clips, so the icon's corners
                 * reach nowhere as it turns, and nothing scrolls sideways for them.
                 */
                .chev-end {
                    flex: none;
                    width: 15px;
                    height: 20px;
                    overflow: hidden;
                }

                .chev-end > .chev {
                    display: flex;
                    width: 20px;
                }

                /* Points right while its fold is shut and turns down as it opens. */
                .chev {
                    flex: none;
                    --mdc-icon-size: 20px;
                    color: var(--secondary-text-color);
                    transition: transform var(--ha-animation-duration-normal, 250ms) ease;
                }

                .sum[aria-expanded="true"] .chev {
                    transform: rotate(90deg);
                }

                .info {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: block;
                }

                /* Names and versions wrap rather than being cut. */
                .name,
                .ver {
                    display: block;
                    line-height: 1.3;
                    overflow-wrap: anywhere;
                }

                .name {
                    font-size: 14px;
                }

                .ver {
                    font-family: var(--ha-font-family-code, ui-monospace, monospace);
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }

                .ver .new {
                    color: var(--primary-color);
                    font-weight: 500;
                }

                /*
                 * The old version with its arrow and the new one each break inside only when wider than the line, so a version
                 * that doesn't fit on one line has the new one whole on a line of its own.
                 */
                .ver .old,
                .ver .new {
                    display: inline-block;
                    max-width: 100%;
                }

                /*
                 * The monospace font's arrow is a small dash low on the line, so an icon centred on the digits is drawn in its
                 * place. The arrow stays as text, for reading aloud and copying. Clipped, the box's baseline is its bottom
                 * edge, which puts the icon's middle on the digits' middle. The box is as wide as the arrow's own 9.3 px, so the
                 * line is hardly longer than with the font's arrow.
                 */
                .ver .arrow {
                    display: inline-block;
                    overflow: hidden;
                    width: 10px;
                    height: 14px;
                    vertical-align: -2.5px;
                    font-size: 0;
                    --mdc-icon-size: 14px;
                }

                .ver .arrow ha-icon {
                    display: block;
                    margin-left: -2px;
                }

                .end {
                    flex: none;
                    max-width: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    gap: 6px;
                    color: var(--secondary-text-color);
                }

                /* A group's row while nothing waits: its counts are at its end, and go under its name where they don't fit beside it. */
                .quiet-sum {
                    flex-wrap: wrap;
                    row-gap: 0;
                }

                .quiet-sum .info {
                    flex: 1 0 auto;
                    max-width: 100%;
                }

                .quiet-sum .end {
                    max-width: 100%;
                    margin-left: auto;
                    flex-wrap: wrap;
                    gap: 0 8px;
                    font-size: 12px;
                    white-space: nowrap;
                }

                .away {
                    color: var(--warning-color, #ffa600);
                }

                /* An opened group's panel keeps off the rule of the group after it. */
                .quiet-sum ~ .fold .panel {
                    margin-bottom: 8px;
                }

                .report {
                    font-size: 12px;
                    line-height: 20px;
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .missing {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 12px;
                    line-height: 20px;
                    color: var(--secondary-text-color);
                    --mdc-icon-size: 16px;
                }

                :is(.missing, .off-line) > ha-icon {
                    flex: none;
                    display: flex;
                }

                .missing-text {
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .off-line > .look-ids-button {
                    margin-inline-start: -4px;
                }

                ha-card > .missing {
                    margin-top: 8px;
                }

                .group > .missing:first-child {
                    padding-top: 6px;
                }

                :is(.report, .missing):last-child {
                    margin-bottom: 6px;
                }

                .muted {
                    opacity: 0.62;
                }

                .count {
                    display: inline-block;
                    font-size: 12px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                    background: var(--uc-neutral);
                    border-radius: 999px;
                    padding: 0 8px;
                    margin-left: 6px;
                    white-space: nowrap;
                }

                /* Out by 2 px, which leaves its 28 px hover disc 4 px from the lit row's end, as the text is from its start. */
                .install {
                    margin-right: -2px;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    color: var(--secondary-text-color);
                    display: grid;
                    place-items: center;
                    --mdc-icon-size: 20px;
                }

                .install:disabled {
                    opacity: 0.35;
                    cursor: default;
                }

                .pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 3px;
                    font-size: 12px;
                    line-height: 18px;
                    border-radius: 999px;
                    padding: 0 8px;
                    white-space: nowrap;
                    --mdc-icon-size: 12px;
                }

                .pill.running {
                    background: color-mix(in srgb, var(--uc-info) 15%, transparent);
                    color: var(--uc-info);
                }

                .pill.done {
                    background: color-mix(in srgb, var(--success-color, #43a047) 15%, transparent);
                    color: var(--success-color, #43a047);
                }

                .pill.failed {
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                    color: var(--error-color, #db4437);
                }

                .pill.off {
                    background: var(--uc-neutral);
                    color: var(--secondary-text-color);
                }

                .spin {
                    animation: spin 1.4s linear infinite;
                }

                @keyframes spin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                /* A notice belongs to the row above it: it keeps off that row's hover and is as wide as it. */
                .errline {
                    margin: 2px -4px;
                    padding: 6px 9px;
                    border-radius: 8px;
                    font-size: 12px;
                    color: var(--error-color, #db4437);
                    background: color-mix(in srgb, var(--error-color, #db4437) 10%, transparent);
                }

                /* A count reads as a quantity rather than a version. */
                .ver.qty {
                    font-family: inherit;
                }

                /* The oldest update has waited too long. */
                .ver.old,
                .ver.old .new {
                    color: var(--warning-color, #ffa600);
                }

                /* A line of a count's list, such as a package with its version. */
                .item {
                    padding: 1px 12px;
                    font-family: var(--ha-font-family-code, ui-monospace, monospace);
                    font-size: 12px;
                    line-height: 1.5;
                    color: var(--secondary-text-color);
                    overflow-wrap: anywhere;
                }

                .grp-body .item:last-child {
                    padding-bottom: 6px;
                }

                .alert {
                    color: var(--warning-color, #ffa600);
                    --mdc-icon-size: 20px;
                }

                .noteline {
                    margin: 2px -4px;
                    padding: 6px 9px;
                    border-radius: 8px;
                    font-size: 12px;
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--warning-color, #ffa600) 14%, transparent);
                    overflow-wrap: anywhere;
                }

                .row.sib {
                    min-height: 26px;
                    padding-top: 1px;
                    padding-bottom: 1px;
                    flex-wrap: wrap;
                    row-gap: 0;
                }

                .row.sib .name {
                    font-size: 13px;
                }

                .row.sib .info {
                    flex: 1 0 auto;
                    max-width: 100%;
                }

                .row.sib .end {
                    margin-left: auto;
                    max-width: 100%;
                }

                /*
                 * A rule above it keeps it apart from the rows before it. With the panel's 2 px, it has as much room under it
                 * as above it.
                 */
                .off-line {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    width: 100%;
                    box-sizing: border-box;
                    margin-top: 6px;
                    padding: 8px 0 6px;
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                    font-size: 12px;
                    color: var(--secondary-text-color);
                    --mdc-icon-size: 16px;
                }

                /* The unreachable ones after those not found share the rule over both. */
                .off-line + .off-line {
                    margin-top: 0;
                    padding-top: 0;
                    border-top: 0;
                }

                .off-state {
                    font-size: 12px;
                    white-space: nowrap;
                }

                .grow {
                    flex: 1 1 auto;
                }

                .switch {
                    flex: none;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 8px;
                    width: 100%;
                    box-sizing: border-box;
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                    padding-top: 9px;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }

                /* Tiles as in the look rules: two to a row, each a name over its value. */
                .tiles {
                    flex: none;
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 8px;
                    margin-top: 10px;
                }

                .tile {
                    min-width: 0;
                    padding: 8px 10px;
                    border-radius: 12px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                .tile-name,
                .tile-value {
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .tile-name {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                .tile-value {
                    font-size: 24px;
                    line-height: 30px;
                }

                .tile.warns .tile-value {
                    color: var(--warning-color, #ffa600);
                }

                /* While nothing waits and the groups have no rows of their own, the line of those up to date is above the list. */
                .switch.quiet {
                    margin-top: 10px;
                }

                /* In a group under 374 px wide, what a bunch opens to gives some of its room back. */
                @container (max-width: 374px) {
                    .kids {
                        padding-left: 10px;
                    }
                }

                /* Where the button's text would cut the title short, as measured, the button is only its icon. */
                .tight .action {
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    border-radius: 50%;
                    justify-content: center;
                    --mdc-icon-size: 20px;
                }

                .tight .action ha-icon {
                    display: inline-flex;
                }

                .tight .action span {
                    display: none;
                }

                /*
                 * A waiting row's or a bunch's version goes beside its name when every one fits there, as measured, on one
                 * line. Its name wraps between words only, as its longest word was measured to fit.
                 */
                .beside .row:not(.sib) > .info,
                .beside .sum > .info {
                    display: flex;
                    align-items: baseline;
                    justify-content: space-between;
                    gap: 16px;
                }

                .beside .row:not(.sib) > .info > .name,
                .beside .sum > .info > .name {
                    overflow-wrap: break-word;
                }

                .beside .row:not(.sib) > .info > .ver,
                .beside .sum > .info > .ver {
                    flex: none;
                    white-space: nowrap;
                    text-align: end;
                }

                /*
                 * With install buttons in the list, the rows without one keep its 32 px and the gap free,
                 * so every version ends at the same line, less what the button stands out by. A pill is as wide as its text, so its
                 * row keeps none.
                 */
                .beside:has(.list .install) .row:not(.sib, :has(> .end)),
                .beside:has(.list .install) .row.sib:has(> .end > .ver) {
                    padding-right: calc(var(--uc-tint) + 40px);
                }

                /* Measuring: each name at its longest word, never broken inside one, beside its whole version. */
                .measuring .row:not(.sib) > .info > .name,
                .measuring .sum > .info > .name {
                    flex: none;
                    width: min-content;
                    overflow-wrap: normal;
                }

                .grp-name {
                    flex: 0 1 auto;
                }

                /* A touch leaves nothing lit, and nothing lights in the primary colour, which is for what is chosen. */
                @media (hover: hover) {
                    /* A row opens its entity. */
                    .row:hover::after {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }

                    .sum:hover .chev,
                    .show:hover {
                        color: var(--primary-text-color);
                    }

                    /* A click of its own on a row that is lit already, so its disc is a tint on the row's. */
                    .install:not(:disabled):hover {
                        color: var(--primary-text-color);
                        /* 28 px inside the button's 32, which keeps the disc off the lit row's edges. */
                        background: radial-gradient(
                            closest-side,
                            color-mix(in srgb, var(--secondary-text-color) 24%, transparent) calc(100% - 2.5px),
                            transparent calc(100% - 2px)
                        );
                    }

                    .refresh:not(:disabled):hover {
                        color: var(--primary-text-color);
                        background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    }

                    .action.ghost:not(:disabled):hover {
                        filter: none;
                        background: color-mix(in srgb, var(--error-color, #db4437) 26%, transparent);
                    }

                    .action:not(:disabled):hover {
                        filter: brightness(1.1);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .spin {
                        animation: none;
                    }

                    .fold,
                    .chev,
                    .seg,
                    ha-card.look-sliding {
                        transition: none;
                    }
                }
            `,
            fadeStyles,
        ];
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "updates-card": UpdatesCard;
    }
}
