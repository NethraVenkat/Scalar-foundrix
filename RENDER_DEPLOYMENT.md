# Scalar IO mock on Render

Deployment status: prepared locally; not deployed. Render account connection is still required.

The existing React layouts, styles and assets are preserved. `render.yaml` configures a static site using the frontend's `build:mock` command. No backend, Python service, database or provider keys are needed.

- Root directory: `MetalliSense_Frontend_R/MetalliSense_Frontend`
- Build command: `npm ci --include=dev && npm run build:mock`
- Publish directory: `dist`
- Environment: `VITE_MOCK_MODE=true`, `VITE_MOCK_STANDALONE=true`, `VITE_BROWSER_STT=false`
- Entry pages: `/#/voice-heat-sheet` and `/#/dashboard`

The standalone flag keeps copilot requests inside the browser mock. Business records persist in each visitor's browser. Browser speech recognition depends on browser support and microphone permission; sample heats and typed turns work without an Agent. Uploaded audio transcription and real email delivery are not included.

Validation: production mock build passed. 84 focused checks passed; the Node gate parity check was excluded because backend dependencies are absent. Browser verification could not complete because browser access is unavailable and the test browser executable is missing. No live microphone or remote Render deployment has been verified.

To retain an existing hybrid local demo, set `VITE_MOCK_STANDALONE=false`. Do not add provider secrets to frontend environment variables.
