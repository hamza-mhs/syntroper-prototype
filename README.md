# syntroper-prototype

The code behind **syntroper-prototype.vercel.app** (GitHub: `hamza-mhs/syntroper-prototype`). Snapshot taken 12 Dec 2026 at commit `ae3e850`, "JR2: sign-in journeys…".

- **What Vercel serves:** `index.html`, one self-contained file. `vercel.json` rewrites `/` to it.
- **Tabs:** Codona (top bar breadcrumbs, dark; its light mode = Light mode v2) · Light mode v2 · Light mode v3 (v2 + depth tokens, 14 Dec) · Dashboard · Website · Journey · Free · Journey · Paid · Journey · Invited · Which team am I in · Empty state · Guide · Empty state · Map · Decisions. Hidden on 14 Dec (FB151, kept commented out in `index.html`): Light mode flat, flat · 32px dots, Breadcrumbs A/B/C.
- **Editable pages:** in `source/`. After editing one, run `cd source && python3 apply_fb150.py && python3 apply_fb151.py && python3 apply_fb152.py && python3 build_flat_light.py && python3 build_index.py`, then commit and push.
- **Full feature description:** `Codona_Functional_Specification.md` (v0.3), with the file map in §22.

Not included in this zip:
- `.git` (the history)
- `demandbird/` (an unrelated client project in the same folder)

In this zip, `Codona_Prototype_final.html` is the FB141 version that matches the live site. Your repo copy doesn't have the FB141 rail spacing yet.
