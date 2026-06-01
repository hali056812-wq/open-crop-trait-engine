# Publication Checklist

Before making the repository public:

- Confirm no `.env` files are present.
- Confirm no Firebase, Android signing, Sentinel, Copernicus, Google, or OpenAI
  credentials are present.
- Confirm no private field boundaries or tester data are present.
- Confirm raw datasets are excluded unless redistribution rights are clear.
- Run `npm test`.
- Run `npm run demo`.
- Run `npm run benchmark`.
- Run `npm run check:public`.
- Confirm the GitHub Pages demo loads.
- Create the first GitHub issue for validation datasets.
- Create the second GitHub issue for confidence intervals.

For the OpenAI Codex for Open Source application, use the draft in
`docs/openai-codex-oss-application.md` and keep the claims factual.
