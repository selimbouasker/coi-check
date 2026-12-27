# coicheck

Checks a subcontractor's certificate of insurance against your requirements in a few seconds.

**[Try the live demo](https://coicheck.vercel.app)**

![The home page: drop a certificate, set your requirements](docs/screenshot.png)

Unofficial prototype. All sample companies are fictional.

## The problem

Before a subcontractor works on a building site, the general contractor must check that it is insured. The proof is a
one page document, the certificate of insurance (COI). Someone reads it by hand: are the amounts high enough, are the
dates still good, is our company named? It is slow, and a missed line can be expensive.

## What it does

1. You drop a certificate, or pick a fictional one.
2. The app reads it and compares it with your requirements.
3. Each result shows where it is written on the document.
4. If something is wrong, an email to the subcontractor is ready to copy.

**Try to fool it:** make your own certificate, hide text in it, or turn it into an old fax.

### Words to know

| Word | Meaning |
|---|---|
| General Liability | Insurance for damage or injuries caused to others |
| Workers' Compensation | Insurance for employees who get hurt at work |
| Additional insured | Your company is also covered by the subcontractor's insurance |
| Umbrella policy | Extra insurance that pays when the main one has reached its limit |
| Waiver of subrogation | Their insurer gives up the right to claim money from you |

## How it works

```
PDF  -->  page images  -->  Claude copies the values  -->  code checks your requirements  -->  results and email
```

Other programs can use the same check through `POST /api/check`, with a key.
[Safe to pay?](https://github.com/selimbouasker/safe-to-pay) does.

## Accuracy

**499 of 500 values read correctly**, on 50 certificates made by the app: clean PDFs, scans, faxes, hidden text, and
orders written to the AI. The mistake was on a fax: $500,000 was read as $600,000. Details in [MEASURE.md](MEASURE.md).

They all share our own layout. Real certificates vary more, so expect a lower score on them.

## Decisions

**The AI reads, code decides.** Claude only copies values and quotes. Plain, tested code compares amounts and dates.
The same data always gives the same verdict.

**Every value has a source.** Claude returns an exact quote with each value, and the app looks for it in the PDF. If
it is absent or appears twice, the user is told to check by eye.

**Claude sees images, never the PDF.** A PDF can hide text, for example white on white, to give an AI false amounts.
With images, Claude sees what a person sees.

**No document is stored.** The database only counts the checks of the day.

## Built with

TypeScript, Next.js, React, Tailwind CSS, Anthropic SDK, Claude Opus 5.6, PDF.js, Redis, Vitest.

| Folder | Role |
|---|---|
| `src/certificate` | The shape of a certificate, shared by everything else |
| `src/extraction` | Server: checks the upload and asks Claude to read it |
| `src/rules` | Compares the certificate with the requirements |
| `src/evidence` | Browser: opens the PDF and finds where a quote is printed |
| `src/email` | Writes the email |
| `src/playground` | Makes certificates, ages them, and compares them with what the AI read |
| `src/usage` | Limits the number of checks |
| `src/ui` | React components |

Start with `src/rules/checkCertificate.ts`, then `src/extraction/extractCertificate.ts`.

## Run it on your computer

You need Node.js, pnpm and an Anthropic API key.

```
pnpm install
cp .env.example .env   # add ANTHROPIC_API_KEY, the rest is optional
pnpm dev               # http://localhost:3000
```

```
pnpm test
pnpm typecheck
pnpm samples           # draws the sample certificates again
pnpm measure           # measures the accuracy, with 50 paid AI calls
```

## Limits

- On a scan, the AI places the highlights, so they can be slightly off.
- The umbrella policy is checked alone. Its amount is not added to General Liability, so a subcontractor who is covered by both together can be flagged by mistake.
- Additional insured and waiver of subrogation are checked for General Liability only.
- A certificate is not proof of coverage. Only the policy is.
- Up to 6 pages or 4 MB. 10 checks per visitor per day, 20 in total.

## Next steps

- **Test on real certificates.** Measure the accuracy on 50 real documents, with the names hidden.
- **Warn before the end date.** Save each certificate's dates and prepare an email 30 days before a policy expires.
- **Count the umbrella policy.** Add its amount when the General Liability limit is too low, if the contract allows it and the policy is active.
