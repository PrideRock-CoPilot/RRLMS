# FIGMA Archive

This folder holds archived prototype and Figma-era reference files removed from the active RRLMS runtime.

Rules:
- files under `FIGMA/` are not part of the production or local runtime path
- application code must not import or execute anything from `FIGMA/`
- `FIGMA/server/` contains the archived Node/SQLite prototype backend and must not be used as an active entrypoint
- keep files here only as historical reference while the converted app is verified