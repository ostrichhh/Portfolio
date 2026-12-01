# Marc Aron Rescupin: Developer Portfolio

A personal portfolio built with React, Vite, and Tailwind CSS.

## Run it locally

```bash
npm install
npm run dev
```

Other commands:

- `npm test` checks the contact form's security without sending any email
- `npm run lint` checks the code
- `npm run build` creates the production site in `dist/`
- `npm run preview` serves that production build

## Set up the contact form

**Email Me** opens a form that sends messages to your inbox. Your private keys
and email address stay on the server.

### On your computer

1. Create a [Resend](https://resend.com) account with the email address that
   should receive messages. Until you verify your own domain, Resend can only
   send to that address.
2. In Resend, create an API key with **Sending access**.
3. Open `.env.local`. If it doesn't exist, copy `.env.example` to create it.
   Fill in `RESEND_API_KEY` and `CONTACT_TO_EMAIL`, then save. If
   `npm run dev` is running, it restarts by itself.
4. Send yourself a message, and check your spam folder too.

The bot check is optional on your computer. To try it, use Cloudflare's
[test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/).
The live site won't send messages with those keys.

## Put it online safely

The form needs a host that can run `api/contact.js`. It's set up for Vercel, and
won't send messages from a static host such as GitHub Pages.

### 1. Before you upload anything

- Turn on two-factor authentication for GitHub, Vercel, Cloudflare, Resend, and
  Upstash. Someone who gets into one of these accounts can get around the
  protections in the code.
- Run `npm test`, `npm run lint`, and `npm audit`.
- Check that `.env.local` isn't in the files you're about to upload. Git ignores
  it, but dragging files into GitHub's website doesn't follow that rule.
- In the GitHub repository's security settings, turn on Dependabot alerts and,
  if available, secret scanning with push protection.

### 2. Deploy the site

Import the GitHub repository into Vercel and deploy it. The form stays off for
now. Note the live address, such as `your-site.vercel.app`.

### 3. Turn on the bot check

1. In the Cloudflare dashboard, open **Turnstile** and add a widget.
2. Add your live hostname, such as `your-site.vercel.app`. Add your own domain
   too if you have one, but don't add `localhost`.
3. Choose **Managed** mode.
4. Keep the site key and secret key ready for the next step.

You don't need to move your domain to Cloudflare. Don't put Cloudflare's proxy in
front of Vercel either, because Vercel's Bot Protection doesn't work behind one.

### 4. Add the settings in Vercel

Add these as environment variables, for **Production** only. Then preview
versions of the site can't send email.

| Name | Type | Value |
| --- | --- | --- |
| `RESEND_API_KEY` | Secret | Your Resend key. Use a different key from the one on your computer |
| `CONTACT_TO_EMAIL` | Secret | Where messages are sent |
| `TURNSTILE_SECRET_KEY` | Secret | The longer Turnstile key |
| `VITE_TURNSTILE_SITE_KEY` | Config | The shorter Turnstile key. This one is public |

### 5. Turn on shared limits

Add **Upstash Redis** from the Vercel Marketplace and connect it to this project.
Then check that Vercel has one of these pairs of settings:

- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`
- `KV_REST_API_URL` and `KV_REST_API_TOKEN`

Without Upstash, each running copy of the server keeps its own limits.

### 6. Set up Vercel's firewall

1. **Rate limit:** in **Firewall**, add a rule for when the request path equals
   `/api/contact`. Choose **Rate Limit**, 10 requests every 60 seconds, counted
   by IP, with the **429** action. Then publish it.
2. **Bot Protection:** start with **Log**. If real visitors and link previews
   aren't being flagged after a few days, switch to **Challenge**. Publish each
   change.

### 7. Deploy again and test

Settings only apply to new deployments, so deploy again. Check that the build log
has no contact form or shared limit warnings. Then send yourself a message from
the live site.

## If something goes wrong

- **Attack or spam flood:** in Vercel's **Firewall**, open the **⋯** menu and
  choose **Enable Attack Mode**. Visitors must pass a check before they can open
  the site, and it turns off by itself.
- **Spam still gets through:** remove `TURNSTILE_SECRET_KEY` in Vercel and deploy
  again. This turns the form off, but the rest of the site keeps working.
- **A key was exposed:** replace it with the service that made it, update it in
  Vercel and `.env.local`, and deploy again. Deleting it from your code isn't
  enough, because it stays in the Git history.

## How it's protected

The server runs these checks in order. A message must pass them all:

1. It's a small JSON request from your own site, and the hidden bot trap is empty.
2. Every field is valid. Names can't have links, and messages can have up to two.
3. The visitor has made 10 attempts or fewer in 10 minutes.
4. Cloudflare Turnstile confirms the visitor, for this form and this site. Each
   confirmation is meant to be used once.
5. The message is within the limits: 3 per visitor every 10 minutes, and 20 an
   hour and 60 a day in total.

Only messages that pass the bot check count toward the limits in step 5, so bots
that fail it can't use them up and block real visitors.

| Risk | Protection |
| --- | --- |
| Botnets with many IP addresses | Turnstile and shared total limits. IPv6 addresses on the same network count as one visitor |
| Missing or failed bot check | Nothing is sent if Turnstile is missing, unavailable, or using test keys on the live site |
| Upstash is unavailable | Each running copy of the server uses its own limits |
| Server overload | Vercel's automatic DDoS protection, your firewall rules, and limits on request size, memory, and run time |
| Stolen keys or email address | They stay on the server, and never appear in the site's files, replies, or logs. The build stops if a secret has a public name or is used as the Turnstile site key |
| Sending email to other people | The server sets the sender and recipient. Visitors can't change them, and the form never sends automatic replies |
| Unsafe content | The server checks and cleans every field, and sends plain text only |
| Other websites using the form | Requests from other sites are rejected |
| Injected scripts and hidden frames | Security headers in `vercel.json` only allow your own files and Cloudflare's bot check |
| Harmful packages | Exact versions with checksums. Package install scripts are turned off on Vercel |
| Stored visitor data | Upstash only stores temporary counts and scrambled visitor IDs, never IP addresses or messages |

No protection blocks everything. A person, or a paid service that solves bot
checks, can still send a few messages. The limits control how many get through.

The message limits are in `server/rateLimit.js`, and the rules shared by the form
and server are in `shared/contactRules.js`. Keep the daily limit below your
Resend plan's limit.

If you add something from another site, such as analytics or a video, allow it in
the `Content-Security-Policy` in `vercel.json`.

## Update the content

| To change | Edit |
| --- | --- |
| Name, introduction, photo, social links | `src/data/profile.js` |
| Projects and screenshots | `src/data/projects.js` |
| Technologies, and the projects that use them | `src/data/techStack.js` |
| AI and development experience | `src/data/experience.js` |
| Certifications and current learning | `src/data/certifications.js` |
| Menu items | `src/data/navigation.js` |
| Page title and search description | `index.html` |
| Browser tab icon | `public/favicon.svg` |

### Add your photo

1. Remove the photo's hidden details, because they can include where it was
   taken. On Windows, right-click the photo and choose **Properties**, then
   **Details**, then **Remove Properties and Personal Information**.
2. Put the photo in `src/assets`, for example `src/assets/photo.jpg`.
3. In `src/data/profile.js`, uncomment the photo import.
4. In the same file, change `photo: null` to `photo: photo`.

Until then, the site shows your initials.

## Styling

Components use Tailwind classes. `src/index.css` is the only stylesheet. It has:

- **Design tokens** in `@theme`. For example, `--color-silver-100` creates
  classes such as `bg-silver-100` and `text-silver-100`.
- **Base styles** for the page, headings, focus outlines, and reduced motion.
- **Background patterns** for the project previews.

| Screen | Starts at | Project cards and lower sections |
| --- | --- | --- |
| Phone | 0 | One column |
| Tablet (`md:`) | 768px | Two columns |
| Desktop (`lg:`) | 1024px | Three columns |

## Project structure

```text
api/                 Vercel server function
server/              Contact form security, limits, and tests
shared/              Contact form rules used by the form and server
src/
├── assets/          Images
├── components/      Page sections and the email form
│   ├── animations/  Components from the animation libraries
│   ├── projects/    Project cards, previews, and details
│   └── ui/          Shared components, such as Button, Chip, and Modal
├── data/            Site content
└── hooks/           Shared React hooks
```

## Animation credits

| Library | Components | License |
| --- | --- | --- |
| [React Bits](https://reactbits.dev) | VariableProximity, CursorGrid, Magnet, SpotlightCard, DecryptedText, MetallicPaint | MIT + Commons Clause |
| [Motion Primitives](https://motion-primitives.com) | AnimatedBackground, InView, ScrollProgress | MIT |
| [Magic UI](https://magicui.design) | AnimatedBeam | MIT |

React Bits components can be used in a website, but can't be sold or
redistributed on their own. Keep `public/third-party-notices.txt` in the project.
It contains the required license notices.
