import type { FastifyInstance } from "fastify";

export type ChangeEvent = "add" | "change" | "unlink" | "addDir" | "unlinkDir";

export interface UdaneOptions {
    /**
     * Interface to bind.
     * @default "0.0.0.0"
     */
    host?: string;

    /**
     * Port to listen on (1-65535).
     * If busy, the next free port is used (up to 20 tries).
     * @default 5300
     */
    port?: number;

    /**
     * Folder to serve, relative to the current working directory.
     * @default "."
     */
    root?: string;

    /**
     * Extra folders served under a URL prefix.
     * @default {}
     */
    mount?: Record<string, string>;

    /**
     * Open a browser on start.
     * true uses the system default browser.
     */
    open?: boolean | string;

    /**
     * Custom browser commands.
     * @example { brave: ["brave-browser", "--incognito"] }
     */
    browser?: Record<string, string[]>;

    /**
     * Entry files tried for a directory.
     * @default ["index.html"]
     */
    index?: string[];

    /**
     * Send Access-Control-Allow-Origin: * on every response.
     * @default false
     */
    cors?: boolean;

    /**
     * Forward requests that match no file to another server.
     * @default ""
     */
    proxy?: string;

    /**
     * Swap changed CSS in place instead of reloading the page.
     * @default true
     */
    cssHotSwap?: boolean;

    /**
     * Milliseconds to wait after the last file change.
     * @default 100
     */
    debounce?: number;

    /**
     * Paths to watch, relative to root.
     * An empty array watches the whole root.
     * @default []
     */
    watch?: string[];

    /**
     * Names or patterns the watcher ignores.
     * @default ["node_modules", ".git", ".DS_Store", "*.log"]
     */
    ignore?: string[];

    /**
     * Print one line per page request.
     * @default true
     */
    logRequests?: boolean;

    /**
     * Log watched file changes.
     * @default true
     */
    logChanges?: boolean;

    /**
     * Called once per changed file after a batch settles,
     * right before the browser is told to reload.
     *
     * Only available through the API, not config files or CLI.
     */
    onChange?: (file: string, event: ChangeEvent) => void | Promise<void>;
}

export interface UdaneConfig {
    host: string;
    port: number;
    root: string;
    mount: Record<string, string>;
    open: boolean | string;
    browser: Record<string, string[]>;
    index: string[];
    cors: boolean;
    proxy: string;
    cssHotSwap: boolean;
    debounce: number;
    watch: string[];
    ignore: string[];
    logRequests: boolean;
    logChanges: boolean;
    configFiles: string[];
}

export interface UdaneServer {
    /** Fastify server instance. */
    app: FastifyInstance;

    /** Resolved, frozen configuration. */
    config: UdaneConfig;

    /** Originally requested port. */
    requestedPort: number;

    /** Actual listening port. */
    port: number;

    /** Stops the watcher and shuts down the server. Safe to call multiple times. */
    close: () => Promise<void>;
}

/**
 * Starts a live-reload development server.
 *
 * @throws Rejects if configuration is invalid or no free port is found.
 */
declare function udane(options?: UdaneOptions): Promise<UdaneServer>;

export = udane;
