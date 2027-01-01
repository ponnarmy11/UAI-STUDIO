# Reference-based Character Studio

## Included in this phase

The UAI shell now includes a browser-local character reference workflow:

- Select or drop one PNG, JPEG, or WebP image up to 10 MB.
- Preview the selected reference before saving.
- Name the character and add visual identity notes.
- Save the image Blob and profile in IndexedDB on the current browser/device.
- Reopen the workspace and see saved character cards.
- Copy a reusable identity-consistency prompt for use in a compatible image/video model.
- Delete a saved profile and its reference image from this browser.

## Privacy and cost

- Images are not uploaded to UAI servers, Cloudflare, OpenDirector, or an AI provider.
- No model API, paid service, GPU job, or external request is triggered by creating a profile.
- IndexedDB data is local to the browser origin and device. It does not sync across devices and may be cleared by browser/site-data cleanup.
- A copied identity prompt is text guidance only. It does not itself generate an image.

## Not implemented yet

- AI-powered face/appearance extraction or automatic character sheet generation.
- Actual image generation, face/identity embeddings, or guaranteed identity preservation.
- Multi-reference galleries, cloud sync, authentication, and project-scoped sharing.
- Direct connection to an image/video generation provider.

A future generation integration must display the provider, model, cost/quota impact, destination, and obtain explicit approval before sending a reference image. Prefer providers with a genuinely free tier; do not assume free GPU capacity or unlimited generations.

## Manual smoke test

1. Open UAI STUDIO and choose **Characters**.
2. Select a PNG/JPEG/WebP image smaller than 10 MB.
3. Confirm the preview appears and enter a character name.
4. Save, reload the page, and confirm the character card remains.
5. Copy the identity prompt and confirm it includes the character name and notes.
6. Delete the character and confirm it disappears after reload.
7. Try an unsupported file type and a file larger than 10 MB; both should be rejected.

Automated build and Android device tests remain pending until a browser/build environment is available.
