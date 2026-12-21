# Race Weekend for DeskThing

A personal, unofficial F1 dashboard for DeskThing 0.11.17. It counts down to the next scheduled session, including testing sessions listed by OpenF1, shows timing, positions, laps and weather, and celebrates the classified Grand Prix winner with a driver-specific animation. The countdown uses the DeskThing computer's clock, so keep that clock accurate.

Press the wheel to open upcoming weekends, turn it to browse, and press it again to see a weekend's sessions. The back button returns to the weekend list and then the main screen. The screen also provides touch controls. Each session shows the track's time and the DeskThing computer's local time; check the computer's time-zone setting. Track time and artwork are unavailable for circuits not yet included.

The first three top buttons open driver championship standings, team championship standings, and teams with their drivers. Turn the wheel to scroll and press Back to return. Before the first race of a new season starts, standings show the previous season. Standings are from OpenF1's beta championship endpoints and may be delayed or unavailable; live data requires a paid OpenF1 account. The team list is a snapshot from the latest available session, so it may include substitute or practice drivers rather than the complete season lineup.

In the team list, select a team with the wheel or touch to see its history and driver profiles; press Back to return. Historical statistics are a bundled F1DB v2026.23.0 snapshot and will not update automatically. Seasons count those with race entries, not necessarily consecutive years. Team history lists known predecessor identities; results and titles shown belong to the named constructor, not necessarily its predecessors. The displayed team bases are a 2026 snapshot and may change. Profiles unavailable in the snapshot are labeled as such.

The fourth top button opens a warning screen before visiting the official news website directly on the device. That site does not permit embedding in DeskThing. Opening it leaves DeskThing, may require a device restart to return, and may not work if the device has no internet connection or cannot run the site. The website has its own cookies, tracking, privacy terms, and accessibility behavior.

## Circuit artwork and rights

Circuit diagrams are by **Jules ROY**, from [f1-circuits-svg](https://github.com/f1db/f1-circuits-svg/tree/c1bcd6fcb1b6fdb662136daa6bc19f3a2f870f65), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original diagrams are unmodified; local filenames were changed to match circuit IDs. The full license is included in the app package under `licenses/circuit-maps-CC-BY-4.0.txt`. These are the latest layouts available in that source and may not reflect subsequent circuit changes.

No official series logos are included. Real event and team names and data may be subject to third-party terms or trademark rights; the OpenF1 service describes its data as intended for personal, non-commercial use. Check permissions and obtain legal advice before distribution or commercial use.

Team and driver historical data is adapted from [F1DB v2026.23.0](https://github.com/f1db/f1db/releases/tag/v2026.23.0), by the F1DB contributors, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The data was filtered and summarized for this app. Attribution and the license are included under `licenses` in the package. Team base locations were checked against the [2026 team profiles](https://www.formula1.com/en/teams).

## Live access

Live OpenF1 data requires an [OpenF1 sponsor account](https://openf1.org/). Schedule and historical data are free. The dashboard checks for results every 30 seconds; the winner animation starts when OpenF1 publishes the race classification, which may be after the finish. Use **Dismiss celebration** to close it or **Replay winner celebration** to see it again.

Keep your OpenF1 credentials on your computer, not in this project or the app package. On Windows:

1. Search for **Edit environment variables for your account** and open it.
2. Under **User variables**, choose **New**. Add `OPENF1_USERNAME` with your OpenF1 username.
3. Add another variable named `OPENF1_PASSWORD` with your OpenF1 password.
4. Fully quit and restart DeskThing so its server inherits the new variables.

Do not share screenshots of those values. Live sessions will display an error if credentials are missing or rejected. The schedule can be unavailable until OpenF1 publishes it.

## Build and install

Install Node.js, then in this folder run:

```powershell
npm install
npm run build
```

Install the generated ZIP from `dist` through DeskThing's app installation interface. The computer running DeskThing needs internet access and must remain running, with the app active for the celebration to appear. The app polls OpenF1 approximately every 30 seconds during a session and may not immediately reflect all track events. Timing data is subject to OpenF1 availability. If data cannot be retrieved, the app displays the error and keeps the last successful update for the same session.

Run `npm test` for the focused logic tests.

OpenF1 is an independent project. This app is not affiliated with Formula 1, the FIA, or OpenF1.

Before distribution, review the [draft policies and release checklist](docs/RELEASE-PRIVACY.md). Analytics is not implemented; an opt-in provider and consent flow must be selected and built before tracking is enabled.
