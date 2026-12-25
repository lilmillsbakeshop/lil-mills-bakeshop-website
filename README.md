# Lil' Mill's Bakeshop

Website for Lil' Mill's Bakeshop, a bakery in Colorado Springs.

This README is written for a developer who is new to the project (and maybe new to React Router or Chakra UI). It explains how the site is put together, why, and what to watch out for. If you read only one section before changing code, read [Rules that will save you pain](#rules-that-will-save-you-pain).

## Contents

1. [Status](#status)
2. [Tech stack](#tech-stack)
3. [Getting started](#getting-started)
4. [Project structure](#project-structure)
5. [How the site works](#how-the-site-works)
6. [Prerendering](#prerendering)
7. [Forms and server actions](#forms-and-server-actions)
8. [Validation with Zod](#validation-with-zod)
9. [Layout, theme and content](#layout-theme-and-content)
10. [Accessibility](#accessibility)
11. [Common tasks](#common-tasks)
12. [Rules that will save you pain](#rules-that-will-save-you-pain)
13. [Deployment and maintenance](#deployment-and-maintenance)
14. [Known limitations and roadmap](#known-limitations-and-roadmap)
15. [Glossary](#glossary)

## Status

The site is being built in phases.

- **Phase 1 (current): "Coming Soon".** A home page (a Hero band and a mailing list signup band), a Contact page, a navbar, a footer, and an "Order online" button that links to an external ordering page. Some business content is real (hours, address, phone, email); the rest is still **placeholder**.
- **Phase 2 (later):** the full site, including online ordering (with Square as the source of truth for products, inventory, orders and payments).

Two things are intentionally unfinished, and you should know about them before launch:

- **Both forms are wired to real services** (Contact sends email through Resend, the Home page signup adds people to Mailchimp), but they only work once the environment variables are set (see [Sending email](#sending-email-contact-form) and [Mailing list signup](#mailing-list-signup-subscribe-band)). Without them, each form shows a "couldn't send" message instead of pretending it worked. The variables are set up in Vercel and both forms have been tested on a preview deployment (see [Environment variables](#environment-variables-in-vercel)).
- **Styling is basic.** Colors, fonts and component styles are neutral placeholders. A branding pass will replace them (see [Layout, theme and content](#layout-theme-and-content)).

## Tech stack

| Tool | What it does here | Notes |
|---|---|---|
| [React](https://react.dev) 19 | Builds the UI out of components | |
| [React Router](https://reactrouter.com) 7, **framework mode** | Routing, server rendering, data loading, form handling | See [How the site works](#how-the-site-works). Docs: make sure the version selector says v7. |
| [Vite](https://vite.dev) | Dev server and build tool | React Router drives it for you. |
| [TypeScript](https://www.typescriptlang.org) | Types for everything | `npm run typecheck` checks them. |
| [Chakra UI](https://chakra-ui.com) v3 | Component library and styling system | **v3 is very different from v2**; many blog posts and AI answers describe v2. Use the v3 docs. |
| [Zod](https://zod.dev) 4 | Validates form submissions on the server | See [Validation with Zod](#validation-with-zod). |
| [Vercel](https://vercel.com) | Hosting. Server code runs as Vercel Functions | Uses the `@vercel/react-router` preset. |
| Node 24, npm | Runtime and package manager | Use npm (not Bun, pnpm or yarn). Node version is pinned in `.nvmrc`. |

**Why React Router 7 and not 8?** Version 8 exists, but the Vercel preset (`@vercel/react-router`) officially supports only 7 at the time of writing ([tracking issue](https://github.com/vercel/vercel/issues/16730)). We already turned on React Router 8's "future flags" in `react-router.config.ts`, so upgrading later should be small. Check that issue before upgrading.

## Getting started

**Prerequisites:** Node 24. If you use a version manager, it reads `.nvmrc` (for example `fnm use` or `nvm use`).

```sh
npm install        # install dependencies
npm run dev        # start the dev server (the terminal prints its address)
npm run typecheck  # check TypeScript types
npm run build      # production build (also prerenders pages)
```

Things worth knowing:

- **`npm run build` does not check types.** Run `npm run typecheck` before you commit. (It also regenerates the route types, see [Types for routes](#types-for-routes).)
- The first time you open the dev server, the browser console may show a few "Outdated Optimize Dep" errors while Vite prepares its cache. They go away on reload.
- There is no "preview the production build locally" script, because production uses Vercel's server setup. To test the real thing, use a Vercel preview deployment. (The prerendered pages in `build/client/` are plain HTML and can be served by any static server, but forms won't work there.)
- You only need environment variables to test **sending email or mailing list signups** locally (see [Sending email](#sending-email-contact-form) and [Mailing list signup](#mailing-list-signup-subscribe-band)). Without them everything else works, and submitting the Contact form shows a friendly "couldn't send" message.

## Project structure

```
app/
  root.tsx                   The HTML document and the page shell wrapped around every route
  routes.ts                  The list of URLs and which file handles each one
  routes/                    One file per page (or per server-only endpoint)
    home.tsx                 /
    contact.tsx              /contact  (page + form + server action that sends the email)
    subscribe.ts             /subscribe  (server-only: receives the signup form, adds the person to Mailchimp)
  components/
    layout/                  SiteShell, Navbar (with mobile menu), Footer
    sections/                Full-width page bands: Band (shared wrapper), Hero, SubscribeSection
    SubscribeForm.tsx        The mailing list form, shown in the Subscribe band on Home
    Honeypot.tsx             Hidden spam-trap field used inside both forms
    OrderButton.tsx          The "Order online" button, used in several places
    ui/provider.tsx          Hooks the Chakra theme into the app
  config/site.ts             ALL business text/links (name, hours, address, ...)
  lib/
    schemas.server.ts        Zod schemas: the rules each form must follow
    email.server.ts          sendContactEmail(): sends the Contact message through Resend
    honeypot.ts              The spam-trap field name and the check used by the actions
    mailchimp.server.ts      addSubscriber(): adds a signup to the Mailchimp audience
    validation.server.ts     validateForm(): runs a schema against submitted form data
  theme.ts                   Chakra theme: fonts, colors, design tokens
react-router.config.ts       Rendering settings (which pages are prerendered, Vercel preset)
vite.config.ts               Vite config (React Router plugin, plus the ~/ shortcut for app/)
.nvmrc                       Node version
.env.example                 Names of the environment variables (never real values)
```

`.react-router/` (generated types) and `build/` (build output) are created automatically and are not committed.

## How the site works

### The big picture

Most React apps ship an almost-empty HTML page and build everything in the browser. That is slow on phones and bad for search engines. In **framework mode**, React Router runs your React code in **two places**:

1. **On the server** (or at build time): React renders each page to real HTML, so visitors and search engines get complete content immediately.
2. **In the browser**: once the page's JavaScript loads, React **hydrates** the HTML, meaning it attaches event handlers so buttons, menus and forms become interactive. After that, clicking a link doesn't reload the page; React Router fetches only the data the next page needs and swaps the content.

The takeaway: **your component code runs in both places**. Code that only makes sense in a browser (using `window`, reading the current time or a random number while rendering) needs care, because the server and browser must produce the same HTML on first render or React logs a "hydration mismatch" warning.

```
Visitor requests /contact
        |
        v
   Is /contact prerendered?  --yes-->  Vercel serves the ready-made HTML file (fast, no server code)
        | no
        v
   A Vercel Function runs: loader (if any) -> React renders HTML -> sent to the browser
        |
        v
   Browser shows the HTML right away, then JavaScript loads and hydrates it
        |
        v
   From now on, links and forms are handled by React Router in the browser
```

### Routes and route modules

A **route** connects a URL to a file. Routes are **configured, not file-based**: creating a file in `app/routes/` does nothing until you list it in `app/routes.ts`:

```ts
export default [
  index("routes/home.tsx"),                // /
  route("contact", "routes/contact.tsx"),  // /contact
  route("subscribe", "routes/subscribe.ts"), // /subscribe (no page)
] satisfies RouteConfig;
```

Each file in `app/routes/` is a **route module**. React Router looks for specific named exports:

| Export | Runs where | What it is for |
|---|---|---|
| `default` (a component) | server **and** browser | The page itself |
| `meta` | server and browser | The page title and description (`<title>`, `<meta>`) |
| `loader` | **server only** | Fetch data before the page renders (not used yet; Phase 2) |
| `action` | **server only** | Handle a form submission (`POST`) |
| `ErrorBoundary` | server and browser | What to show if something throws (ours is in `root.tsx`; see [Error pages](#error-pages-errorboundary)) |

A route with an `action` (or `loader`) but **no default component** is a **resource route**: just an endpoint with no page. `/subscribe` is one.

`root.tsx` is the parent of every route. Its `Layout` export builds the `<html>` document, and its default component wraps every page in the site shell (navbar, footer) and renders the current page where `<Outlet />` is.

### Types for routes

Each route module gets generated types, imported like this:

```ts
import type { Route } from "./+types/contact";
```

That's how `actionData`, `loaderData` and `params` get correct types without you writing them. The generated files live in `.react-router/` (not committed). If your editor can't find `./+types/...`, run `npm run typecheck` once to regenerate them.

### The server/browser boundary

Some code must never reach the browser (secrets, anything that talks to Square or an email service). The rules:

- `loader` and `action` functions are removed from the browser bundle automatically.
- Put server-only helpers in files named `*.server.ts` (like `schemas.server.ts`). The build fails if browser code tries to import one, which protects you from accidents.
- `process.env.SOMETHING` works only on the server. Environment variables starting with `VITE_` are **public**, copied into the browser JavaScript. Never put a secret in one.
- Whatever a `loader` or `action` **returns** is sent to the browser. Return only the fields the page needs, never a whole database or API object.

## Prerendering

**What it is.** Normally the server renders a page's HTML each time someone requests it. **Prerendering** renders it **once, during `npm run build`**, and saves it as a plain HTML file.

**How it works here.** In `react-router.config.ts`:

```ts
prerender: ["/", "/contact"],
```

When you run `npm run build`, the output includes lines like `Prerender (html): / -> build/client/index.html`. Vercel serves those files directly from its CDN. The browser then loads the JavaScript and hydrates, exactly as described above. Forms on prerendered pages still work: submitting one sends a request to the route's `action`, which runs on the server at that moment.

**Why it matters.**

- **SEO and link previews:** search engines and social sites see real content immediately.
- **Speed:** a static file from a CDN is the fastest possible response.
- **Resilience and cost:** no server code runs when someone just views the page.

**The rules.**

1. **Every new public, static page must be added to the `prerender` list.** If you forget, the page still works but is rendered on demand instead.
2. **A `loader` on a prerendered page runs at build time, not per visitor.** The data is frozen into the HTML until the next deploy. So **never prerender pages whose data changes** (Phase 2's shop, product availability, anything from Square or a CMS). Leave those out of `prerender` so they render on each request.
3. Pages with dynamic URLs (like `/products/:slug`) can only be prerendered if you list every concrete path.

**How to check it.** Run `npm run build` and look for the `Prerender (html)` lines. Open `build/client/index.html` to see the generated HTML.

## Forms and server actions

This is the most important concept for anyone adding features. React Router handles forms the way the web always did (a form `POST`s to a URL) and adds smooth enhancements when JavaScript is available.

### The flow, step by step (Contact form)

```
1. Visitor fills in the form and clicks Submit
2. <Form method="post"> sends the fields to this route's `action`  (a Vercel Function)
3. The action:
      reads request.formData()
      validates it with a Zod schema           (never trust the browser)
      sends the email (see "Sending email" below)
      returns { ok: false, ... } (400 for invalid input, 500 if sending failed)  OR  { ok: true }
4. React Router hands the result to your component as `actionData`
5. The component re-renders: shows errors, or a success message
6. (Any loaders on the page are re-run too, so page data stays fresh)
```

The route's whole backend is the `action` export in [`app/routes/contact.tsx`](app/routes/contact.tsx):

```tsx
export async function action({ request }: Route.ActionArgs) {
  const result = validateForm(contactSchema, await request.formData());

  if (!result.success) {
    return data({ ok: false as const, sendFailed: false, errors: result.errors, values: result.values }, { status: 400 });
  }

  const sent = await sendContactEmail(result.data);  // app/lib/email.server.ts
  if (!sent.ok) {
    // Don't claim success when nothing was sent; keep what the visitor typed.
    return data({ ok: false as const, sendFailed: true, errors: {}, values: result.data }, { status: 500 });
  }
  return { ok: true as const };
}
```

and the component reads the result:

```tsx
export default function Contact({ actionData }: Route.ComponentProps) {
  const errors = actionData?.ok === false ? actionData.errors : {};
  ...
  <Form method="post" noValidate> ... </Form>
```

### Why this design

- **No separate API.** The form and its backend live in the same file.
- **It works without JavaScript.** The Contact form is a normal HTML form posting to a URL; the server responds with a fresh page. JavaScript only makes it smoother (no full reload).
- **Typed end to end.** `actionData` is typed from whatever your `action` returns.

### Two kinds of form in this project

| | Contact form | Mailing list form |
|---|---|---|
| Lives in | `routes/contact.tsx` (page) | `components/SubscribeForm.tsx`, shown in the Subscribe band on Home |
| Submitted with | `<Form>` (navigates to the result) | `useFetcher` (submits in the background, no navigation) |
| Handled by | the `action` in `contact.tsx` | the `action` in `routes/subscribe.ts` (a resource route) |
| Works without JavaScript | Yes | **No** (would show raw JSON; see [limitations](#known-limitations-and-roadmap)) |

Use a **fetcher + resource route** when a form lives somewhere that isn't "its own page" (like a band on Home, which could be reused on other pages).

### Behavior details you'll want to preserve

- **`noValidate` on the forms.** This turns off the browser's own popups ("Please fill out this field") so visitors always see **our** messages from the server. The fields still have `required`, which keeps them semantically required for assistive technology.
- **Focus moves to the first invalid field** after an error response (a small `useEffect`), so keyboard and screen reader users land on the problem.
- **Live regions.** A `role="status"` area (success) is always rendered so screen readers announce changes; errors use `role="alert"`.
- **Pending state.** `useNavigation().state` (or `fetcher.state`) is `"submitting"` while a request is in flight; the buttons show "Sending…".

### Security notes

- **An `action` is a public endpoint.** Anyone, including bots, can send it any data without using your form. Validate everything on the server. Never trust a price, an ID or a hidden field from the browser.
- **Don't log personal data.** Log which step failed (for example the name of a missing setting), never the name, email or message someone submitted.
- **Spam protection has three layers.** Both forms have a **honeypot** (see below), which stops simple bots. Both are also covered by a **rate limit** (see [Rate limiting](#rate-limiting-vercel-firewall)). Mailchimp's double opt-in protects the signup. A challenge such as Cloudflare Turnstile can be added later if spam gets through; it needs JavaScript, so the Contact form would stop working without it.

### Rate limiting (Vercel Firewall)

The rate limit is **not in the code**. It is a custom rule in the Vercel dashboard (project, then **Firewall**), so it doesn't appear in the repo and must be recreated if the project is ever rebuilt. It is a safety net for the Resend and Mailchimp accounts.

| Setting | Value |
|---|---|
| Applies to | `POST` requests whose path starts with `/contact` or `/subscribe` (two condition groups; Vercel ORs groups together) |
| Limit | 5 requests per 10 minutes per IP address, shared across both forms (fixed window) |
| When exceeded | Deny with HTTP 429 |

Things to know:

- **Why "starts with":** with JavaScript on, React Router posts to `/contact.data` and `/subscribe.data`; without JavaScript the Contact form posts to `/contact`. Matching the prefix covers both. Only `POST` is counted, so ordinary page views never are.
- **It applies to every deployment**, including Previews, because Firewall rules are project-wide. If you test a form five times in a few minutes you will be blocked yourself; wait out the window.
- **Hobby allows one rate-limit rule**, which is why both forms share one rule. Check Vercel's pricing page for current limits if the plan changes.
- **Blocked requests never reach our code.** Vercel answers at the edge, so the app can't show a message inside the form. Instead React Router shows the error page described next. A blocked visitor to the Contact form loses what they typed.
- **Check the Firewall tab's traffic view** to see denied requests. If real visitors get blocked, raise the limit there.

### Error pages (`ErrorBoundary`)

When a route can't render, or a response isn't one the app understands, React Router replaces the page content with the `ErrorBoundary` exported from [`app/root.tsx`](app/root.tsx). The navbar and footer stay, because the boundary renders inside `SiteShell`. It handles:

- **429 (Too many attempts):** what a visitor sees when the rate limit above blocks them. This is the page you get from a blocked form, because React Router treats Vercel's non-JSON 429 response as an error and renders the boundary.
- **404 (Page not found):** an unknown URL.
- **Anything else:** a generic "Something went wrong", which also covers unexpected crashes. The real error is never shown to visitors.

How it is wired:

1. `isRouteErrorResponse(error)` checks whether the error is an HTTP response; if so, `error.status` picks the message. Other thrown errors use the fallback.
2. The wording lives in the `errors` block of [`app/config/site.ts`](app/config/site.ts) (keyed by status, plus `fallback` and the home link text), so the component holds no copy. To handle another status, add a key there and one branch in `root.tsx`.
3. It sets its own `<title>` (for example "Too many attempts | Lil Mills Bakeshop") and has one `<h1>`, like every other page, plus a "Back to home" button.

To see it locally, visit a URL that doesn't exist (for example `/nope`) for the 404 version. The 429 version can't be triggered locally; it appears when the Vercel rate limit blocks you on a deployment.

### Honeypot (spam trap)

Both forms include a hidden extra field (`<Honeypot />` in [`app/components/Honeypot.tsx`](app/components/Honeypot.tsx)). Real visitors never see or fill it in; simple bots fill in every field. If the server finds a value in it (`isHoneypotTripped()` in [`app/lib/honeypot.ts`](app/lib/honeypot.ts)), the action returns the normal success response without sending or storing anything, so the bot learns nothing.

Things to preserve when changing forms:

- Put `<Honeypot />` inside every new public form, and call `isHoneypotTripped(formData)` first in its action.
- The field is moved off-screen, **not** `display: none` (some bots skip those), and it is hidden from assistive technology (`aria-hidden`), skipped by the Tab key (`tabIndex={-1}`) and excluded from autofill (`autoComplete="off"`). Check with axe and the keyboard after touching it.
- The field name (`extraInfo`) is deliberately not one browsers autofill (like `website` or `url`), so a real visitor can't trip it by accident.

### Sending email (Contact form)

After validation passes, the action calls `sendContactEmail()` in [`app/lib/email.server.ts`](app/lib/email.server.ts), which sends the message with [Resend](https://resend.com) (a service for emails sent by apps, as opposed to newsletters).

What the email looks like:

- **From** an address on our own verified sending subdomain (`contact@send.<our domain>`), shown as "Lil' Mill's Bakeshop website".
- **To** the bakery's inbox.
- **Reply-To** is the visitor's address, so pressing "Reply" answers the visitor. The visitor is never used as the sender: mail claiming to come from someone else's address fails SPF/DKIM/DMARC checks and lands in spam.
- **Subject** starts with `[Website contact]`, which makes the messages easy to filter.
- **Plain text only.** Nothing the visitor typed is ever treated as HTML. Line breaks are removed from the name before it is used in the subject, so visitors can't inject extra email headers.

If sending fails (missing settings, Resend down, bad key), the action returns a 500 with `sendFailed: true`, and the page shows "Sorry, we couldn't send your message…" while keeping what the visitor typed. It never shows the success message unless the email was accepted.

**Environment variables.** Names are listed in [`.env.example`](.env.example); values are never committed.

| Variable | What it is |
|---|---|
| `RESEND_API_KEY` | A Resend API key with sending access only |
| `CONTACT_FROM_EMAIL` | The sender, on the verified sending domain |
| `CONTACT_TO_EMAIL` | Where messages are delivered |

**To test locally:** copy `.env.example` to `.env` (it is gitignored), fill in the key, and set `CONTACT_TO_EMAIL` to **your own address** so test messages never reach the owner. Restart `npm run dev`, then submit the form at `/contact`. To test the failure path, leave the variables out.

**In production:** add the same three variables in Vercel (Project Settings, then Environment Variables). Use your own address for `CONTACT_TO_EMAIL` in the Preview environment and the bakery's inbox in Production.

**DNS.** The sending subdomain's DNS records (added in the domain registrar, as Resend instructs) must stay in place or email will stop sending or land in spam. They live on the `send.` subdomain only and don't touch the main domain's mail.

**Mailing list vs. this.** This is for one-off messages to the bakery. Newsletters go through a separate mailing list service (Mailchimp), which handles lists and unsubscribe links. See the next section.

### Mailing list signup (Subscribe band)

The signup form posts (with a fetcher) to the `/subscribe` resource route, whose action calls `addSubscriber()` in [`app/lib/mailchimp.server.ts`](app/lib/mailchimp.server.ts). That function calls Mailchimp's Marketing API with plain `fetch` (no SDK).

How a signup is stored:

- The address is **added or updated** with `status_if_new: "pending"`. For a **new** address, Mailchimp emails a confirmation link and only subscribes the person after they click it (**double opt-in**). This stops bots from signing up other people's addresses. That is why the success message says to check your email.
- For an address that is **already on the audience** we send no `status`, so nothing changes. Someone who unsubscribed is never silently resubscribed, and the form never reveals whether an address was already on the list.
- If Mailchimp is unreachable, rejects the request, or the settings are missing, the action returns a 500 with `failed: true` and the form shows "Sorry, we couldn't sign you up right now". It never shows the success message unless Mailchimp accepted the address.
- Logs contain only the HTTP status and Mailchimp's short error title, never the email address.

**Environment variables** (names in [`.env.example`](.env.example)):

| Variable | What it is |
|---|---|
| `MAILCHIMP_API_KEY` | A Mailchimp API key. It ends in a **server prefix** (for example `-us6`) that decides which Mailchimp host the code calls |
| `MAILCHIMP_AUDIENCE_ID` | The ID of the audience (list) that signups are added to |

**To test locally:** add both to your `.env`, restart `npm run dev`, and sign up with an address you control. Then open the confirmation email and click it. A test address stays in the real audience, so archive or delete it afterwards in Mailchimp. To test the failure path, leave the variables out.

**The confirmation email** (its sender name, text and branding) is set in Mailchimp, in the audience's signup form settings, not in this repo.

## Validation with Zod

[Zod](https://zod.dev) lets you describe what valid data looks like once, then check data against it.

**1. Describe the rules** in [`app/lib/schemas.server.ts`](app/lib/schemas.server.ts):

```ts
export const contactSchema = z.object({
  firstName: requiredText("First name", 100),   // trimmed, 1 to 100 characters
  lastName: requiredText("Last name", 100),
  email: emailSchema,                           // trimmed, valid email, up to 254 characters
  message: requiredText("Message", 5000),
});
```

The strings are the messages visitors see, so keep them short and friendly.

**2. Check submitted data** in an action with `validateForm` from [`app/lib/validation.server.ts`](app/lib/validation.server.ts):

```ts
const result = validateForm(contactSchema, await request.formData());

if (!result.success) {
  // result.errors: { email: "Enter a valid email address." }  (first error per field)
  // result.values: what was typed, so the form can be refilled
}
// otherwise result.data is typed and trimmed: { firstName, lastName, email, message }
```

**To add a field:** add it to the schema, then add a matching `<Field.Root>` with an `<Input name="...">` in the component. The `name` must match the schema key.

Zod lives only in `*.server.ts` files, so it is **not** sent to the browser.

*Why not react-hook-form?* React Router's `<Form>` plus an `action` already covers submitting, errors and pending state, and it keeps the no-JavaScript behavior. Reconsider only if a future form needs heavy client-side logic (many dynamic fields, multi-step wizards).

## Layout, theme and content

### The page shell

[`SiteShell`](app/components/layout/SiteShell.tsx) wraps every page (and the error page): a skip link, the `Navbar`, the page inside `<main>`, then the `Footer`. Change something here and it changes everywhere.

- **Navbar:** on screens `md` and wider, the links sit in the bar. Below that, they collapse into a hamburger button that opens a Chakra `Drawer` (it traps keyboard focus, closes on Escape and returns focus to the button). The "Order online" button stays visible on the right at every size.
- **Footer:** holds the hours, the address (with Instagram and Facebook icon links first), and contact links, and appears on every page. The mailing list signup is **not** in the footer; it is a band on Home.

### Home page bands

Home is a stack of full-width **bands** (sections), each its own component in [`app/components/sections/`](app/components/sections/):

1. `Hero`: logo, the page's only `<h1>`, the message and the Order online button.
2. `SubscribeSection`: the mailing list signup. It is the last band, just above the footer.

Each band uses the shared [`Band`](app/components/sections/Band.tsx) wrapper: a `<section>` with a full-width background token and the content centered in a Chakra `Container`. Every band after the hero has its own `<h2>`. To add a band, make a component that renders `<Band bg="bg.yourBand" aria-labelledby="your-heading-id">`, add its `bg` token to `app/theme.ts`, and place it in [`home.tsx`](app/routes/home.tsx).

Planned later: an image carousel and an "Our Story" band (between the hero and the signup), with an "Our Story" nav link that jumps to `/#our-story`. Pages with their own forms or data (Contact, and later Shop and Custom Orders) stay separate pages.

While Home has only two bands, `SubscribeSection` stretches to fill leftover screen height so the footer stays at the bottom; drop that once more bands are added.

### Content: `app/config/site.ts`

Every business detail (name, message, hours, address, phone, email, social links, order URL, nav links, signup text) lives in [`app/config/site.ts`](app/config/site.ts). Components read from it and contain no business text. **Some of it is still placeholder.** `subscribe.fineprint` is optional: leave it `null` and no small print shows under the signup form. To update the site's info, edit this one file.

### Theme: `app/theme.ts`

[`app/theme.ts`](app/theme.ts) is the single place for colors, fonts and design tokens. It uses Chakra v3's intended customization approach:

```ts
const config = defineConfig({ theme: { tokens: {...}, semanticTokens: {...} } });
export const system = createSystem(defaultConfig, config);
```

- `defaultConfig` is Chakra's full default theme; you only write what you change.
- `createSystem` merges your changes and produces the `system` that [`provider.tsx`](app/components/ui/provider.tsx) gives to Chakra. Chakra turns tokens into CSS variables.

**Tokens vs semantic tokens vs recipes**

| Layer | What it is | Example here |
|---|---|---|
| **tokens** | Raw values: a color, a font stack, a spacing size | the `fonts` stack |
| **semantic tokens** | Values named by *purpose*, pointing at tokens, and able to vary by condition (for example dark mode) | `bg.hero`, `bg.footer`, `fg.error` |
| **recipes** | Default styles for a component (button, input...) | not used yet |

Components should refer to purposes, not raw colors: `bg="bg.hero"`, not `bg="#e4e4e7"`. Then rebranding means editing `theme.ts`, not hunting through components.

**How it should grow with the brand**

1. Add the brand color scale (and fonts) under `tokens`.
2. Point the semantic tokens (`bg.hero`, `bg.footer`, ...) at the new colors.
3. Restyle buttons, inputs and links through `recipes` so every instance changes at once.
4. **Fonts:** setting a font family in the theme only *names* it. You must also load the font file (for example from Google Fonts or self-hosted) in `root.tsx`.
5. The site is light-mode only. Decide about dark mode as part of branding.
6. **Re-check text contrast (at least 4.5:1)** whenever colors change.

**Gotcha we already hit:** write overrides as **nested** objects (`fg: { error: { value: ... } }`), not dotted keys (`"fg.error": ...`). A dotted key looks right in code but Chakra's default can silently win in the browser. This is why error text is darkened to `red.600`: the default red failed the contrast requirement.

**A branding pass is planned.** Right now fonts, colors, spacing and component styles are deliberately basic.

## Accessibility

The site should stay usable with a keyboard and a screen reader. We follow best practices without going overboard:

- Skip link as the first tab stop, and proper landmarks: `header`, `nav`, `main`, `footer`.
- **One `h1` per page**, and headings in order (`h1`, then `h2`...). Every page needs a unique `<title>` (the `meta` export).
- Every form input has a label. Error messages are linked to their input (Chakra's `Field` does this). Success and error messages are announced via live regions.
- Everything works with the keyboard. Focus is always visible. Menus return focus where it came from.
- Text contrast of at least 4.5:1. Tap targets of about 44px for primary controls.
- Use real `<button>` and `<a>` elements. Avoid custom ARIA roles unless there is no native element.

**How to check:** use the browser's built-in Lighthouse audit or the free axe DevTools extension on every page, and tab through each page with your keyboard. Chakra and React Router handle a lot (the drawer, `aria-current` on the active link), so most problems come from custom markup and from color changes.

## Common tasks

### Change the business information
Edit [`app/config/site.ts`](app/config/site.ts). Nothing else.

### Add a new page
1. Create `app/routes/about.tsx` with a default component and a `meta` export (title and description).
2. Register it in `app/routes.ts`: `route("about", "routes/about.tsx")`.
3. If it is public and its content doesn't change per visit, add `"/about"` to `prerender` in `react-router.config.ts`.
4. Add a link in `nav` (and the footer if appropriate) in `app/config/site.ts` / the components that render it.
5. Give it exactly one `h1`, then run `npm run typecheck`, then check it with the keyboard and axe.

### Add a field to the Contact form
1. Add the field to `contactSchema` in `schemas.server.ts`.
2. Add a `<Field.Root>` and `<Input name="newField">` in `routes/contact.tsx` (copy an existing one, including `invalid={!!errors.newField}` and `<Field.ErrorText>`).
3. Include the field in the message text in `sendContactEmail()` (`app/lib/email.server.ts`), and add it to `ContactMessage`.

### Add a new form
1. Add a schema to `schemas.server.ts`.
2. Write an `action` that calls `validateForm`, as in `contact.tsx`.
3. Render it with `<Form method="post" noValidate>` (page form) or a `fetcher` pointing at a resource route (form that lives in a shared component).
4. Copy the focus-first-error and live-region behavior from the existing forms.

### Change colors or fonts
Edit `app/theme.ts` (see [Theme](#theme-appthemets)). Re-check contrast afterward.

### Change the "Order online" link
Edit `orderUrl` in `app/config/site.ts`. It currently holds a placeholder that must be confirmed with the owner before launch.

## Rules that will save you pain

1. **Run `npm run typecheck` before every commit.** The build does not type-check.
2. **Register every new route** in `app/routes.ts`, and add public static pages to `prerender`.
3. **Never prerender pages with changing data** (shop, stock, anything from Square or a CMS).
4. **Keep secrets out of the repo.** They go in Vercel environment variables. Anything prefixed `VITE_` is public. If you add env vars, list their *names* (not values) in a committed `.env.example`.
5. **Server-only code goes in `*.server.ts` files** and in `loader`/`action` functions.
6. **Validate every action on the server** and never trust data from the browser. Don't log personal data.
7. **Use theme tokens and the site config**, not hardcoded colors and business text.
8. **Keep the accessibility baseline** (see above), especially when restyling.
9. **Check the docs version.** React Router: v7 (older "Remix" and v6 answers differ). Chakra UI: v3 (v2 answers use different APIs: `extendTheme`, `isInvalid`, etc.). Zod: v4.
10. **Avoid hydration mismatches.** Don't render `new Date()`, `Math.random()` or `window` values directly in a component; the server and browser would disagree. Put browser-only logic in `useEffect`.
11. **Don't import server code into components.** If the build errors about a `.server` module, you did.
12. **Small, focused commits** with clear messages.

## Deployment and maintenance

**Hosting.** The site is built for [Vercel](https://vercel.com). Once the Vercel project is connected to the GitHub repository, pushing triggers a build: branches get their own **preview deployments** (a temporary URL you can test and share), and the production branch deploys to the live site. The build runs `npm run build`, and the `@vercel/react-router` preset turns the server code into Vercel Functions and serves the prerendered pages as static files. The preset is configured in `react-router.config.ts`; you shouldn't need a `vercel.json`.

### Environment variables in Vercel

Set them in the Vercel project settings (**Settings, then Environment Variables**), never in the repo. The names are listed in [`.env.example`](.env.example). Without them the forms can't send and show an error. Later: Square credentials.

Vercel has separate **Production** (deploys from `main`, the live site) and **Preview** (every other branch and pull request) environments. We give each its own values so that testing never touches real data:

| Variable | Production | Preview |
|---|---|---|
| `RESEND_API_KEY` | Production API key | Dev API key |
| `CONTACT_FROM_EMAIL` | `contact@send.lilmillsbakeshop.com` | Same |
| `CONTACT_TO_EMAIL` | The bakery's inbox (info@lilmillsbakeshop.com) | The developer's own inbox |
| `MAILCHIMP_API_KEY` | Production API key | Dev API key |
| `MAILCHIMP_AUDIENCE_ID` | The "Lil Mills Bakeshop Audience" | The "Test Audience" |

Things to know:

- **A preview deployment never emails the owner or adds to her real audience.** Test submissions on previews go to the developer's inbox and the Test Audience.
- **Local development** uses the dev values from your own `.env` (gitignored), the same ones Preview uses. Do not use the Production keys locally.
- **Changes only apply to new deployments.** After editing a variable, redeploy for it to take effect.
- **Don't use "Import .env" in Vercel.** It would copy the dev values into every environment. Add each variable by hand and choose its environment.
- Mark API keys as **Sensitive** in Vercel, and keep a copy of the keys in a password manager; Vercel won't show them again.
- The values themselves are not stored anywhere in this repo. If you add a variable, add its name to `.env.example` and a row to the table above.

### Vercel plan: why Hobby is enough

**Decision (December 2026):** the site runs on Vercel's free **Hobby** plan. Based on the developer's research, the rule that commercial projects must use Pro does not apply to this site (the pricing page itself says nothing about commercial use). The numbers below show there is plenty of room for this project, and they tell you when to revisit the decision.

**Limits that matter here.** Figures are from [vercel.com/pricing](https://vercel.com/pricing) as of 2026-12-24; plans change, so re-check the page before relying on them. All are per month.

| Resource | Hobby allowance | How this site uses it |
|---|---|---|
| Fast Data Transfer (bandwidth) | 100 GB | Every page and asset served to visitors |
| CDN Requests | 1M | One per file loaded (HTML, JavaScript, CSS, images) |
| Function Invocations | 1M | Only form submissions, because `/` and `/contact` are prerendered static files |
| Fluid Active CPU (functions) | 4 hours | Tiny; form handlers run for milliseconds |
| Firewall rate-limit requests | 1M allowed | Our rule only inspects `POST` requests |
| Firewall custom rules | up to 3 | We use 1 (see [Rate limiting](#rate-limiting-vercel-firewall)) |
| Build minutes, deployments | included / unlimited | No concern |
| Developer seats | 1 | See "Things to know" below |
| Runtime log retention | 1 hour | See "Things to know" below |

**Traffic scenarios.** These are **estimates, not measurements**. We assumed about 25 requests and 2 MB per visit, which is generous: it allows for the photos and carousel planned later, and today's pages are much lighter. Real numbers will be lower for returning visitors whose browsers cache files.

| Visits per month | CDN requests (of 1M) | Data transfer (of 100 GB) | Verdict |
|---|---|---|---|
| 2,000 (a realistic start) | ~50K (5%) | ~4 GB (4%) | Tiny |
| 10,000 | ~250K (25%) | ~20 GB (20%) | Fine |
| 25,000 | ~625K (63%) | ~50 GB (50%) | Fine |
| 40,000+ | ~1M (at the cap) | ~80 GB | The request cap is reached first |

For a single-location bakery, 40,000 visits a month would be several times normal traffic, so the business would have to grow a lot before this matters. Form traffic is negligible: even 1,000 submissions a month is about 0.1% of the function allowance.

**Things to know**

- **Hobby is a hard cap.** Vercel says Hobby accounts are "limited to the usage caps and cannot purchase additional usage," and the pricing page doesn't say exactly what happens at the limit (probably the site stops serving until the month resets; check [Vercel's limits docs](https://vercel.com/docs/limits)). A viral post is the realistic risk. The fix is upgrading to **Pro** ($20 a month) from the dashboard. Turn on Vercel's usage alerts so you see it coming.
- **Runtime logs are kept for only 1 hour.** If a visitor reports that a form failed, the Vercel logs are probably gone. Check Resend's and Mailchimp's own dashboards for delivery history instead.
- **One developer seat.** More seats need Pro. This matters if the developer and the owner both need dashboard access.
- **Phase 2 will use more.** Server-rendered pages with a short cache plus Square calls use more function invocations and CPU, but the 4-hour CPU allowance is still likely to be enough for hundreds of thousands of requests a month. Image Optimization is capped at 5,000 transformations a month on Hobby, so serve product photos from Square's or the CMS's own image CDN instead of Vercel's if the catalog is large.
- **Pro overages are cheap if ever needed.** The pricing page lists function invocations at $0.60 per 1M and rate-limit requests at $0.50 per 1M.

**When to revisit:** check the project's **Usage** tab monthly for the first few months after launch. Move to Pro if any cap passes about 70%, if the site is ever blocked for exceeding a limit, or when Phase 2 needs a second seat.

### Domains and DNS

Domain and email setup are not stored in this repo. Before changing DNS records, note the existing email-related records (MX, SPF, DKIM) so email keeps working, and don't remove the sending subdomain's records (see [Sending email](#sending-email-contact-form)).

### Routine upkeep

- Update dependencies periodically (`npm outdated`, then update, then run `npm run typecheck` and `npm run build`, then click through the site).
- Watch Node's support schedule and move `.nvmrc` and `engines` in `package.json` forward before a version reaches end of life.
- `npm audit` may report advisories from a dependency of `@vercel/react-router` for which no fix existed at the time of writing; they affect build-time tooling, not visitors. Re-check occasionally.
- **React Router 8:** upgrade once `@vercel/react-router` officially supports it. The future flags in `react-router.config.ts` are already on, so the jump should be small.
- Keep the Vercel CLI current if you use it (`npm i -g vercel@latest`).

## Known limitations and roadmap

**Known limitations (Phase 1)**

- Both forms depend on environment variables (Resend, Mailchimp) set in Vercel; if one is missing in an environment, the form shows an error instead of working.
- The mailing list signup requires JavaScript, as does the mobile menu. Without JavaScript the Contact form, links and the Order online button still work.
- All business content is placeholder, and the "Order online" link points to a placeholder that must be confirmed.
- Styling is basic; the branding pass is still to come (colors, fonts, logo, favicon, component styles, final footer and navbar polish).
- Spam protection is a honeypot, a Vercel Firewall rate limit (5 POSTs per 10 minutes per IP across both forms) and Mailchimp's double opt-in. A visitor who hits the rate limit sees the generic error page rather than a message inside the form.

**Likely next steps**

1. Test the Mailchimp signup end to end on Production before launch, and make sure the existing subscribers are in the Mailchimp audience.
2. Replace placeholder content in `app/config/site.ts`.
3. Branding pass in `app/theme.ts`.
4. Connect the real domain to Vercel (see Domains and DNS).
5. **Phase 2:** online ordering with Square, plus a way for the owner to post announcements and specials herself (for example a headless CMS). Pages showing that kind of data must **not** be prerendered; render them on request, with a short cache.

## Glossary

- **Framework mode:** React Router doing the routing *and* server rendering, data loading and builds (as opposed to a plain browser-only React Router).
- **Route / route module:** a URL and the file that handles it, with named exports like `loader`, `action`, `meta` and a default component.
- **Loader:** server-only function that fetches data for a page before it renders.
- **Action:** server-only function that handles a form submission (`POST`).
- **Resource route:** a route with an action or loader but no page (just an endpoint).
- **SSR (server-side rendering):** React turning components into HTML on the server for each request.
- **Prerender:** turning a page into a static HTML file once, at build time.
- **Hydration:** React attaching event handlers to server-rendered HTML in the browser so it becomes interactive.
- **Hydration mismatch:** the browser's first render differing from the server's HTML, which React warns about.
- **Fetcher:** React Router's way to submit a form or load data in the background without navigating.
- **Design token / semantic token:** a named design value (a color, a font) / a value named by its purpose (`bg.hero`) that points to a token.
- **Recipe:** Chakra's default styling for a component, which can be customized in the theme.
- **Live region:** an area of the page that screen readers announce when its content changes (`role="status"`, `role="alert"`).
- **Vercel Function:** a small piece of server code Vercel runs on demand; our loaders and actions become Vercel Functions.
