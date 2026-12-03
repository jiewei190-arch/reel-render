**Free Video Studio — hand this folder to Claude**

This project prepares original illustrated Shorts using local tools. New paid API spending is **$0**. Your existing Claude subscription, hardware, electricity, storage, and time are separate costs.

On your Windows PC:

1. Extract this package to a short path such as `C:\AI\Claude_Free_Video_Studio`.
2. Open that folder in Claude Code, or give Claude access to it in its local coding environment.
3. Paste the message below. Claude should inspect the PC, install the free components, and run the first test.

```text
Read CLAUDE.md and docs/INSTALL_WINDOWS.md in this project. Set up the free
local video workflow on my PC and carry out the first_test project.
Use the included scripts before writing replacements. Keep paid API spending
at $0. First run doctor.py and the labeled technical smoke test. Then set up
ComfyUI/SDXL and Kokoro, make the three real illustrations and narration,
and render an approximately 15-second original test. Finally try one short
FramePack animated shot and use it if it improves the edit.
Continue through routine setup and fixes. Read current official docs for
version changes. Tell me if a step truly needs my interaction. Report what
you actually rendered and what remains untested on my hardware.
```

If using ordinary Claude chat, upload this package or its instruction files and ask it to guide you through the same steps. Chat without local execution access cannot install tools on your PC. You can run its commands manually.

Included: a Windows bootstrap, local image-generation client, voice generator, video renderer, sample project, prompts, troubleshooting, and tests. Model weights and third-party application bundles are downloaded separately on your PC. The package's small file size is expected.

The included smoke test uses labeled technical cards. It verifies the renderer and is not a sample of finished artwork. AI generations and Windows installation still need to be tested on your PC; read `docs/VALIDATION.md` for the checks already completed.
