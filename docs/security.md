# Theme Benthic security guide

## Library and application boundaries

Use `to: '/users?id=1'` for internal routes, including fragments. Replace relative paths like `users` with root-relative paths. Move absolute destinations from `to` to `url` and replace scheme-relative links with explicit HTTPS. HTTP remains available for intranets. Prefer HTTPS wherever possible.

- Supply one destination per item. Use a command without a destination for an application action. Never interpret code supplied by a backend.
- The library rejects whitespace, control characters, backslashes, embedded credentials, non-web schemes and ambiguous destinations. Encode spaces in path components. Invalid items are disabled without an href or command and omitted from Spotlight. Development warnings omit the URL.
- `useRouting().Link` and `navigate` take internal paths only. This applies to native, custom and Next.js routing. Custom adapters must forward refs, target and rel, preserve replace behavior and avoid rewriting validated paths into external redirects. Blank targets receive `noopener noreferrer`.
- Applications must validate backend menu schemas, enforce their own trusted host and redirect rules and authorize each request on the server. Treat labels as text. Sanitize rich text with a maintained HTML sanitizer configured for allowed elements, attributes and URL schemes before rendering HTML. Do not pass raw backend HTML to React or use hidden menu entries to enforce permissions.
- Store only display preferences. Never store credentials, session identifiers or personal data in theme storage. Normalize backend values with `normalizeLayoutConfig`. Use `configStorage={null}` to disable persistence and `configLocked` to lock preferences. Locks control UI behavior only.

## Showcase deployment

The Showcase sets MIME sniffing protection, denies framing, limits cross-origin referrers and disables unused device and payment APIs. Clipboard and fullscreen are unchanged. These headers also cover API responses when CSP is off. The application suppresses X-Powered-By. Other applications must configure their own headers.

Production uses `report-only` by default. Development and tests default to `off`. Explicit `CSP_MODE` wins. The dynamic build supports all three modes. The proxy generates a fresh nonce per document and sends `private, no-store` for enabled HTML. Preserve these headers through intermediaries and never reuse HTML or a nonce between requests. Pass the document nonce to the startup script and provider. Mantine uses inline style attributes, so the policy permits `style-src-attr 'unsafe-inline'`. Style elements still require a nonce or an allowed source. Production scripts cannot use unsafe-eval.

1. Start in report-only mode. Inspect the browser console and network panel locally. No reporting endpoint or third-party reporting service is configured.
2. Check two HTML responses for distinct nonces and matching script attributes. Check HTML and API headers for duplicates. Exercise navigation, dialogs, tooltips, theme controls, Spotlight, icons, charts and the grid. Check hydration and policy errors at desktop and mobile sizes.
3. After deployment testing, set `CSP_MODE=enforce` and restart or replace the container. Repeat the checks. If a resource is blocked unexpectedly, restore `CSP_MODE=report-only` and restart the same build while investigating.
4. Terminate TLS at the reverse proxy. After verifying HTTPS, start HSTS with a short max-age and increase gradually to 31536000. Review subdomains and preload separately. Evaluate COOP, COEP and CORP against popup, OAuth and cross-origin resource needs before enabling them.

### Docker

```sh
docker build --build-arg CSP_MODE=report-only -t benthic-showcase .
docker run --rm --cap-drop=ALL --security-opt=no-new-privileges -p 127.0.0.1:3000:3000 -e CSP_MODE=report-only benthic-showcase
```

The builder and non-root standalone runner share the build argument default. Change the runtime environment variable for enforcement or rollback. The runner copies standalone output, static assets and public assets. Keep credentials outside the build context and keep the service behind the HTTPS proxy.

### File demo

Production selection displays browser File metadata locally. POST `/api/upload` returns 404 before the handler reads the request. Development accepts multipart requests containing up to five files, at most 5 MiB per file and 10 MiB for the entire encoded request including boundaries and fields. The handler returns 400 for malformed or empty input, 413 for limits and 415 for unsupported content types. It returns metadata without saving files. Keep the development server private.

## Regression checks

Run `pnpm test`, `node --test apps/showcase/*.test.mjs` (Node 24), `pnpm lint` and `pnpm build`. Review `pnpm audit --prod`, `pnpm audit --dev` and `pnpm audit` separately before release.

### Dependency review on 2026-12-27

The configured registry reported zero production findings and seven development findings. These are advisory counts for the workspace dependency graph. They do not establish exploitability or cover the container operating system. No versions were changed.

| Severity | Recommended minimum | Exposure in development or CI |
| --- | --- | --- |
| Critical (2) | tinypool 2.1.2 | Worker and run options can enable code execution in the presence of prototype pollution. Prioritize the test runner dependency chain. |
| High (1) | parse5 8.1.1 | Parsing crafted HTML can cause denial of service. Review DOM test tooling. |
| Moderate (3) | vitest 4.1.11 and @vitest/mocker 4.1.12 | Redirect mocks can expose local files. Manual mock registration can permit code injection. Upgrade the runner and mocker together and verify the resolved versions. |
| Low (1) | esbuild 0.28.1 | The Windows development server can expose files. Check the older transitive copy under tsup even when another copy is patched. |

Review compatibility before upgrading parent tools. Keep development servers private and isolate untrusted tests from credentials. Re-run all three audits after updating the lockfile in a separately approved change.
