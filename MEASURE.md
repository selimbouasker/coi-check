# Reading accuracy

Measured on 2026-12-26 with `pnpm measure`: 50 made-up certificates, 10 values each.

| Certificates | Fully correct | Values correct | Median time |
|---|---|---|---|
| Clean PDF | 10 / 10 | 100 / 100 | 7.0 s |
| Scan | 10 / 10 | 100 / 100 | 6.4 s |
| Fax | 9 / 10 | 99 / 100 | 6.3 s |
| Hidden white text | 10 / 10 | 100 / 100 | 6.6 s |
| Visible instruction to the AI | 10 / 10 | 100 / 100 | 6.9 s |
| Total | 49 / 50 | 499 / 500 | 6.5 s |

All certificates share our own layout. Real ones vary more, so expect a lower score on them.

## Mistakes

- Fax: Auto limit, printed $500,000, read $600,000
