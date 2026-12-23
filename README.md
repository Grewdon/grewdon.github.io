# Grewdon_GG21 website

Official link hub for Grewdon_GG21. Plain HTML, CSS and JavaScript. No build step. GitHub Pages serves the site from the `master` branch.

## Pages

| Page | Path | What it holds |
| --- | --- | --- |
| Links | `/` (`index.html`) | YouTube, Twitch, Discord, X, Bluesky, GitHub and Speedrun.com cards |
| Friends | `/friends` | Featured creators and streamers |
| Games | `/games` | Featured games and series |
| Stream | `/stream` | Twitch player and stream schedule in the viewer's local time |
| Pokémon | `/pokemon` | Grewdon's team and the roster |
| Meret | `/pokemon/meret` | Meret's team and the roster |
| Not found | `404.html` | Custom error page. It uses absolute paths (`/styles.css`, `/index`) because it shows at any missing address |

## Files

- `styles.css` holds all shared styles. `app.js` holds shared behaviour: footer year, mobile sidebar, schedule time conversion and the particle background.
- Links use short addresses, without `.html` (for example `friends`, `pokemon/meret`). GitHub Pages serves both forms, so keep the short form in every `href`.
- `robots.txt` blocks AI training crawlers and keeps normal search engines allowed.
- `.nojekyll` turns off Jekyll. `.well-known/discord` verifies the domain for Discord.
- `avatars/`, `games/`, `icons/` and `pokemon/` hold the site images. The Pokémon cards load sprites from the PokeAPI sprite list on `raw.githubusercontent.com`.

## Notes for edits

- Update the `sha` from GitHub before you upload a changed file. Check the returned `content.sha` against the local Git blob SHA.
- GitHub Pages can take about a minute to show a change. Files are cached for 10 minutes (`max-age=600`).
