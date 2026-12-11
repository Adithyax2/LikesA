# LikesA: YouTube likes, live viewers and subscribers for OBS

**To start, open https://adithyax2.github.io/LikesA/** (free GitHub Pages; it's always there). It walks you through everything.

![The slim bar with the names strip joined to its right end: likes, people watching now, subscribers, then the newest subscribers scrolling slowly. A new subscriber makes the number count up slowly, and their name shows up in red](images/bar-names.gif)

| Long stream (16:9) | Short stream (9:16) |
|---|---|
| <img src="images/layout-long.png" alt="Long stream: the bar with the names running across the black strip above the game, to the right edge" width="560"> | <img src="images/layout-short.png" alt="Short stream: the bar with the names, right under the game" width="177"> |

*The pictures use pretend numbers and names. On the setup page, the **▶ Show a new subscriber** button plays this in the preview.*

You can also double-click `setup.html` in this folder; it works the same way, without the internet page.

- The counter links point to the online pages, so OBS loads them from the internet and they keep working even if this folder moves.
- The API key sits after `#` in each link (`...bar.html?ch=UC...&for=long#key=...`). Browsers never send the `#` part to the web server, so GitHub never sees the key; only Google does, when the counter asks YouTube. Older links with `?key=` still work.
- To change the pages: edit the files here, then `git commit` and `git push` (repo `Adithyax2/LikesA`, branch `main`). GitHub Pages updates in about a minute.

- `setup.html`: the one-time setup. You get a free YouTube API key, check your channel, pick a look, and copy the links into OBS Browser sources.
- `bar.html`: the **slim bar** (the default). Likes, live viewers and subscribers on one small line, one Browser source per scene (a long link and a short link). With `names=1` it carries the names strip on its right end, in the same Browser source.
- `likes.html`: the **big cards**, one Browser source per number: likes for long and short, live viewers for long and short, and one for subscribers that goes in both.
- `names.html`: the **names strip**. It slowly scrolls the names of your newest subscribers. The bar loads it by itself; with the big cards it's its own Browser source (one link for long and short scenes).
- `apps-script/`: the small Google Apps Script the names strip needs (setup step 5 shows it with Copy buttons).

OBS loads them through the links from setup.html (Browser source, "Local file" unticked, `file:///...bar.html?...` or `file:///...likes.html?...`).

## Where the bar goes (from the channel's own lives, checked 2026-12-11)
- **Long (1920×1080):** the phone game fills the full width, with an empty black strip above it (rows 0–100) and below it (976–1080). The same in every long live checked. The bar goes in the top strip, top left: Browser 640×72 at Position 20, 14. It never covers the game, the minimap or the hand cam. Viewers who zoom the stream to fill a phone screen don't see the strip, so the bar stays out of their way too.
- **Short (1080×1920):** the game is on top (rows 128–885) with the hand cam under it. The bar goes in the middle, right under the game: Browser 640×72 at Position 220, 896. That's away from YouTube's phone buttons (right side) and the live chat (bottom). It's the same row where the old like and subscriber numbers sat.
- **With the names joined on** (setup step 5), the same spots get a wider box: long **1880×72 at 20, 14** (the names run across the whole top strip, to the right edge), short **1000×72 at 40, 896**.
- Set the position in OBS with right-click → Transform → Edit Transform (Ctrl+E).

## How it works
- **Likes** (`count=likes`, the default):
  - Every few minutes it asks YouTube (Data API v3, your own key) whether your channel is live. Uploads playlist + videos.list costs 2 units.
  - After about a minute with no stream found, it also tries search.list (100 units), at most 3 times per stream.
  - While you're live it reads the like count every 12 s (1 unit) and looks for new streams every 60 s. That's about 300 units an hour; the free limit is 10,000 a day.
  - It only shows while you're live.
- **Live viewers** (`count=viewers`):
  - How many people are watching the live stream right now (`liveStreamingDetails.concurrentViewers`).
  - It comes in the same videos.list answer the like counter already gets, and shares its cache. So it costs **no extra quota**.
  - It updates as often as the likes (every 12 s while live) and only shows while you're live, like the likes.
  - YouTube leaves the number out until someone watches, so a fresh stream shows 0.
  - It has an eye icon and the word "Watching". No goal and no flying icons, because the number goes up and down all the time.
