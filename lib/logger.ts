// A tiny structured logger — timestamps + level + context, in one line,
// so worker/server logs are grep-able in production without pulling in
// a dependency like winston/pino for a project this size.

type LogContext = Record<string, unknown>;

function log(level: "info" | "warn" | "error", message: string, context?: LogContext) {
  const entry = {
    time: new Date().toISOString(),
    level,
    message,
    ...context,
  };
  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const logger = {
  info: (message: string, context?: LogContext) => log("info", message, context),
  warn: (message: string, context?: LogContext) => log("warn", message, context),
  error: (message: string, context?: LogContext) => log("error", message, context),
};
