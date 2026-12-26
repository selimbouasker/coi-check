# coicheck

Check a subcontractor's certificate of insurance (COI) against your requirements in a few seconds.

Unofficial prototype. All sample companies are fictional.

## What it does

1. You drop a certificate, or pick a fictional sample.
2. Claude reads it.
3. The app compares it with your requirements: limits, dates, additional insured, waiver of subrogation.
4. Each result shows the original print it comes from.
5. If something is wrong, the email to the subcontractor is ready to copy.

## How it works

```
PDF -> page images -> Claude -> certificate data -> rules -> results -> email
  \-> text positions ----------------------------> highlights
```

| Folder | Role |
|---|---|
| `src/certificate` | The shape of a certificate, shared by everything else |
| `src/extraction` | Server: checks the upload and asks Claude to read it |
| `src/rules` | Compares the certificate with the requirements |
| `src/evidence` | Browser: opens the PDF and finds where a quote is printed |
| `src/email` | Writes the email |
| `src/ui` | React components |

Start with `src/rules/checkCertificate.ts`, then `src/extraction/extractCertificate.ts`.

## Decisions

**The AI reads, code decides.** Claude only copies values and quotes. Plain, tested code compares amounts and
dates. The same certificate data always gives the same verdict, and changing a requirement does not need a new AI
call.

**Every value has a source.** Claude returns an exact quote with each value. The app looks for that quote in the
PDF text. If it is absent or appears twice, there is no highlight and the user is told to check by eye. A scan has
no text to search, so the highlight uses the area Claude points to.

**Claude sees images, never the PDF.** A PDF can hide text, for example white on white, to feed false limits to an
AI. The browser turns pages into images first, so Claude sees what a person sees. Claude also has no tools and can
only fill in a fixed schema.

**Nothing is stored.** There is no database. The server never opens the PDF, and refuses more than 6 pages or 4 MB.

## Limits

- On a scan, highlights are placed by the AI and can be slightly off.
- An umbrella policy does not make up for a low General Liability limit.
- Additional insured and waiver of subrogation are checked for General Liability only.
- A certificate is not proof of coverage. Only the policy is.

## Run it

```
pnpm install
cp .env.example .env   # add ANTHROPIC_API_KEY
pnpm dev
pnpm test
```

`pnpm samples` draws the sample PDFs again, then turns two of them into a stamped scan and a fax. It needs Python with
Pillow, and Poppler.
