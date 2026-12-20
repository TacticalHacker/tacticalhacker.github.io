# Tactical Hacker site

The site at https://tacticalhacker.github.io/. Plain HTML, CSS and JS, no build step. Open `index.html` in a browser, or serve the folder with `npx serve .` (the activity strips need a server, because the page fetches `data/activity.json`).

`DESIGN.md` describes the layout and the brand tokens.

## What goes on the Apps list

Show a project only if it runs today, one of us still maintains it, and a stranger gets something out of it in five minutes. In practice that means all three of these:

- a live link or an install (a download, an APK, a one-line `npx`),
- a commit in the last 12 months,
- a README that says why it exists.

A project that passes but started as an old college idea goes in the quieter **Rebuilt classics** line, not next to SquadFit. A project that fails comes off the page; it stays on our GitHub profiles.

## Activity strips

Each app with a source repo shows 5 small blocks, one per calendar month (oldest on the left), shaded by how many commits landed that month. Hover a block for the month and the count.

- The page reads `data/activity.json`. It never calls GitHub itself, so it stays fast and never hits a rate limit.
- `.github/workflows/activity.yml` rebuilds that file once a day (and on **Actions → Update activity strips → Run workflow**). It runs `scripts/activity.mjs`, which finds every `data-repo="owner/name"` attribute in `index.html` and counts commits on each repo's default branch.
- It commits the file only when a number changes.
- To give a new app a strip, add `<div class="activity" data-repo="owner/name" hidden></div>` to its card (add `activity--coral` for Roshan or `activity--mint` for Nikhil), then run the workflow.
- A repo the workflow can't read is left out of the file, and its row shows no strip.

### Private repos (Null Hop)

The workflow's built-in token reads public repos only. To include a private repo such as `TacticalHacker/NullHop`, add a token:

1. On GitHub, open **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. **Resource owner:** TacticalHacker. (If the organization doesn't allow fine-grained tokens yet, an owner turns that on in the org's **Settings → Personal access tokens**, and may need to approve the token.)
3. **Repository access:** Only select repositories → `TacticalHacker/NullHop`.
4. **Permissions:** Repository permissions → **Contents: Read-only**. GitHub adds Metadata: Read-only by itself. Nothing else is needed.
5. Pick an expiry and generate the token.
6. In this repo, open **Settings → Secrets and variables → Actions → New repository secret**. Name it `ACTIVITY_TOKEN` and paste the token.
7. Run the workflow once from the Actions tab.

A fine-grained token still reads every public repo, so the other strips keep working with it. It covers one owner's private repos, so a private repo under a personal account would need its own token. When the token expires, the private rows just lose their strip until it's replaced.

## Last week on GitHub

Under the two person cards, the homepage shows 2 or 3 plain lines on what we shipped the week before, with the dates.

- The page reads `data/weekly.json`. If the file is missing or `lines` is empty, the block stays hidden.
- A scheduled Claude run writes that file every Monday morning (IST). It reads the past week's merged pull requests and commits to the default branch in the public TacticalHacker repos, writes the lines, and pushes only that file straight to `main`. Private repos stay out.
- The file looks like this. Only the first 3 lines show.

```json
{
  "week_start": "2026-12-13",
  "week_end": "2026-12-19",
  "generated_at": "2026-12-20T04:05:00Z",
  "lines": ["One line per repo or theme, naming the repo."]
}
```

To skip a week, empty `lines`. To fix a line, edit the file by hand; the next Monday run replaces it.

## Notes

- Photos come from each GitHub profile picture. To use other photos, change the two `person-photo` image paths in `index.html`.
- Add a SquadFit screenshot at `assets/squadfit.png`. Until then the image area is hidden.
- Videos show a thumbnail and load the YouTube player only when clicked.
