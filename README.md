# Vice City Portal — GTA 6 interactive map and quest guide

[Open the Vice City Portal map](https://onyxpot.github.io/Vice-City-Portal/) to follow the route from Badger Tower through all 12 LPL substations to Reactor 2. Each checkpoint shows where to go and which switch to use. This is the GitHub repository for the guide.

[Badger Tower – Start the quest](https://onyxpot.github.io/Vice-City-Portal/en/checkpoints/badger-tower/) · [Zenith – First substation](https://onyxpot.github.io/Vice-City-Portal/en/checkpoints/zenith/) · [Reactor 2 – Open the portal](https://onyxpot.github.io/Vice-City-Portal/en/checkpoints/reactor-2/)

**Application concept and guide design by JSpace** ([GitHub: onyxpot](https://github.com/onyxpot)).

© 2026 JSpace (onyxpot). All rights reserved. [Copyright notice](LICENSE.txt).

Created on 5 December 2026. JSpace designed Vice City Portal so a player can find the next checkpoint, recognise a successful action in the game and reveal a hint when needed. The first recorded version of the guide is [commit 4f27c1d](https://github.com/onyxpot/Vice-City-Portal/commit/4f27c1d).

[Česká mapa a návod](https://onyxpot.github.io/Vice-City-Portal/cs/) · [Vice City Portal Guide for GTA 6 – interactive map and walkthrough](https://onyxpot.github.io/Vice-City-Portal/en/)

[Open in your preferred language](https://onyxpot.github.io/Vice-City-Portal/).

An interactive guide in 14 languages and regional variants to the 14 checkpoints of the Vice City Portal quest. Each stop includes a map, gameplay screenshots, activation instructions and a short gameplay clip in the native browser player. Progress is saved in the player's browser.

Map tiles © GTADB and contributors. The guide stitches and crops the tiles, converts them to WebP and adds checkpoint markers. The portrait map includes more of the area north and south of each checkpoint. [Map source](https://map.gtadb.org/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

The optional helicopter maps mark a helipad, rooftop or waterside pickup. Aircraft availability varies. Positions were checked against [Open GTA 6 Map](https://github.com/fbritoferreira/gta6/blob/main/public/data/locations.json), [GTADB landmarks](https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json), [Southwind's aircraft pin](https://gta6gps.com/?p=pin-918109) and [the Maven Residences rooftop](https://gtatown.com/locations/base-jump-008-maven-residences-downtown). The Washington Beach approach follows the [Crimson Palms walkthrough](https://www.dualshockers.com/gta-6-find-helicopters/).

Gameplay imagery © Rockstar Games. The welcome card shows Badger Tower at dusk, from the [GTA6.house location entry](https://gta6.house/library/locations/lpl-tower). Screenshot and walkthrough credits are listed under **Sources** in the guide.

The checkpoint clips are excerpts from [HelloItsVG’s Vice City Portal walkthrough](https://www.youtube.com/watch?v=RQKhlKn6AEQ). Each clip links to its original source. Its preview image shows a frame from the arrival at that checkpoint.

The share image pairs the [Vice City wordmark](https://commons.wikimedia.org/wiki/File:Grand_Theft_Auto_Vice_City_logo.svg) by Rockstar Games with the GTA VI artwork and JSpace signature from the guide’s first cover.

Crimson Palms street access: the pink line traces the street-side curved driveway on the GTADB day tile, not surveyed door or elevator coordinates. The lobby layout is visible in [Hritwik Raj’s in-game walkthrough](https://thebasedotaku.com/guides/gta-6-sniper-meme-easter-egg-guide/). The [DPJ approach and elevator sequence, 3:21–3:41](https://heisthomie.com/gems/tp-internal-affairs-ff-sr-unique-sniper-rifle-a-00fe68) supplies the glass entrance photo at 3:25 and shows the ROOF selection.

At Reactor 2, the player confirms arrival before the postcard takes the place of the guide. Players can save a portrait or landscape edition. The postmark uses the local calendar day of confirmation, stored with that browser’s progress. Returning to the guide preserves completion. The sign-your-postcard prompt uses the bundled [Archivo Black](postcards/ArchivoBlack-OFL.txt) typeface. A legacy save without a recorded date receives a Malibu postmark.

The completion postcard’s Malibu stamp is a cropped print of the original bar photograph on page 12 of the [Vice City manual, printed page 12](https://media-rockstargames-com.akamaized.net/rockstargames-newsite/img/manuals/en_us/GTATrilogy_GTAVC_PS2_Manual_M01.pdf#page=8). The optional signature is rendered on the player’s device using [Yellowtail (Apache 2.0)](postcards/Yellowtail-LICENSE.txt), with [Caveat (SIL OFL)](postcards/Caveat-OFL.txt) for Cyrillic.

## Release fingerprints

JSpace (onyxpot) publishes SHA-256 fingerprints of the site files in [SHA256SUMS](SHA256SUMS). To compare an exact copy, use the manifest from the corresponding commit in this repository and run `shasum -a 256 -c SHA256SUMS` from the site root. When a reader copies walkthrough text, its plain-text and HTML versions include the source page and JSpace credit. The rights and credits for third-party materials are listed above.

## Private usage statistics

The landing page, localized guides and checkpoint pages use Google Tag Manager (`GTM-MC5BDPTJ`) through `telemetry.js` on the production site. The guide uses the original GA4 destination `G-PFBGK1TPSB`. The second destination added in container version 2 is disabled on this site. Check the published container before changing the destination. Automated checks can load the container with GA4 collection disabled.

Before a choice, Google receives cookieless measurements. All 14 languages offer an optional checkbox on the opening card. It starts unchecked unless a valid grant exists. After a refusal the checkbox stays available and unchecked when the card is reopened. Browser privacy restrictions or a legacy opt-out disable this control and show the reason. The guide also reports a settings script load failure without enabling measurement. The local preference controls in `privacy-settings.js` work independently of `telemetry.js`. Blocking the measurement script still prevents tracking. A checked box indicates a saved preference, not delivery to Google. Changing the checkbox applies the preference immediately. Closing the card or following the tower route does not change it. The guide and articles also offer analytics settings above the footer. Accepting enables project-scoped analytics cookies for up to 180 days. Declining stops GA4 collection and removes those cookies. Change the choice in the same place. The browser remembers it for 180 days when local storage is available. Advertising consent stays denied. Page URLs omit query strings and fragments and the referring address is limited to the origin.

### GA4 mission reports

After analytics consent, filter the Events report by `step_` and sort by event name. Compare total users for each numbered confirmation. Event counts include repeated confirmations after undo. `mission_start` is the first checkpoint confirmation and `mission_complete` requires the final arrival confirmation. Use these two events in a closed funnel with indirect progression for a same-user completion rate. Opening a page, selecting a future checkpoint and reopening a postcard do not count as progress. These events describe actions in the guide. Game state cannot be verified.

`mission_step` indicates the step of an interaction. For `mission_pause` and `mission_resume` it is the next unfinished step, even when viewing another location. Hiding a tab may be temporary. Compare successive confirmations to investigate drop-off. Events before consent are not replayed. A player can therefore join measurement midway.

### Umami

The live guide and all standalone checkpoint pages use the owner's [private Umami dashboard](https://cloud.umami.is/). Open Vice City Portal and choose a date range. Visitors estimates distinct visitors. Visits counts visits. Referrers shows the referring origin when the browser supplies one.

For postcard uptake, count distinct measured visitors per event in the same period. `postcard-open` fires once when the card becomes usable in an opening (`entry` distinguishes completion and return). `postcard-save-attempt` counts activation of an available PNG download. `postcard-share-handoff` counts a resolved native file share. The share menu, choice of network, external link, cancellation and errors are recorded separately. A published social post or a saved file on disk cannot be confirmed by this guide. Event properties include the format and omit the signature and image.

Use Events to distinguish a page load from play. `guide-interaction` fires on the first qualifying action per page load, including an opened help section, guide control or video playback. For a visit-level rate, count distinct visits containing that event and divide by all measured visits in the same period. Reloads and language changes can produce another event. `checkpoint-view` includes the initial checkpoint shown automatically. `hint-open` records opening optional help, `open-interactive-guide` follows a standalone checkpoint into the interactive map, and `route-complete` records marking the final step complete in the guide. An undo followed by completion can record another finish. Event properties include the guide language and page type.

Measurement respects Global Privacy Control, Do Not Track and previously saved opt-outs. Automated visits and live frames embedded by the owner's localhost comparison pages with a loopback referrer are excluded. Blockers can prevent collection. Data for new events starts at deployment.

In Events, filter by checkpoint to see views, completions, corrections, map mode changes, photo opens and video plays. The `guide-visible` event reports elapsed seconds with the guide tab visible, split by checkpoint. Hidden-tab time is excluded. Sudden browser exits can lose the final interval.

Open **Sessions** and select a visitor to see their recorded activity over time. Each guide event includes the selected checkpoint and the number of completed checkpoints. A checkpoint view includes its previous location (0 on opening the page), its status and whether it was seen earlier on the same page. Completion and undo events include the completed count before and after the change. Undoing progress back to zero also emits `progress-reset`.

On completion, `elapsed_seconds` is wall-clock time since the preceding progress change, including breaks and time away from the guide. If this timestamp is unavailable on an older save or on the first step, it starts at the current page opening. The `timed_from` property identifies the baseline. For time spent viewing a specific checkpoint, sum its `guide-visible.seconds` intervals within the visit. The guide cannot measure actions inside the game or recover history after browser data is erased.

## Optional one-time support

1. Create your Ko-fi page under the JSpace display name. In Ko-fi Payment Settings, connect your PayPal or Stripe account and complete the provider's payout setup. For bank payouts with Stripe, add your payout bank account in Stripe.
2. The footer links to [JSpace on Ko-fi](https://ko-fi.com/jspace). To change the destination, update `supportPage` in `support.js` and commit to the Pages publishing branch (`main`). A blank value hides the link on every guide and checkpoint page.
3. After the Pages deployment, open the live guide in a private window. The footer link should open your public page with the correct recipient and one-time payment option. A successful real contribution should appear in PayPal or Stripe. Bank settlement follows the provider's payout schedule.

[Ko-fi payment setup](https://help.ko-fi.com/hc/en-us/articles/115003980093-How-do-I-get-paid) · [Ko-fi fees](https://help.ko-fi.com/hc/en-us/articles/360002506494-Does-Ko-fi-take-a-fee)
