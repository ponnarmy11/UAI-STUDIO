# UAI STUDIO

Unified AI Video Studio: one workspace for AI video creation, storyboarding, character consistency, editing, and MP4 export.

## Project status

This repository currently contains the initial project foundation, not a finished application. No AI provider is connected and no generation workflow has been verified.

## Product direction

- Prompt/script to video
- Storyboard and shot planning
- Character/reference consistency workspace
- Reusable templates and motion graphics
- Timeline editing and media processing
- MP4 export
- Browser-first experience for Android and desktop

## Foundation strategy

OpenDirector is the leading foundation candidate because it offers an open-source AI video editor and related project workflows. We will audit its current source, license, dependencies, architecture, and tests before copying, forking, or modifying it.

Upstream: https://github.com/ThinkFlowLab/OpenDirector

## Safety rules

- Never upload private media without explicit user approval.
- Never submit paid or GPU generation jobs without explicit user approval.
- Show provider, model, estimated cost/quota impact, and destination before submission.
- Keep credentials and API keys out of source control.
- Mark every integration as verified or unverified; do not claim completion before tests pass.
