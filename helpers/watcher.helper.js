const path = require("node:path");

const chokidar = require("chokidar");

const createIgnore = require("./ignore.helper");

// Polling checks every file on its own timer, so the changes of one build
// are detected spread over a full interval. Wait longer than that before
// sending anything, or one build becomes several reloads.
const POLL_INTERVAL = 200;

const report = (error) => {
    console.error("[-] onChange error:", error?.message ?? error);
};

/**
 * Watches config.watch and batches changes.
 * Once per batch:
 *   onChange(file, event)  for every changed file (optional, errors are caught)
 *   onMessage("reload" | "refreshcss")  "reload" always wins over "refreshcss"
 * Returns { close }.
 */
module.exports = function createWatcher(config, { onMessage, onChange } = {}) {
    const settle = Math.max(config.debounce, POLL_INTERVAL + 100);

    let timer = null;
    let pending = null;
    let closed = false;
    const changed = new Map(); // absolute path -> last event

    function notify(file, event) {
        try {
            // a returned promise is not awaited, only its errors are caught
            Promise.resolve(onChange(file, event)).catch(report);
        } catch (error) {
            report(error);
        }
    }

    function flush() {
        const message = pending;
        const files = [...changed];

        pending = null;
        changed.clear();

        if (config.logChanges && files.length) {
            if (files.length <= 5) {
                for (const [file, event] of files) {
                    console.log(
                        `[+] ${event} ${path.relative(process.cwd(), file)}`,
                    );
                }
            } else {
                console.log(`[+] ${files.length} files changed`);
            }
        }

        if (onChange) {
            for (const [file, event] of files) notify(file, event);
        }

        if (message && onMessage) onMessage(message);
    }

    function schedule(message, file, event) {
        if (closed) return;

        changed.set(file, event);
        if (pending !== "reload") pending = message;

        clearTimeout(timer);
        timer = setTimeout(flush, settle);
    }

    const watcher = chokidar
        .watch(config.watch, {
            ignored: createIgnore(config.ignore, config.watch),
            ignoreInitial: true,
            usePolling: true,
            interval: POLL_INTERVAL,
        })
        .on("all", (event, filepath) => {
            const file = path.resolve(filepath);
            const cssOnly =
                config.cssHotSwap &&
                event === "change" &&
                file.endsWith(".css");

            schedule(cssOnly ? "refreshcss" : "reload", file, event);
        })
        .on("error", (error) => {
            console.error("[-] watcher error:", error.message);
        });

    return {
        async close() {
            if (closed) return;
            closed = true;

            clearTimeout(timer);
            await watcher.close();
        },
    };
};
