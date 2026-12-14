import posthog from 'posthog-js';

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

if (token && host) {
  posthog.init(token, {
    api_host: host,
    defaults: '2026-05-30',
    opt_out_capturing_by_default: true,
    capture_pageview: 'history_change',
    autocapture: false,
    disable_session_recording: true,
    persistence: 'localStorage+cookie',
  });
}
