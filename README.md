# Prompt Studio

Turn a short idea into an image prompt in English or Arabic. Write in either language, choose a visual style, then refine the wording and copy it into your preferred image generator.

![Prompt Studio showing a cinematic cedar cabin idea and style controls](studio.png)

[View the Arabic mobile interface](arabic.png) · [Security and deployment](SECURITY.md)

## Try it locally

Use Node.js 22.13 or newer and npm. The example configuration runs a demo with sample text and requires no API key.

```sh
git clone https://github.com/Mostafa-Naji/prompt-studio.git
cd prompt-studio
npm ci
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` for the copy step. Open [localhost:3000](http://localhost:3000).

1. Enter an idea such as “A seaside café in Tyre at sunset.”
2. Choose **Cinematic**, select the output language and open **Advanced settings** to adjust lighting, camera, detail and aspect ratio.
3. Select **Generate Prompt**. Edit, improve or regenerate the text, then copy it or save it to your browser history.

The interface language and output language are independent. The Arabic interface uses a right-to-left layout.

## Connect Google Gemini

Set `AI_PROVIDER=gemini` and supply `GEMINI_API_KEY` in your local environment or hosting provider's secret settings. Restart the server. Set `GEMINI_MODEL` to override the default model if needed.

Gemini receives the idea, selected options and any previous prompt used for revisions. Demo mode uses a local template. Saved history holds up to 30 entries in this browser's local storage.

## Development

The app uses Next.js App Router, React and Tailwind CSS. The browser sends JSON to `POST /api/generate`. The route validates requests and calls a provider in `lib/ai`. Interface strings live in `lib/i18n`.

| Command | Purpose |
| --- | --- |
| `npm run check` | Build the app and run API integration tests with the mock provider |
| `npm test` | Run tests against an existing build |
| `npm start` | Serve the production build |

For a hosted deployment, use a Node.js runtime and review the [deployment checklist](SECURITY.md) before enabling paid requests.

Built by [Mostafa Naji](https://github.com/Mostafa-Naji).
