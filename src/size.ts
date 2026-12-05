/**
 * The card's height, in a sections view's rows. Its list is its only part of varying height. Left to itself the card is
 * as tall as its content, on whole rows, with its list no taller than `list_rows`, past which the list scrolls. Held to
 * rows, by a sections view's layout tab or by `rows`, it is that tall whatever it holds, and its list has the room left.
 */

// A sections view's row and the gap between two, in pixels.
const ROW_PX = 56;
const ROW_GAP_PX = 8;

/**
 * The least rows the card can be held to. At the narrowest the card's columns give, they fit the header, the status
 * line, a group's header, one waiting row with its name and versions wrapped, and the line of those up to date.
 */
export const MIN_ROWS = 5;

/** The list's greatest height while the card follows its content, in rows. */
export const DEFAULT_LIST_ROWS = 4;

/** The options the card had for its height before it was given in rows. */
const REMOVED_OPTIONS = ["height_mode", "height", "max_height", "row_step", "scroll_indicator"];

export interface SizeConfig {
    /** The card held to this many rows, for a view with no layout tab. Rows set in a sections view's layout tab win. */
    rows?: number | null;
    /** The list's greatest height in rows while the card follows its content. */
    list_rows?: number | null;
    grid_options?: { rows?: unknown };
    layout_options?: { grid_rows?: unknown };
}

/** The removed options a configuration still has. */
export function removedOptions(config: object): string[] {
    return REMOVED_OPTIONS.filter((name) => name in config);
}

/** Left out, or left empty in YAML, the card follows its content. */
export function validRows(config: SizeConfig): boolean {
    const rows = config.rows;
    return rows === undefined || rows === null || (Number.isInteger(rows) && rows >= MIN_ROWS);
}

export function validListRows(config: SizeConfig): boolean {
    const rows = config.list_rows;
    return rows === undefined || rows === null || (Number.isInteger(rows) && rows >= 1);
}

/** The rows set in the layout tab, in either form Home Assistant has saved them: a number, "auto", or nothing. */
function layoutRows(config: SizeConfig): unknown {
    return config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
}

/** The height of that many rows in pixels, the gaps between them included. */
function heightOf(rows: number): number {
    return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}

/** The whole rows a height takes, as a height in pixels. */
export function wholeRows(height: number): number {
    return heightOf(Math.max(1, Math.ceil((height + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX))));
}

/** The list's greatest height in pixels while the card follows its content. */
export function listHeight(config: SizeConfig): number {
    return (config.list_rows ?? DEFAULT_LIST_ROWS) * (ROW_PX + ROW_GAP_PX);
}

/**
 * The card's inline height, or nothing while it follows its content. A sections view's cell holds the card to the rows
 * of the layout tab, and the card fills it. The card's own `rows` hold it in pixels, wherever it is.
 */
export function heightStyle(config: SizeConfig, layout: string | undefined): string {
    if (layout === "grid" && typeof layoutRows(config) === "number") {
        return "height: 100%";
    }
    return typeof config.rows === "number" ? `height: ${heightOf(config.rows)}px` : "";
}

/** The card's height in a masonry view's units of 50 px. Following its content, it is counted with its list full. */
export function cardSize(config: SizeConfig): number {
    const set = layoutRows(config);
    const rows = typeof set === "number" ? set : config.rows;
    return Math.ceil((typeof rows === "number" ? heightOf(rows) : wholeRows(listHeight(config) + 2 * (ROW_PX + ROW_GAP_PX))) / 50);
}

/**
 * The heights of a card that follows its content on a sections view's rows: the card's, a whole number of rows, and the
 * list's when it scrolls, which then gets what the whole row leaves over. `rest` is all of the card but its list, `list`
 * the height of the list's content and `most` the most the list takes by its config.
 */
export function filledHeights(rest: number, list: number, most: number): { card: number; list?: number } {
    const content = rest + Math.min(list, most);
    const card = wholeRows(content - 0.01);
    return list > most ? { card, list: most + card - content } : { card };
}
