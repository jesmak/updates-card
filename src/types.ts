import type { LovelaceCardConfig } from "./hass";
import type { SizeConfig } from "./list-size";

/**
 * One entity a group lists, with what its row reads from it. A count sensor's list and age, a problem sensor's
 * reason, and for any row when its source last reported.
 */
export interface EntityConfig {
    entity: string;
    /** The row's name, instead of the one the card gives it. */
    name?: string;
    /** The attribute of a count sensor that lists what waits. */
    list_attribute?: string;
    /** The attribute of a problem sensor that tells what the problem is, as a text or a list of them. */
    reason_attribute?: string;
    /**
     * The attribute of an update entity or a count sensor that tells how many days the oldest update has waited, and from how many
     * days on that is too long.
     */
    age_attribute?: string;
    age_days?: number;
    /** The attribute that tells when the entity's source last reported, as a date and time. */
    reported_attribute?: string;
}

/** The attributes an entity's row reads, which older configurations gave a whole group. */
export type RowAttributes = Omit<EntityConfig, "entity" | "name">;

/**
 * Where a group's rows come from. With `entities`, exactly those, which may also be
 * sensors that count waiting updates and binary sensors that tell of a problem. Otherwise every update entity that matches
 * the filters given: of the integration, in one of the areas, in none of the excluded areas, none of `exclude`, with
 * `names` for their rows.
 */
export interface SourceConfig {
    integration?: string;
    areas?: string[];
    exclude_areas?: string[];
    exclude?: string[];
    names?: NameConfig[];
    /** A plain entity id is still read, as older configurations list them so. */
    entities?: (string | EntityConfig)[];
}

/** A name of the user's own for one entity's row, instead of the one the card gives it. */
export interface NameConfig {
    entity: string;
    name: string;
}

/** A group: its heading, and its source. Older configurations gave it the row attributes for all its entities. */
export interface GroupConfig extends SourceConfig, RowAttributes {
    name?: string;
}

/** A Home Assistant action, as the frontend's `ui_action` selector writes it. */
export interface ActionConfig {
    action: string;
    perform_action?: string;
    /** The name the action had before `perform_action`, still found in older configurations. */
    service?: string;
    target?: { entity_id?: string | string[] };
    [key: string]: unknown;
}

export interface UpdatesCardConfig extends LovelaceCardConfig, SizeConfig {
    /** Shown at the top of the card. Without one the card is titled in the viewer's language. */
    title?: string;
    /** `auto` is the state's icon, `custom` the one in `icon`, or none without one. An `icon` without a mode is `custom`. */
    icon_mode?: IconMode;
    icon?: string;
    /** Whether the icon is in the state's colour, as it is by default. */
    icon_color?: boolean;
    /** Without groups, every update entity in one group without a name. */
    groups?: GroupConfig[];
    /** Where older configurations gave the names of every group's rows. */
    names?: NameConfig[];
    /** Set in YAML only, for a kiosk: what scrolls shows only its fading edges, and no scrollbar. */
    hide_scrollbar?: boolean;
    /** What the card shows while nothing waits: a row for each group, tiles of what there is, or one line. */
    when_quiet?: WhenQuiet;
    /** What "update all" does, such as a script that installs one device after another. Without it, there is no such button. */
    install_action?: ActionConfig;
    /** A sensor that keeps a run's queue, which the card then shows instead of following the script itself. */
    queue_entity?: string;
    /** What empties the queue sensor once its run is over. Without it, a run the sensor keeps can't be cleared from the card. */
    clear_action?: ActionConfig;
    /** What the header's refresh button does, such as a script that reads the versions again. Without it, there is no such button. */
    refresh_action?: ActionConfig;
    /** The whole card, or a single row with its status. */
    layout?: Layout;
    /** No buttons, for a dashboard nobody touches. A row still opens its entity's dialog. */
    read_only?: boolean;
}

/**
 * What a row is: an update entity, a sensor counting waiting updates (such as packages), or a binary sensor telling of a
 * problem, which shows only while it is on.
 */
export type RowKind = "update" | "count" | "problem";

/** An entity as the card shows it. Only an update entity has versions and can be installed. */
export interface Row {
    entity_id: string;
    kind: RowKind;
    name: string;
    /** The software being updated: the entity's `title`, else the row's name on a service, else its integration. */
    software: string;
    /** The integration and the software together, which a bunch's rows share. */
    softwareKey: string;
    installed: string;
    latest: string;
    pending: boolean;
    installing: boolean;
    canInstall: boolean;
    unreachable: boolean;
    /** A count sensor's state with its unit, such as "9 packages". */
    quantity?: string;
    /** What a count sensor's list attribute lists, or a problem sensor's reason attribute says. */
    items?: string[];
    /** Whether the oldest update has waited the group's `age_days` or longer. */
    old?: boolean;
    /** When the entity's source last reported, by the group's `reported_attribute`, in milliseconds. */
    reported?: number;
}

/** Three or more waiting rows of a group that update the same software to the same version. */
export interface Bunch {
    key: string;
    software: string;
    latest: string;
    /** The version every row moves from, or undefined when they don't all move from the same one. */
    from?: string;
    rows: Row[];
}

export interface Group {
    key: string;
    name?: string;
    rows: Row[];
    /** Every entity the group holds, a problem sensor that is off and so has no row included, for the card to watch. */
    entities: string[];
    /** The entities its list names that don't exist, or that the card has no row for. */
    missing: string[];
}

export type WhenQuiet = "groups" | "tiles" | "line";

export type Layout = "full" | "line";

export type IconMode = "auto" | "custom";

/** The first is the default. */
export const LAYOUTS: Layout[] = ["full", "line"];

/** The first is the default. */
export const ICON_MODES: IconMode[] = ["auto", "custom"];

export function iconModeOf(config: Pick<UpdatesCardConfig, "icon_mode" | "icon">): IconMode {
    return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

/** The first is the default. */
export const WHEN_QUIET: WhenQuiet[] = ["groups", "tiles", "line"];
