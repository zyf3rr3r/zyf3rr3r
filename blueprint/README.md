# Maintaining the profile

Run these commands from the profile repository with Node.js 22 or newer. No package installation is needed.

| Command | Purpose |
| --- | --- |
| `node blueprint/build.mjs` | Redraw every SVG and the text report using the saved snapshot. Works offline. |
| `node blueprint/build.mjs --refresh` | Fetch public GitHub data and update only the dashboard, text report and snapshot. |
| `node --test blueprint/activity.test.mjs blueprint/render.test.mjs` | Check data handling, README image sources and generated files. |

## Drawings

Edit the drawing modules in this folder, then rebuild. The [profile README](../README.md) links each illustration to its destination. Each plate has desktop and narrow artwork, plus a still version of each. Keep the still frame readable without playing an animation.

The dashboard’s [text version](activity.md) and drawings share [one dated snapshot](activity.json). The profile combines two measures.

- **Contributions** come from the account’s GitHub calendar. The squares represent daily activity levels, not commit counts.
- **Repository activity** covers public repositories owned by the account. It excludes forks and the profile itself. Each project counts once by primary language. A push from any collaborator counts toward the rolling 30-day activity total.

## Refreshing on GitHub

[Refresh profile dashboard](../.github/workflows/refresh-dashboard.yml) checks daily at 02:17 UTC. It also supports a manual run from the Actions tab on main. It uses the built-in workflow token for the calendar query and Git push. Local runs can use the public calendar without a token.

A failed request, invalid snapshot or failed test stops publication. The previous public dashboard remains visible. If a refresh fails, check the Actions log and the date on the dashboard before retrying. The public calendar fallback depends on the format of GitHub’s contribution page.

After publishing, confirm that the workflow can write to main under the repository’s current settings. Compare the dashboard to the public profile, open the text report and check both viewport sizes with reduced motion on and off.
