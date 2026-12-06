# GTA VI – Vice City Portal Quest Guide

**Application concept and guide design by JSpace** ([GitHub: onyxpot](https://github.com/onyxpot)).

© 2026 JSpace (onyxpot). All rights reserved. [Copyright notice](LICENSE.txt).

Created on 5 December 2026. JSpace designed Vice City Portal so a player can find the next checkpoint, recognise a successful action in the game and reveal a hint when needed. The first recorded version of the guide is [commit 4f27c1d](https://github.com/onyxpot/Vice-City-Portal/commit/4f27c1d).

[Česká mapa a návod](https://onyxpot.github.io/Vice-City-Portal/cs/) · [English map and walkthrough](https://onyxpot.github.io/Vice-City-Portal/en/)

[Open in your preferred language](https://onyxpot.github.io/Vice-City-Portal/).

An interactive guide in 14 languages and regional variants to the 14 checkpoints of the Vice City Portal quest. Each stop includes a map, gameplay screenshots, activation instructions and a short gameplay clip in the native browser player. Progress is saved in the player's browser.

Map tiles © GTADB and contributors. The guide stitches and crops the tiles, converts them to WebP and adds checkpoint markers. [Map source](https://map.gtadb.org/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

The optional helicopter maps mark a helipad, rooftop or waterside pickup. Aircraft availability varies. Positions were checked against [Open GTA 6 Map](https://github.com/fbritoferreira/gta6/blob/main/public/data/locations.json), [GTADB landmarks](https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json), [Southwind's aircraft pin](https://gta6gps.com/?p=pin-918109) and [the Maven Residences rooftop](https://gtatown.com/locations/base-jump-008-maven-residences-downtown). The Washington Beach approach follows the [Crimson Palms walkthrough](https://www.dualshockers.com/gta-6-find-helicopters/).

Gameplay imagery © Rockstar Games. The welcome card shows Badger Tower at dusk, from the [GTA6.house location entry](https://gta6.house/library/locations/lpl-tower). Screenshot and walkthrough credits are listed under **Sources** in the guide.

The checkpoint clips are excerpts from [HelloItsVG’s Vice City Portal walkthrough](https://www.youtube.com/watch?v=RQKhlKn6AEQ). Each clip links to its original source.

The share image pairs the [Vice City wordmark](https://commons.wikimedia.org/wiki/File:Grand_Theft_Auto_Vice_City_logo.svg) by Rockstar Games with the GTA VI artwork and JSpace signature from the guide’s first cover.

Crimson Palms street access: the pink line traces the street-side curved driveway on the GTADB day tile, not surveyed door or elevator coordinates. The lobby layout is visible in [Hritwik Raj’s in-game walkthrough](https://thebasedotaku.com/guides/gta-6-sniper-meme-easter-egg-guide/). The [DPJ approach and elevator sequence, 3:21–3:41](https://heisthomie.com/gems/tp-internal-affairs-ff-sr-unique-sniper-rifle-a-00fe68) supplies the glass entrance photo at 3:25 and shows the ROOF selection.

## Private usage statistics

The guide supports an owner-managed Umami Cloud website. To enable it, copy the public website ID and script URL from the website's tracking code into `telemetry.js` and deploy. Leave the Umami share URL disabled to keep the reports private. An empty website ID disables collection.

Statistics start automatically on a normal visit. The guide respects Global Privacy Control, Do Not Track and previously saved opt-outs. Counts can be affected by blocking, shared devices and bots. Compare visitors with the `guide-interaction` event for a view of visits with at least one guide-button click.

In Events, filter by checkpoint to see views, completions, corrections, map mode changes, photo opens and video plays. The `guide-visible` event reports elapsed seconds with the guide tab visible, split by checkpoint. Hidden-tab time is excluded. Sudden browser exits can lose the final interval.

Open **Sessions** and select a visitor to see their recorded activity over time. Each guide event includes the selected checkpoint and the number of completed checkpoints. A checkpoint view includes its previous location (0 on opening the page), its status and whether it was seen earlier on the same page. Completion and undo events include the completed count before and after the change. Undoing progress back to zero also emits `progress-reset`.

On completion, `elapsed_seconds` is wall-clock time since the preceding progress change, including breaks and time away from the guide. If this timestamp is unavailable on an older save or on the first step, it starts at the current page opening. The `timed_from` property identifies the baseline. For time spent viewing a specific checkpoint, sum its `guide-visible.seconds` intervals within the visit. The guide cannot measure actions inside the game or recover history after browser data is erased.

## Optional one-time support

1. Create your Ko-fi page under the JSpace display name. In Ko-fi Payment Settings, connect your PayPal or Stripe account and complete the provider's payout setup. For bank payouts with Stripe, add your payout bank account in Stripe.
2. The footer links to [JSpace on Ko-fi](https://ko-fi.com/jspace). To change the destination, update `supportPage` in `support.js` and commit to the Pages publishing branch (`main`). A blank value hides the link on every guide and checkpoint page.
3. After the Pages deployment, open the live guide in a private window. The footer link should open your public page with the correct recipient and one-time payment option. A successful real contribution should appear in PayPal or Stripe. Bank settlement follows the provider's payout schedule.

[Ko-fi payment setup](https://help.ko-fi.com/hc/en-us/articles/115003980093-How-do-I-get-paid) · [Ko-fi fees](https://help.ko-fi.com/hc/en-us/articles/360002506494-Does-Ko-fi-take-a-fee)
