# Scalar IO / Kural browser mock

Standalone mock of the existing Scalar IO interface. The page design, layouts, fonts and assets are retained. Business APIs, model demonstrations, inventory, gate checks, reports and copilot responses run in the browser. No backend services or API keys are required.

## Run locally

```sh
cd MetalliSense_Frontend_R/MetalliSense_Frontend
npm ci
npm run dev:mock
```

Open the URL printed by Vite, followed by `/#/voice-heat-sheet` or `/#/dashboard`.

```sh
npm test
npm run build:mock
npm run preview
```

## Deploy on Render

Use the repository's `render.yaml` Blueprint, or create a Static Site with:

- Root: `MetalliSense_Frontend_R/MetalliSense_Frontend`
- Build: `npm ci --include=dev && npm run build:mock`
- Publish directory: `dist`
- Variables: `VITE_MOCK_MODE=true`, `VITE_MOCK_STANDALONE=true`, `VITE_BROWSER_STT=false`

The generated `dist` directory is the production artifact. Hash routes support refresh and direct links.

## Mock behavior

Each visitor's records persist in that browser. Gate HOLD conditions still prevent simulated melting. On the Voice Heat Sheet, tap the microphone to submit the next H-1051 sample transcript, or choose **Play sample heat** to run the complete sample. Playback always reseeds H-1051, so it works again after a previous completed visit. The conversation labels the sample transcripts; no microphone permission or browser speech service is needed. Typed turns remain available, and spoken replies depend on installed voices. Uploaded audio transcription, actual instruments, remote ML services and real email sending are outside this standalone mock. Estimates are demonstrations and are not physical test certificates.

The previous repository contents remain recoverable from Git history. This replacement contains the frontend mock and deployment configuration.
