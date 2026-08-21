import * as Sentry from "@sentry/react";

export const initSentry = () => {
  if (import.meta.env.PROD) {
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_DSN || "https://placeholder@sentry.io/placeholder",
      environment: "production",
      release: `superifa@${import.meta.env.VITE_APP_VERSION || '1.0.0'}`,
      integrations: [
        Sentry.browserTracingIntegration(),
        Sentry.replayIntegration({
          maskAllText: false,
          blockAllMedia: false,
        }),
      ],
      tracesSampleRate: 0.1,
      replaysSessionSampleRate: 0.1,
      replaysOnErrorSampleRate: 1.0,
      beforeSend(event, hint) {
        // Grouping logic or sensitive data stripping
        const error = hint.originalException;
        if (error && error.toString().includes("Permission denied")) {
          event.fingerprint = ["database-permission-denied"];
          event.level = "warning";
        }
        return event;
      },
    });
  }
};