- **Subscribers** (`count=subs`):
  - channels.list statistics costs 1 unit. It asks every 60 s while OBS is streaming or recording, and every 5 min otherwise.
  - It shows all the time.
  - YouTube only shares a rounded number (61,734 shows as 61,700), so it moves in steps.
  - Auto goal is the next round number (61,700 → 70,000).
- OBS tells the page when streaming starts or stops (`obsStreamingStarted`), so it looks more often right after you go live.
- Long and short live at the same time: the `for=long` link follows the wide stream, `for=short` the tall one. It tells them apart by the player shape YouTube reports, or "#shorts" in the title. With only one live stream, both links show it.
- Counters of the same kind share one cache in localStorage, so extra Browser sources don't double the quota.
- Messages ("Ready", "key not valid") only show for 90 s after OBS loads the source, and never while streaming or recording.

## The slim bar (bar.html)
- One line: thumbs-up + likes, eye + live viewers, YouTube logo + subscribers, with thin lines between them.
- It's quiet: no flying icons and no goals. Likes glide to the new number quickly, with one small pop of the icon. The **subscriber number counts up slowly** (about 3 seconds, a few small steps a second) and its icon swells gently once.
- Likes and viewers show only while you're live. Subscribers show all the time, so off air the bar shows just the subscribers.
- It asks YouTube exactly what the cards ask, and uses the same localStorage caches (`likesa:v1:<ch>` and `likesa:v1:<ch>:subs`). The long bar, the short bar and any cards together cost the same quota as one set.
- It fills the height of its Browser box. In 640×72 the numbers are about 35 px tall on a 1080 canvas.
- Link settings: `key`, `ch`, `for` long|short|any, `show` (any of likes,viewers,subs, comma separated; default all three), `theme` yt|dark|light|red|clean (yt = dark see-through box with red icons), `align` left|center|right (where the bar sits in its box), `color` (hex, no #), `demo=0|1|2`, `preview=1`, `names=1` (join the names strip; the script link goes after `#` as `src=...`, next to the key), plus the strip's `count` and `speed`.
- With `names=1` the bar sits at the left of its box (at most 60% of the width) and the names strip fills the rest: it starts just behind the bar's rounded right end, is a bit thinner than the bar (78% of its height), and has no "New subs" word. It shows and hides with the bar.

## The names strip (names.html)
- YouTube only tells the **channel owner** who subscribed, never an API key. So the names come from a small free Google Apps Script in the owner's own Google account (`apps-script/Code.gs` + `apps-script/appsscript.json`), deployed as a Web app ("Execute as: Me", "Who has access: Anyone").
- The script asks `subscriptions.list` with `myRecentSubscribers=true` (newest first) and sends back only the names, the channel name and its id. It has **read-only** YouTube permission (`youtube.readonly`). It keeps its answer for 50 s, so several strips share it.
- **Only public subscriptions are shared by YouTube.** People who keep their subscriptions private never show up, so the strip shows some new subscribers, not all of them.
- The strip asks the script every minute while OBS is streaming or recording (and in a browser tab), every 5 minutes when OBS is just open. A new name joins at the end of the current loop, first in line and in the main colour, so nothing jumps.
- With the slim bar it rides on the bar (see above): setup step 5 gives new bar links that carry the names. A new name starts in the middle of the strip, so it can be read before it slides behind the bar.
- With the big cards it's its own Browser source: **long** 1220×72 at Position 680, 14; **short** 1000×72 at Position 40, 28 (black strip above the game, which starts at row 128).
- Link settings: `src` (the script's Web app URL; it goes after `#`, like the key), `theme`, `color`, `count` (how many names, default 10), `speed` (default 2; 1 slow, 4 fast), `label` (default "New subs"), `joined=1` (set by the bar: no label, square left end), `demo=1`, `preview=1`. It only ever asks `https://script.google.com/...` links.
- With nobody to show, the strip stays hidden. Messages only show in the first 90 s after OBS loads it, never while streaming or recording.

## Link settings (likes.html, the big cards)
`key`, `ch` (UC… id), `count` likes|viewers|subs, `for` long|short|any, `theme` yt|dark|light|red|clean, `layout` row|stack, `align` left|center|right, `label`, `goal` (empty|auto|number), `color` (hex, no #).
`theme=yt` is the YouTube style: red logo, big number, small grey goal number next to it, no label.
`demo=0|1|2` gives fake numbers (no key needed); `preview=1` always shows messages.

Recommended Browser source size: row 800×260, stack 420×520.
