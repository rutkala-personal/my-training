// Agreed names of client/src/body/nearest.ts (BODY-006).
export interface Point { x: number; y: number }
/** One drawn piece of a muscle in the units of the figure; its rings are closed outlines. A muscle has a shape for each side and view. */
export interface Shape { id: string; rings: Point[][] }
/** scale: how many screen pixels one unit of the figure has. */
export declare function nearest(point: Point, shapes: Shape[], scale: number): string | null;
