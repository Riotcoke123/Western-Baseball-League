# Western Baseball League History (1995–2002)

A small Node.js website about the Western Baseball League, an independent pro league in the Western US and Western Canada.

## Run it

Requires Node.js 18 or newer. There are no dependencies to install.

```
npm start
```

Then open http://localhost:3000. To use another port, run `PORT=8080 npm start`.

## Pages

- **Home**: overview, founding, franchise timeline grid, champions at a glance
- **Seasons**: one page per year (1995–2002) with events, the champion, awards and that year's teams
- **Teams**: searchable and sortable cards, franchise lineages, and a page for each team
- **Champions**: every final, plus a title count
- **Awards**: Player, Pitcher and Manager of the Year
- **Legacy**: what happened after 2002
- **Sources**: every Wikipedia article used

## Editing the content

Everything lives in `data/league.json`, which is re-read on each request, so edits show up on refresh.
To add a team detail, add `stadium`, `mascot`, `facts` (list), `logo` (an image in `public/img/`) or `source` to that team.

## API

`/api/all`, `/api/league`, `/api/teams`, `/api/teams/:id`, `/api/seasons`, `/api/seasons/:year`,
`/api/champions`, `/api/awards`, `/api/legacy`, `/api/sources`

## Sources

The text is adapted from Wikipedia (Western Baseball League, Bend Bandits, Tri-City Posse and Yuba-Sutter Gold Sox articles)
under CC BY-SA 4.0.
1995 standings and attendance: Copyright by Howe SportsData International, Fish Pier, West #2, Boston, MA 02210 (617) 951-1379.
Team and league logos belong to their owners.
