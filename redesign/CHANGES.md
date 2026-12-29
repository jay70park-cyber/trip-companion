# Redesign v2: change log (managed separately)

> The live app (`index.html`) is **left untouched**. The redesign is kept only in these files:
> - `redesign/v2.css` — styles
> - `redesign/v2.js` — screen layout and behaviour (it reuses the app's existing functions)
> - `redesign/build.py` — builds the rolling test page `test.html` (with no argument) or a snapshot `MMDD.html` (with a date argument) from index.html plus the two files above
> - `1120.html` — the 2026-11-20 test page (**generated file, do not edit by hand**)
>
> Test URL: https://dev--classy-puffpuff-3becd9.netlify.app/1120.html  (with the developer card: `?dev=1`)
> **Test page (always the latest): https://dev--classy-puffpuff-3becd9.netlify.app/test.html**
> Version policy (Jay, 11/23): **don't make a version file for every change** — log changes in this CHANGES.md (and in memory), and make a dated snapshot (`MMDD.html`, frozen copy in `redesign/snap/MMDD/`) **only at major changes or on a set cycle** (e.g. before production release, when the design is approved, or weekly).
> Snapshots so far: `1120.html` (first redesign), `1123.html` (description moved up), `1128.html` (just before the production release).

## How it is managed
- **When index.html changes:** run `python3 redesign/build.py` to rebuild today's date page (`MMDD.html`). Features added to the app carry over to the redesign as they are.
- **To roll back (discard the redesign):** delete the `redesign/` folder and the date pages (`MMDD.html`). index.html is unaffected.
- **To adopt:** after approval, add 3 lines to index.html (the fonts link, v2.css, v2.js). Keep the pre-adoption state in the `backup-pre-redesign` branch.
- **Pre-adoption backup:** GitHub branch `backup-pre-redesign` (commit ca6dcea, 2026-11-20).

## Changes

| ID | Item | Description | Files |
|---|---|---|---|
| R1 | Tab layout | Sections are assigned to tabs (Explore = location + search + list; Walks = location + course card; Hiking = location + list; Saved = saved list). | v2.js, v2.css |
| R2 | Map + bottom sheet | The guide view goes into a bottom sheet, and the app's map element moves to a full-screen layer behind it. | v2.js, v2.css |
| R3 | Bottom tab bar | 4 fixed tabs (Explore / Walks / Hiking / Saved), line SVG icons, labels in 5 languages. | v2.js, v2.css |
| R4 | Chip icons | Chip emoji replaced with 1.5px-stroke SVG icons (9 kinds); pill-shaped chips. | v2.js, v2.css |
| R5 | Saved | ☆ Save button on place and mountain rows; Saved tab (stored in localStorage on this device, up to 100). | v2.js |
| R6 | Tab switching | Explore ↔ Hiking switches the hike category automatically; Walks tab shows a notice when the area has no course. | v2.js |
| R7 | Sheet behaviour | 3 heights (peek / half / full). Drag the handle or the content (when scrolled to the top). Fling speed is recognised. Drag all the way down to close. Android **back button closes the sheet**. Close button ✕ at top right. | v2.js |
| R7-1 | Route above the sheet | The route is fitted into the map area **above** the sheet. Your position is included only if it is within 15 km (prevents zooming out to the whole region). | v2.js |
| R8 | Developer card | The API key card is shown only with `?dev=1`. | v2.js, v2.css |
| M1 | Display mode check | Detects the Play app (TWA) / installed app (PWA) / mobile browser / **desktop-site mode** / in-app browser such as KakaoTalk. Desktop-site mode → a "turn off Desktop site" notice; in-app browser → an "open in Chrome" notice (once each). With `?dev=1` the mode, viewport and screen width are shown at the top. | v2.js, v2.css |
| A1 | Description first | "About this place" moves right under the title and address (previously it was the last step, 04). Long text is folded to about 5 lines with a "Read more" button. The repeated "Official description" heading is hidden. | v2.js, v2.css |
| D1 | Cards | Corner radius 16px, soft shadow. | v2.css |
| D2 | Multilingual fonts | `html[lang]` font stacks: ja → Noto Sans JP, zh-Hans → Noto Sans SC, zh-Hant → Noto Sans TC. | v2.css, build |
| D3 | Outdoor readability | `--muted` light #6f6046 → #54472f, dark #b1a58d → #d0c5ae (more contrast). | v2.css |
| D4 | Dancheong stripe | 8px → 3px. | v2.css |

## Checks (headless browser, Pixel 7 emulation, Leaflet map)
- Hiking tab → open a mountain: sheet at half height, map layer shown, markers drawn (4).
- Swipe content up → full (4%); swipe down → peek (74%).
- Browser back → sheet closes, still on the same page.
- Script errors: 0.
- **Not checked:** behaviour with NAVER Map on a real phone (needs a phone test).

## History
- 2026-11-20 v2.0: first sample (single copied file).
- 2026-11-20 v2.1: restructured as separate overlay files. Sheet drag area enlarged (content drag added), back button closes the sheet, route fitted above the sheet, close button moved to the top right (it overlapped the zoom buttons).
- 2026-11-28: snapshot `1128.html` (just before the 11/29 production release). Backup of the app as it was then: branch `backup-pre-release-1128`.
- 2026-11-23 v2.6 (test.html): missing descriptions scanned — 13 areas × 5 languages, nearest 10 places each (~610 places): ko 0, en 1, ja 2, zhs 1, zht 1 had no description (mostly festivals and performances, e.g. "Anthropolis 1", plus STAGE35 Seongsu). Fix (**app itself, index.html dev**): when a foreign-language description is empty, find the same place in Korean KTO (Korean name in the title's brackets → keyword search, else nearest within 40 m) and show the **Korean original + a "Translate" button (Google Translate)**, then the visitor info (dates, times, fees…). Version policy changed to the rolling test.html.
- 2026-11-23 v2.5 (`1123.html`): reported "some places have no description" → KTO check: descriptions exist for nearly all places in each language's list (0 empty in 25 sampled each around Yongin, Suwon and Gyeongbokgung). In the redesign the description was at the very bottom, so it looked missing. → A1 description first. Also added to the **app itself (index.html, dev)**: a **visitor info** box (KTO detailIntro2: hours, closed days, fees, contact, parking, dates, signature dish, check-in, website), also shown when there is no description. Each date page now uses a frozen overlay copy (`redesign/snap/`).
- 2026-11-20 v2.4: display mode check (M1) — reported "text looks small, like a PC" → likely the browser's "Desktop site" setting is on; detect it and show a notice.
- 2026-11-20: test page renamed `next.html` → `1120.html` (date naming rule).
- 2026-11-20 v2.3: stage 2 — mini player + Media Session, sunset gauge + 119, map-app tip (P1, P2, H1, H2, T1). Checked in emulation: gauge, 119 button, player (recording plays, subtitles, back, stop), tip all OK; 0 errors.
- 2026-11-20 v2.2: on a real phone the map did not show with NAVER Map. NAVER writes `position:relative` inline on the map container, so with `height:auto` the height became 0. Fixed with `!important` absolute positioning at 100% width and height, plus one more map resize after it loads.

## 11/30 — v2 adopted into production (index.html)
- index.html now loads the JP/SC/TC fonts, redesign/v2.css and redesign/v2.js directly (no longer test-only). build.py keeps working for test/snapshot pages.
- I1 photo fallback: a place with no KTO photo shows a type icon (food/stay/sight/culture/festival/shop/sport) instead of an empty gradient box; when the card scrolls into view the app asks KTO detailImage2 for an extra photo (cached per session) and swaps it in. The guide page does the same for its hero photo.
- sw cache tc-shell-v31 (v2.css/v2.js added to the offline shell).
- Rollback: branch backup-main-1130b (main before this change).
- 11/30 (dev only) B1: list actions on one line — Guide / Map / Save; Save is now a bookmark icon (filled when saved, label kept in aria-label/title). Then (B1b) the action row moved to its own full-width line under photo + text, so the labels never get cut off with large system fonts.
- 11/30 (dev only) F1: guide opened in "choose a place" mode started from the browse area; now it waits for the GPS fix and moves the start point, the "From" line, the NAVER hand-off link and the walking step to the real position.
- 11/30 (dev only) F2: reopening a guide showed an empty map (initMap drew into the old #map still in the map layer, which was then removed). initMap now uses the newest #map, and closing the guide removes the old one.
- 11/30 (dev only) F1b: the start point waits for the first GPS fix with no time limit (was 8 s), and when location is not yet allowed the "From" line shows a "Use my location" button; the consent box now floats above the guide sheet instead of hiding behind it.
- 11/30 (dev only) D5 density pass: card padding 14px, smaller chips, list thumbs 64px, title max 2 lines, address 1 line, compact action row — each list card is about 1/3 shorter.
- 11/30 (dev only) Audit pass (real KTO/TMAP answers recorded once by .github/workflows/uiaudit.yml → audit-fixtures branch, replayed offline at 315/360/412 px in EN/KO/JA):
  - map buttons (Follow me / Whole route) are round icons on the map, under ✕; the map credit is a small line on the map; Whole route also lowers a full sheet to half
  - KTO text: HTML entities decoded (&rsquo; etc.) in overview, script, visitor info, titles and addresses; " · -" artifacts removed
  - a guide photo that fails to load is dropped (no giant placeholder pin)
  - "Navigate step by step in:" label on its own line, buttons together below
  - segmented "Near me / Choose a place" wraps instead of cutting text
  - walking-course card ring smaller; never covers the title or stats
  - list Save button min 36 px
  - hike page: GPS updates threw "c.stops is not iterable" (checkStops on a hike) — fixed
- 11/30 (dev only) L1: all 38 browse areas now have Japanese, Simplified and Traditional Chinese names (KTO spellings); area menu and 'From: … area' line follow the app language.
- 11/30 (dev only) F1c: 'Use my location' — the consent-box CSS had been dropped by an earlier edit, so the box opened hidden behind the guide; restored. The button now shows 'Finding your location…', and a denied/unavailable/timeout error is shown right under the From line (it used to go to the hidden home page). Tested 4 cases: consent yes/no × permission allowed/denied.
- 11/30 (dev only) S1: the guide sheet can be scrolled to its last line at every height (half/peek used to hide the bottom ~45% below the tab bar). W1: 'Whole route' map button appears only after the map is moved/zoomed by hand or Follow me is on; it hides again after any fit.
- 11/30 production deploy #2 (sw tc-shell-v32): all dev fixes of the day; rollback branch backup-main-1130c.
- 12/01 (dev only) H3: Hiking far from the Seoul subway hikes (nearest > 60 km): shows KTO mountains near the browse area (class NA010100 / A01010400, mountain icon) with a note and a 'Show Seoul hikes' button. Gyeongju Bulguksa: ko 토함산·낭산, en/ja Namsan.
- 12/01 production deploy (sw tc-shell-v33): hiking far from Seoul (H3). Rollback: backup-main-1201.
- 12/02 FB1: "💬 Send feedback" button (5 languages) in the footer and at the end of every guide, walking course and hike; opens a mail to ktrip.help@gmail.com with 3 short questions and the context (language, tab, place, screen width).
- 12/02 E1: error texts no longer say "tell Claude this message" — friendly retry wording in 5 languages (netErr, TMAP route error).
- 12/02 production deploy (sw tc-shell-v34). Rollback: backup-main-1202.
- 12/06 (dev only) O1: Odii stories without a recording (e.g. 동국사, ko) get a 🔊 Listen button that reads the script with the phone's voice (same player/mini player as walking courses), with a note in 5 languages. Not offered when the script is an English fallback for zh.
- 12/06 production deploy (sw tc-shell-v35): Odii phone-voice fallback (O1). Rollback: backup-main-1206.
- 12/06 C1: new shopping walk 'dongmyo_vintage' (preview → dev only): Changsin-dong toy street → Dongmyo Shrine → Dongmyo Flea Market → Seoul Folk Flea Market; hand-written 5-language text with sources.
- 12/09 (dev only) D6: list in 'choose a place' mode labels the distance ('지역 기준 188 m') and adds the distance from you once GPS is known ('내 위치에서 2.1 km'); guide shows the straight-line distance from the start (+ walking minutes when ≤1.5 km), updated when the GPS start arrives.
- 12/09 (dev only) G1: hand-off row gets a Google Maps button (transit; walking mode for ≤1.5 km once GOOGLE_WALK_KR is switched on). Foreign-language screens: Google → Naver → Kakao; Korean: Naver → Kakao → Google. NAVER button no longer dead without the app: Android intent with browser fallback to Google Maps, other phones fall back after 1.5 s. Same row on hike station steps.
- 12/09 production deploy (sw tc-shell-v36): distances (D6), Google Maps hand-off + NAVER fallback (G1); shopping walks released (preview removed): dongmyo_vintage, oldamu_seongsu, oldamu_hongdae, oldamu_myeongdong. Rollback: backup-main-1209.
- 12/10 (dev only) S2: 'Near me / Choose a place' tabs stay on one line: no break inside a word, text shrinks to fit (min 12 px), the icon is dropped before going smaller; tab widths 0.9:1.1; Japanese label shortened to 'エリア・場所選択'.
- 12/11 (dev only) F2: browsing an area with 'All': the chosen place comes first (KTO entry with the same name, else a card for the area point) with a 'Selected place' badge and the distance from you; the other places say 'N m from <place>' (short).
- 12/11 production deploy (sw tc-shell-v37): mode tabs on one line (S2), chosen place first + 'N m from <place>' (F2). Rollback: backup-main-1211.

## 2026-12-11 — Islands (dev)
- A: "Islands / 섬 / 島 / 海岛 / 島嶼" category chip. Lists KTO island-class places (lclsSystm3 NA020500, old cat3 A01011300) within 30 km, nearest first, KTO order untouched.
- B: hand-written island trip guides (pipeline/islands/islands.json → build-islands.mjs → data/islands/index.json via islands.yml): Udo, Oedo Botania, Purple Island.
  Shown as a separate "Island trip guides" block (nationwide, nearest first); KTO rows of the same island also get the guide button.
  Guide: get to the port (transit + Google/Naver/Kakao), crossing (time, frequency, fare, passport/ID, booking, weather), this season's last-boat/closing gauge, island points with stories + Listen, food near the port, sources.
- sw cache tc-shell-v38.

## 2026-12-11 (2) — Islands, after Jay's check
- List is now the nearest 20 of all ~270 KTO islands nationwide (areaBasedList2, class NA020500), in distance order from the chosen place / you. From Gyeongbokgung: Seoraeseom, Wolmido, Yeongjongdo, Muuido, Nami… — no longer Jeolla first.
- Island guides sit inside that list at their own distance (badge "안내", never moved up); guides farther away are a short button line below the list.
- New guides: Nami Island, Muuido (bridge, Silmido tide note).
- Pins fixed: Purple Island points (Bakjido / Banwoldo were on Anjwado — now OSM island positions), Udobong summit, Oedo.
- build-islands.mjs no longer moves pins; it checks every pin against KTO, OpenStreetMap and TMAP and refuses to publish if a named match is >500 m away.
- Island placeholder icon.

## 2026-12-11 (3) — Search radius
- Changing the radius now searches again right away (before: only after pressing Search).
- Islands and Hikes now obey the radius. They get trip-sized choices: 10 / 30 / 50 / 100 km / All Korea (islands default 100 km, hikes 30 km); places keep 1–20 km. Each kind remembers its own choice.
- Nothing inside the radius → "Nothing within 10 km. Nearest: Ueumdo (24.3 km)" + "Widen the radius" button.

## 2026-12-11 (4) — More island guides
- Production deploy of everything above (main@2a82a8f).
- +6 guides: Gapado, Marado, Biyangdo (Hallim), Somaemuldo, Hansando (Jeseungdang), Jebudo (sea road + cable car) → 11 guides.
- Guides can name their own step titles (Muuido "bus stop / Muui Bridge", Jebudo "cable car / sea road").
- KTO rows are matched to a guide by name (Korean or English) within 20 km, else by position (KTO pins Biyangdo at Hallim Port).

## 2026-12-11 (5) — Kakao as 4th pin source
- KAKAO_REST_KEY (GitHub Secret) added; build-islands.mjs checks pins against KTO, OSM, TMAP and Kakao.
- Bakjido lavender garden pinned from Kakao (34.70847,126.13496, east end of Bakjido); text updated (35,000 m², 1.2 km from the bridge).

## 2026-12-12 — Audio guide & place list, reviewed as a tourist
- Audio guide: Odii stories are searched 1 km around and split into "About this place" (Odii spot name matches the place, Odii's order) and "Nearby stories" (≤300 m, nearest first, each with its distance; 3 shown + "show more"). Haenggung no longer opens with Yeomingak (outside the palace).
- No story for the place itself → "No audio guide for this place itself" (nearby ones still listed).
- Official description: "🔊 Listen to the description" (phone voice) on every place that has one in the current language.
- Festivals/events in the list: status badge from detailIntro2 — Ended M.D (row dimmed) / On now ~M.D / Upcoming M.D–M.D.
- Several different spots on one KTO point (e.g. Seojangdae on Haenggung's address): map button searches the name in Kakao Map; the guide shows a note with a name-search link.
- sw cache tc-shell-v39.
- (12/12 after real-data check) KTO's Haenggung point is ~390 m east of the palace (street address by the plaza); Odii has 20 palace stories (tid 352 "수원화성", 2 with recordings in themes 2724/3748).
  "This place" now = stories whose spot name matches the place (anchor) + every story within 165 m of that anchor, in Odii tour order (tid, stid); recordings-first overview stories lead. 6 shown + "show N more".
  Nearby distances are measured from the anchor. Name keys handle "Hwaseong Haenggung Palace (화성행궁)" style titles (generic words dropped).
  Replayed with the real Haenggung data: 20 palace stories in order (신풍교 → 신풍루 → … → 내포사), nearby 제정 173 m, 화령전 188 m, 풍화당 203 m, 여민각 289 m.

## 2026-12-12 (2) — Representative points + Japanese/Chinese audio
- /api/place (Netlify function, needs KAKAO_REST_KEY in Netlify env): palaces → main gate (화성행궁 신풍루, 경복궁 광화문, 창덕궁 돈화문, 창경궁 홍화문, 덕수궁 대한문, 경희궁 흥화문, 종묘 외대문);
  other sights → Kakao's point for a sight of the same name within 3 km when it is >80 m from KTO's. The guide re-opens on the corrected point (routes, map pin, food, audio) with a one-line note.
- Odii in Japanese / Chinese: Odii has no ja/zh stories (jp tried first), so the Korean stories are shown with translations made by
  pipeline/build-odii-tr.mjs (Claude Haiku, 6,665 stories, data branch odii-tr/<lang>/<tid%200>.json) and read by the phone voice in that language.
  English fallback only when no translation exists. Workflow odii-tr.yml (monthly, only changed stories; run on dev by editing pipeline/odii-tr-run.txt).
- 12/12: KAKAO_REST_KEY added to Netlify env (Jay). Dev redeployed to pick it up.
- 12/12: the chosen place is shown first as "selected" inside a category too (관광지 → 화성행궁), not only in All.
- 12/12: Temples — Korean list missed most temples: Korean titles carry the city in brackets ("반야사(수원)") and the name test read "수원". Now KTO's class decides (lclsSystm3 HS0301xx = Buddhist temple); 궐리사 (Confucian shrine, HS010900) no longer counts as a temple. Same 10 temples in ko and en from the same point. Up to 500 rows checked.
- 12/12: "🔊 Listen to the description" moved above the description (it was hidden under "Read more").
- 12/12: Odii duplicates removed (same stid, same recording or same script — e.g. 경복궁의 정문 listed under two tours with one recording); keep the one with a recording. Up to 300 stories fetched (central Seoul hit the 100 cap).
- 12/12: Audio guide — one row per spot: several different Odii recordings about one spot (光化門 / 光化門、朝鮮の歴史 / 光化門、近代の歴史) show as one (recording first, plainest title) + "N more about this spot"; nearby stories about a spot that is already "this place" join it.
- 12/12: Walking courses — Japanese/Chinese stops no longer show the English Odii recording (the stop has its own narration in that language).
- 12/12: Nearby-story distance names the place ("화성행궁에서 173 m") instead of "여기서", which read as "from you".
- 12/14: Searched place ("찾기" → custom area) showed "에서 293 m" with no name: areaName() now uses the searched place's name (falls back to "지역 기준 293 m").
- 12/14: Selected-place card: no stray leading "·" before "내 위치에서 30.1 km".
- 12/15: Closed restaurants. Food near a place: up to 12 KTO restaurants are checked —
  (B) hide list on the data branch (hide/food.json, KTO contentids) and (A) /api/alive (netlify/lib/alive.mjs): Kakao must list a food place with a similar name within 200 m, else "gone" and dropped (errors keep the place). Results cached a day.
  (C) "Closed or wrong? Tell us" mail link under the list (names + KTO ids) → ids go on the hide list (no deploy needed).
- 12/15: open-check tuned on real data (12 areas, 138 KTO restaurants): Kakao hit within 30 m = open; similar name ≤200 m; near-identical name ≤500 m (KTO pin errors). 4 flagged closed (3%): 길복정, 해운대일품대구탕, 윤슬 숯불구이 명동본점, 장수하늘소 인사점.
- 12/15: Foreign-language screens use the Korean restaurant list (KTO: ~14,200 in Korean vs ~400–560 per foreign language) for the Food chip and the food near a place. Names from data branch food-names/<lang>/ (build-food-names.mjs, Claude Haiku) with the Korean name in brackets; romanization until translated. Their guides read the Korean service (KO_IDS) and show the description as Korean-only with Translate. Closed-restaurant check applies.
- 12/15: Browsing around a chosen place (any chip): under the count, "📍 Everland is 23.4 km from you" (when location is on; not when the chosen place's own card is in the list).
- 12/15: 백년가게 (government list of 30+-year shops, data.go.kr 15132695) as a badge on restaurants: monthly job build-baeknyeon.mjs / baeknyeon.yml (11th) downloads the list, checks each shop on Kakao Map (still there; restaurants FD6 and cafés CE7 only), matches it to the KTO Korean restaurant list, names/food type in en/ja/zhs/zht (Haiku) → data branch bn/index.json. App: KTO rows on the list get the red "Heritage shop · 30+ yrs" badge; listed shops KTO lacks join the Food list and the guide's food step as their own rows (Kakao place link, food type, phone). Distance order kept, never ranked higher; the guide explains the designation.
- 12/15: Foreign-language screens use the Korean lodging list too (Stay chip; KTO: 3,166 in Korean vs 426 en / 253 ja / 156 zhs / 152 zht). Names from the same food-names/ files (build-food-names.mjs now also takes contentTypeId 32; 3,179 names, ~$0.12). Korean-quality (KQ) lodging badge not built: no public data file/API for the certified list.
- 12/15: 👍/👎 from visitors for restaurants and stays. Guide: when the visitor is within 200 m of the place, "You are here — how was it? 👍 👎" (👎 asks why: not good / closed / wrong info). Server /api/vote and /api/votes (netlify/lib/votes.mjs, Netlify Blobs store "votes", package.json adds @netlify/blobs): ≤ 250 m from the place, one vote per device per place (can be changed; random device id, only its hash kept), ≤ 30 votes per device per day, no free text. Lists show "👍 8 · 👎 1" only from 5 votes; places with ≥ 3 "closed" votes (more than 👍) are left out of the lists. Order stays by distance.
- 12/15: Vote thank-you effect (Jay chose option A): 👍 → a big solid heart pops and 9 small 3D-look hearts float up and fade (~1 s, short vibration), "Thank you! This helps other travelers."; 👎 → the button bounces, "Thanks for letting us know." No effect with "reduce motion". Vote API checked on dev (near ok / far 403 / bad 400; counts hidden under 5 votes).
- 12/16: "All" on foreign screens now merges the Korean restaurant (39) and lodging (32) lists with the foreign list (foreign 82/80 rows dropped), nearest 30 by distance — the same search in English and Korean no longer shows different places (Jay's screenshots: Korean "All" started with restaurants at 373/387 m, English with a shop at 512 m). Korean "All" now also drops restaurants Kakao says are gone, like the Food list, so both languages leave out the same ones. Service worker tc-shell-v42.
- 12/17: Choose a place: National Museum of Korea (Yongsan) added to the Seoul list. Service worker tc-shell-v43.
- 12/17: "Popular with foreign visitors" group in Choose a place: build-popular.mjs / popular.yml (12th monthly) takes the government visitor statistics (한국문화관광연구원 관광자원통계서비스_GW, data.go.kr 15158788; ~1,640 spots that count admissions, about a year behind), sums foreign visitors over the 3 latest months with data, drops spots within 2 km of the app's own list and casinos/golf/ski, places each on Kakao Map, names in 4 languages (Haiku) → data branch popular/index.json (25 places). App: kept on the phone (localStorage) so a saved choice works at start-up, refreshed in the background; shown as the first group. Free spots (e.g. National Museum of Korea) are not in these statistics, so they stay in the hand-made list.
- 12/17: Card buttons (guide / map / save) always on one line. With large phone text (Android Chrome follows the system font size) the save button dropped to a line of its own (Jay's screenshot). Now the row never wraps; when the text would be cut, "Map" becomes a 📍 button (same link, name kept as aria-label) — fitActs(), run when a list changes or the screen resizes. Checked at 270 px wide (≈ 145 % text on a 390 px phone) in en/ja/ko. Service worker tc-shell-v44.
- 12/17: "Chosen place" card fixed and checked on live data. Jay: choosing 국립중앙박물관 showed "국립중앙박물관 어린이박물관". A checker (pipeline/check-areas.mjs, check-areas.yml, runs the app's own featureMatch on live KTO data for all 39 places + 25 popular, ko and en, like the app's search) found more: a hanok stay for 불국사, a restaurant for Haeinsa (en), shops for 대구 동성로 / 제주시 / 서귀포, a convenience store for Hwaseong Haenggung (en), "창덕궁 향나무", "전주한옥마을역사관". New rules (featureMatch): neighbourhood/city areas (15, ZONE_AREAS) show the place pin; never a restaurant/stay/shop; titles compared without their (…)/[…] notes and as each note; exact name within 1.5 km, otherwise at most 2 more letters within 300 m; else the place pin. Result: 0 wrong picks out of 128; the rest show the place pin with the chosen name.
- 12/17: Arrival line: "비피터에 도착했습니다. 아래 \"장소 소개\"를 보세요." pointed down while the description is above it, and took two lines (Jay). Now one line "📍 도착 · 이름" (en "Arrived ·", ja "到着 ·", zh "已到达 / 已抵達 ·"); a long name ends in "…", the word "arrived" always shows.
- 12/17: Closed restaurants on the Korean screen. Jay: 신가객잔 (closed) still listed under 음식점. Kakao and /api/alive were right ("gone", 0 Kakao results within 500 m), but the Korean food list never asked: the open-check ran only for foreign food lists, both "All" lists and the guide's food step. Now every food list is checked (index.html search()). Kakao link review: (1) the app sent up to 30 places in one request while the server checks 15 — rows 16–30 came back "unknown" and stayed; now asked in groups of 15; (2) "unknown" (Kakao not reached) is no longer kept in the app's cache, and the server keeps such answers 5 minutes instead of a day (api.mjs); (3) one retry when Kakao isn't reached (alive.mjs). The 30 m rule stays: Kakao's keyword search already matched the name. Checked: /tmp/audit_alive.py (ko/en, two places marked gone → both hidden; before the fix the Korean list still showed them). Service worker unchanged.
- 12/18: Footer readability (Jay: "가독성이 미흡"). The tab rule forced the footer to display:block, so the feedback button, links and data credit ran together and links broke mid-phrase ("이용 / 약관"). Now: feedback button on its own row, links on the next row(s) never broken inside, 18 px apart with taller tap areas, a divider line above, data source and contact on two lines of their own (5 languages). Checked ko/en/ja at 270 / 390 / 743 px; the footer stays above the tab bar at the end of the page.
- 12/18: Museum audio stories show where they are (Jay: "박물관은 위치를 찾기 쉽게 코드를 같이"). Odii's "title" field names the gallery and object ("선사고대관1실 - 화살촉", "Prehistoric and Ancient History Gallery 1: Arrowheads"); the app showed only audioTitle ("사냥"). Now each story has a line "📍 선사고대관 1실 · 화살촉" (also palace stories: "📍 경복궁 근정전"). Gallery stories are grouped per gallery in the museum's own order (room intro first, not the shortest title), with "선사고대관 1실 해설 28개 더" / "28 more in … Gallery 1"; the useless "0 m from 국립중앙박물관" is left out for them. Odii has no museum audio-guide numbers. Checked with real 국립중앙박물관 titles (ko 42, en 41) at 390 / 270 px; one-off diag removed.
- 12/18: "찾기" (Choose a place → search). Jay: "박물관" showed only small local museums (감귤박물관 …), not 국립경주박물관. Cause: KTO keyword search was asked for the first 15 results in 가나다 order (arrange O); "박물관" has 583 matches and 국립경주박물관 was #59 (en "museum": 951, 국립중앙박물관 ~#110). Now all matches in one request (up to 1,000; about 0.3–0.6 MB, 1 s) and the 20 best shown, ranked by: same name as typed; national (국립 / National as a word / 国立); the KTO "[유네스코 세계유산]" tag; well known = other entries close by carrying its name (or, for a specific name, any match close by); sights before food, stays, events and courses; photo; shorter name. Broad words (> 60 matches) get no bonus for names merely starting with them (박물관 수, 시장스시). Several words narrow it ("경주 박물관" = 박물관 with 경주 in name or address). Checked on live KTO data (app's own function): 박물관 → 국립경주·국립중앙·국립광주…; 미술관 → 국립현대미술관 4곳; 시장 → 광장·국제·경동; 불국사 → 경주 불국사 first (was 불국사(서울)); museum / 博物館 / 博物馆 → national museums; Gyeongbokgung / 경복궁 → the palace first. One-off diag removed.
- 12/18: Production release (Jay "정식반영"): main@12e6914 = 12/17–12/18 dev items (card buttons one line, chosen-place fix, arrival one line, closed-restaurant check on the Korean food list + Kakao review, footer, museum gallery line, place search ranking). Service worker tc-shell-v44. Backup branch backup-main-1218 (=3ad45d0). Checked live: sw v44, search/museum/footer code served, /api/config kakao true.
- 12/18: 13 new walking courses, dev only for now ("preview": shown on the dev site; release = set preview false in pipeline/stories/*.json, no app deploy for the courses themselves). Jay: 왕의 골목여행 is a walking programme, not a place — make it a course, and find others like it.
  · Suwon (pipeline/stories/_mk_suwon.py): 왕의 골목여행 1코스 행궁동 사람길, 3코스 사통팔달의 길, 행궁동 K-드라마 길 (theme "drama"), 수원화성 성곽길 한 바퀴 (KTO 4067984). Route stops from KTO (3489886) and a published course listing; drama spots from 수원일보, 경기도뉴스포털, 삼성디지털시티, traveltodrama, with a residents' courtesy note. Free guided tours (book 7 days ahead) noted in each intro.
  · KTO walking courses (KTO 여행코스, new class C0115: 126 entries, most are day trips by car with lunch stops; these 9 are urban and ≤ ~3.7 km routed) (pipeline/stories/_mk_kto.py): 부산 이바구길, 영도다리를 건너다, 3·1운동의 길, 사라진 성곽길(돈의문), 부암동, 성북동, 광주 양림동, 김해 가야, 제주 김만덕. Lunch stops removed, duplicate stops merged, a few theme stops added (태화관 터, 돈의문박물관마을, 세검정, 최순우 옛집, 북정마을, 펭귄마을, 구지봉, 김만덕 객주) — noted in each intro. Stop texts written by hand in 5 languages from KTO's own descriptions; sources on every stop.
  · build-stories.mjs carries "theme" and "places" (KTO contentids) into the course and index. App: place pages whose KTO id a course lists show "🚶 도보코스로 걷기" with the walk(s) (왕의 골목여행 → 3 walks, 수원화성 성곽길 → wall loop, KTO course entries → their walk); drama courses are labelled "드라마 촬영지 코스" with their own note. Service worker tc-shell-v45.
  · Routed on publish (TMAP): 1.2–3.7 km, Suwon wall 5.6 km; Hwahongmun kept on its own point (snapM 60; it had snapped to a car park 292 m away). Checked: ko/en/zhs 390 px, ja 270 px — link box, course pages, no overflow, no script errors.
- 12/18: Category chips (Jay: "섬을 밑으로 내리면 칸이 딱 맞지 않을까?"). With large text three chips fit per row, and ten chips always end 3/3/3/1 whatever the order. Now "All" has its own full-width row and the nine categories form a 3×3 grid of equal cells; when a label does not fit three across (e.g. ja 「ショッピング」 at 360 px, any language at 270 px) it switches to two across with "All" as one of ten (2×5). Checked ko 411 (normal and 1.3× text), en 390, zht 390 1.3×, ja 360, ko/en 270: rows always full, nothing cut.
- 12/18: "All" chip with Jay's guide avatar (Jay: his picture on the left, the Korean flag on the right, "전체" in the middle, no caption). icons/guide-jay.webp (112 px, 1.8 KB, precached), flag as the 🇰🇷 emoji (text, not an image or emblem). Same in all 5 languages; in the two-across layout the avatar and flag shrink. Checked ko 411 (1.3× text, selected and not), en 390, ja 360, zhs 270: image loads, nothing cut. Service worker tc-shell-v46.
- 12/18: "All" chip, second version (Jay's frame: avatar with thumbs-up on the left, two lines in the middle, round Korean flag on the right). Middle: "전체 보기 / 한국관광공사 관광정보" (5 languages). Jay asked for "한국관광공사 추천"; the app shows KTO tourism data, KTO does not recommend these places, and an endorsement next to a national flag could read as an official government app (Play deceptive-behaviour / government-affiliation rules), so the line names the data source instead. Flag: icons/kr-round.svg, drawn to the official Taegukgi proportions (3:2, taeguk ½ height, trigrams ☰☵☲☷ at the corners) and cropped to a circle. Avatar: wider crop with the thumbs-up (icons/guide-jay.webp, 2.9 KB). Two-across layout keeps the All chip full width and lets the last chip span the row. Checked ko 411 1.3× (selected / not), en 390, ja 360, zhs 270. Service worker tc-shell-v47.
- 12/18: "All" chip — middle text centred (Jay).
- 12/18: "All" chip — avatar and flag circles both 46 px, equal 5 px edge on both sides (Jay).

## 2026-12-19 — All chip: avatar retoned to guide palette (dev)
- icons/guide-jay.webp: background removed (rainbow/white) and replaced with a soft beige disc (app bg tone); purple shirt recoloured to guide green (#1f5f54, app accent family). Thumbs-up and sparkles kept; stray rainbow patch near the thumb removed. 128 px, ~2.9 KB.
- sw.js: tc-shell-v48 so installed apps pick up the new icon.
- Checked: chips3 (ko 411 1.3×, en 390, ja 360, zhs 270) cut 0.

## 2026-12-19 — Production release (main) + 13 walking courses made public
- Removed `"preview": true` from the 13 new courses (pipeline/stories/*.json and _mk_suwon.py/_mk_kto.py) → stories workflow republishes data `courses/` for production.
- main ← dev: course links + drama label, chips 3×3, All chip (guide-tone avatar | 전체 보기 / 한국관광공사 관광정보 | round flag), sw tc-shell-v48. Backup branch backup-main-1219 = 12e6914.

## 2026-12-19 — List cards: fit for large text / Chrome zoom (dev)
- Jay's phone (Chrome zoom ≈ 140% → about 293 px wide): distance line used the mono font, which spread Korean words apart and left "m" alone on a line. Now body font, and fmtD joins number and unit with a no-break space.
- Festival status badge ("종료 10.11") sits on its own line above the name instead of splitting the name.
- v2.js: a list drawn before v2.js finished loading (slow network right after an update) now still gets its full-width button row and Save button; Save is never added twice.
- sw.js: tc-shell-v49. Checked at 270 / 293 / 411 px: every card has guide · map · save on one row, no script errors.

## 2026-12-19 — Category chips: short Korean names, icons and text on one start line (dev)
- Korean chip names: 관광지→관광, 문화시설→문화, 음식점→음식 (others already 2 characters; 섬 stays).
- v2.js wraps fitChips: after 3- or 2-column choice, every chip gets the same left padding so icons start at one x and text at one x (the widest chip's icon+text block is centred; a chip spanning the last row keeps the column edge). All languages.
- sw.js tc-shell-v50. Checked ko 293/411, en 293/390, ja 360, zhs 270: one icon x and one text x per screen, nothing cut, no errors.

## 2026-12-19 — Layout principles, checklist and automatic check
- redesign/LAYOUT.md: base widths (270/293/360/390/411 px, 5 languages), rules R1–R10 with the case that broke each, per-change checklist.
- tests/layout_check.py: Chromium check of 14 screens (home, list, festival, food, guide, course, hiking, saved…) per language × width; exit 1 on any rule failure; screenshots for review.
- .github/workflows/layout.yml: runs on every dev push touching the screen, against the live dev site once this commit is deployed.
- Fixes found by the first run: language and card buttons now ≥34–36 px tall (were 29); numbers and units joined everywhere incl. course/guide data text ("6 km" split); chips fall back to two columns when the aligned layout would cut a name (en 360 "Attractions"); Japanese 買い物 instead of ショッピング (did not fit at 270 px).
- sw.js tc-shell-v51. Local run ko/en/ja (recorded data) and zhs/zht (no data): PASS.
- Follow-up 303bca6: CI on live data found the Korean food list 378 px wide at 293 px (a long unbroken name); names/address/distance now wrap inside the card. R1 report names the widest element. sw v52. CI Layout check on dev: PASS (25 screens × 14 steps).

## 2026-12-21 — "Local neighbours walk" theme, 2 sample courses (dev preview)
- New course theme `local` (label 동네 이웃 산책 / Local neighbours walk, 5 languages; note: public places only, checked against city/tourism sources).
- pipeline/stories/_mk_local.py → hwaseong_gungpyeong_sunset (황금해안길 3구간 백미항→궁평항, 7.5 km) and hwaseong_jeongok_bridge (전곡항·층상응회암 해상관찰로·고렴산 전망대·출렁다리·케이블카). preview: true.
- Source: places featured in KBS1 〈동네 한 바퀴〉 399회 (2026-12-19), credited as text only; facts from 화성시·KTO·경기관광공사·news. Village restaurant / private workshop not used as stops.
- sw.js tc-shell-v53.
- 12/21 follow-up: Kakao Map coordinates for every stop (placeholders were up to ~1 km off); facts aligned with KTO overviews (beach: 2+ h swimming at high tide; Jeongok: first leisure fishing port, 3 m+ depth, festival late May–early June); tuff sea deck merged into the Gorryeomsan stop (no reliable point of its own); cable car moved to stop 2 (it sits at the harbour's south end). KTO ids added to `places` so those place pages link to the walks.
- 12/21: CI layout check (live dev) caught ja/zhs/zht at 270–293 px dropping to 2 chip columns with a lone chip after the icon alignment (4-character 文化施設/文化设施). Chip names now 2 characters in ja (観光·登山·文化·食事·買物) and zh (文化), as in Korean. LAYOUT.md R7 updated. sw v54. Local check 5 languages × 5 widths: PASS.
- 12/21: 2-column fallback now only when the aligned chip really cannot fit (margin 14 px, was 20) — ko/ja/zh stay 3 columns down to 270 px with nothing cut; R7 row grouping tolerates 3 px. sw v55.

## 2026-12-21 — Course screen: getting to the start, next stop while walking (dev)
- Jay: "I must be able to find my way to the walk." Course screens already showed my live dot, follow-me, numbered stops and per-stop arrival (40 m). Missing: how to reach the start, and how far the next stop is.
- New "to the start" box (shown when I am >300 m from the start and no stop visited yet): "📍 내 위치에서 출발지(백미항)까지 33.4 km" + Naver / Kakao / Google hand-off to the start point (same buttons as place screens; foreign languages put Google first).
- New "next stop" line under the map tools while walking: "다음 지점: 2 갯벌 위 해안 데크 · 1.2 km", updated on every GPS fix.
- Strings in 5 languages; tests/layout_check.py gets a "coursefar" step (course whose start is far away). sw v56.

## 2026-12-22 — All chip: photo and flag the same distance from the edges (dev)
- Cause: the 12/19 chip-alignment code ran before the first chip got its .allchip class, so the All chip also got 28–33 px left padding (photo pushed inward, flag 5 px from the edge). Now skipped by position; both circles 6 px from their edges at 270–411 px.
- LAYOUT.md R7 + tests/layout_check.py: photo/flag edge gap and height must match (±2 px). sw v57.

## 2026-12-22 — "Local neighbours" batch: episode neighbours, 3 more episode walks, walks in other areas (dev)
- Course screen: new "방송에 나온 이웃 / Neighbours from the episode" section (shops and people, not routed stops): kind, story, distance from me, Kakao Map link, sources. build-stories passes `neighbours` through.
- Hwaseong (399회) neighbours: 백미리 어촌계 식당(사계절), 한옥 카페 감뜰, 엘리스의정원(앤티크 경양식), 임성애 명인(개인 작업장 — 위치 없음), 한국전통마상무예단(→ 수원 화성행궁 무예24기 공연 안내). Shop names come from blogs, labelled as such in sources; positions from Kakao Map.
- New preview walks (KTO/city facts, Kakao points): seoul_hoehyeon_jungnim (363회: 남대문시장·숭례문 파수의식·서울로7017·약현성당·서소문성지역사박물관), seoul_songpa_baekje (371회: 석촌동 고분군·송리단길·석촌호수), busan_nampo_spring (364회: 영주동 산복도로·용두산공원·고갈비골목·자갈치·공동어시장).
- Walks tab: folded "다른 지역 도보코스 N개 (가까운 순)" list under the area's walks (open by default when the area has none), so walks outside the 2 km / area rule can be found.
- layout_check: steps for the folded list and the neighbours section. sw v58.

## 2026-12-22 — Year badges say what the year means (dev)
- Jay: "what does the red 2008 mean?" Story stops showed a bare year on red (read like a warning, meaning unclear).
- pipeline/stories/_year_of.json: meaning for all 64 year badges (built / opened / opening / roadopen / designated / aired / planted / born / founded / event / throne / stay / excavated / first lit / lived / demolished / March 1st Movement), keyed by course id + stop name; build-stories adds `yearOf`; files starting with "_" are skipped as courses.
- App: badge shows "2008 · 지정", "1396 · 건립", "2022 · 방송" (5 languages); calm sand/green colour instead of red. sw v59.
- Stops without a year no longer show an empty badge box.

## 2026-12-23 — Local walks label shows the broadcast as a fact (dev)
- Jay wanted "KBS 동네한바퀴 코스" as a hook. Kept our own theme name and added the broadcast as a factual tag, not a KBS-owned course name: "동네 이웃 산책 · KBS1 〈동네 한 바퀴〉 방영지" / "Local neighbours walk · As seen on KBS1" / ja "KBS1で放送" / zh "KBS1播出地". No KBS logo, screens or programme artwork; not in store listing text. sw v60.
- Walks-in-other-areas rows inside the dark course card: quiet translucent rows (were solid red buttons with amber text, hard to read). sw v61.
- 12/23 (Jay: two lines look long): label is now only the broadcast fact — 'KBS1 〈동네 한 바퀴〉 방영지' / 'As seen on KBS1' / 'KBS1で放送された町' / 'KBS1播出地'; one line at 270–390 px in every language. sw v62.

## 2026-12-23 — Automatic content upkeep, stages 1–3, with Telegram notices (dev; schedules start once on main)
- Jay: "1단계부터 3단계까지 … 메일로 안내하지 말고 텔레그람으로 알려줘 전체 진행해 주고".
- **Stage 1 + 3, weekly** (`.github/workflows/monitor.yml`, Monday 09:13 KST → `pipeline/monitor.mjs`):
  - every source link (259) — broken only after 2 failed weeks in a row; 401/403/429 (robot blocks) not counted;
  - the KTO contentids the walks point at (32): gone from KTO, name changed, or description changed (hash);
  - "neighbours from the episode" on Kakao Map near their point: 2 weeks missing → `monitor/closed.json` → the next walk build sets `closed:true` and the app shows a "may have closed" line (5 languages, `nbClosed`);
  - `recheck` dates in course JSON (first: Jeongok bridge / sea park 2027-01-20 and 2027-04-20);
  - candidates: new episodes of the local TV show (Naver news search; `pipeline/monitor-config.json` lists the episodes already done/skipped) and new KTO travel courses (contentTypeId 25; the first run only stores a baseline).
  - Report on the data branch `monitor/report.md` (+ json, state) and a Telegram summary.
- **Stage 2, monthly** (`.github/workflows/regen.yml`, 2nd 04:07 KST): rebuilds walks, hikes and islands; `pipeline/guard.mjs` puts back any file whose distance changed > 10 %, lost a stop or point, or moved a point (> 150 m walk / > 300 m hike, island), and reports it. Translations stay cached by text hash, so no AI cost when the text is unchanged.
- `pipeline/notify.mjs`: Telegram sender (secrets `TELEGRAM_BOT_TOKEN`, optional `TELEGRAM_CHAT_ID` — else the chat that sent /start). Never fails the job.
- GitHub only runs `schedule` from the default branch (main), so the weekly/monthly timers start with the next production release; until then they run on dev when their files change, or by hand.
- sw v63.

## 2026-12-23 — New-episode search uses NAVER API HUB keys (dev)
- Telegram token is the secret `KTRIP_BOT` (Jay, 12/23; `TELEGRAM_BOT_TOKEN` still read as a fallback).
- Jay: Naver Developers showed an end-of-service notice. New search API keys are now issued by NAVER API HUB (Naver Cloud; header `X-NCP-APIGW-API-KEY-ID` / `X-NCP-APIGW-API-KEY`, `GET https://naverapihub.apigw.ntruss.com/search/v1/news`). `monitor.mjs` tries API HUB first, then the old endpoint (old keys work until 2027-06-30). Same secrets `NAVER_CLIENT_ID` / `NAVER_CLIENT_SECRET`.
- Weekly check fixes after the first real run: broken links are counted by failing **days**, not runs (4 test runs today showed as "4 weeks"); "no answer at all" (status 0 — often a Korean public site refusing overseas servers) is listed under reference, not "to check"; island source labels printed as [object Object] fixed; Naver result counts logged.

## 2026-12-23 — Restaurant rows say more; famous places get their KTO page; nearby walks on place pages (dev, sw v64)
- Jay: "백년가게 삼우정 / 한식 — 두 줄은 디테일이 부족 … 레이아웃 가이드 포함". Food near the destination: every row = name line (badge · name) + info line (kind · what the badge means · votes), distance and walking time stacked on the right. Kind comes from KTO's new classes (lclsSystm3/2, names checked with lclsSystmCode2: 한식·중식·일식·양식·카페·제과·치킨·김밥·분식·술집…). 백년가게 rows add "30년 넘게 이어 온 가게"; the list card too. New layout rule **R11** in LAYOUT.md + tests/layout_check.py.
- Jay: "잠실 롯데월드 … 사진도 없고 … 다른 유명한 곳도 정보가 충분한지 재검토". Audit (check-areas, now also photo/intro): 13 famous places had no KTO match → a bare pin with no photo or intro: 창덕궁, 북촌한옥마을, 덕수궁, 잠실 롯데월드, 인천공항, 전주 한옥마을, 안동 하회마을, KINTEX, 중문 주상절리, 아침고요수목원, 아쿠아플라넷 제주, 순천만국가정원, 가평 레일파크. `KTO_PIN` now names their KTO entry per language (looked up 12/23 in all five services; a few languages have none → pin as before); `withAreaPin` fetches it when the nearby search misses it. check-areas counts pinned places as matched.
- Place pages: "🚶 Walk it as a course" now also lists walks that **start within 1.5 km** (nearest first, max 3, with the distance to the start), so 잠실 롯데월드 offers the Songpa local walk.

## 2026-12-23 — Places without a photo borrow the Korean KTO photo of the same place (dev, sw v65)
- Jay: "사진을 빌려쓰던지 해서 보일 수 있도록 해줘". When a sight's KTO entry has no photo in the screen language (and detailImage2 has none either), `borrowImage` looks in KTO's Korean list within 250 m for an entry with a photo whose title carries the same Korean name (whole, or word by word without the leading place name; generic words like 마을·공원 alone never match). No name match → no photo: a neighbour's picture (a museum beside Chinatown) would mislead. Sights, culture, festivals and leisure only — never restaurants, stays or shops. Bare place pins borrow by their Korean name too. Cached per session.
- Tested 12/23 through the dev site's API proxy on 13 places without a photo: 8 now show the right one (N Seoul Tower EN, 임진각, KINTEX EN, Garden of Morning Calm EN, E-World EN, 천제연폭포 EN, 김해가야테마파크 EN …); 인천 차이나타운, 알파카월드, 용인 대장금파크, 북촌 (JA pin), 가평 레일파크 have no KTO photo of the same place nearby → icon as before.
- Note: data.go.kr refused GitHub's servers today ("fetch failed"); the dev site's own `/api/tour/` proxy worked — use it for one-off checks when that happens.

## 2026-12-24 — Production release (sw v66)
- Jay: "정식반영 해줘". Everything on dev since 12/19 goes to main; the five local-show walks are public (`preview` removed); weekly check and monthly rebuild schedules start (they only run from main).
- Fixed just before release: foreign-language Incheon Airport was pinned to Terminal 2 (4 km away) → airport pin again; simplified-Chinese Hahoe entry has a position 1.6 km off → area position. New `tests/smoke_places.py` opens 16 famous places on the live dev site (all passed).
- Backup of the previous main: `backup-main-1224` (975e14e).

## 2026-12-24 — Text sized to its box; layout rule R12 (dev, sw v67)
- Jay: "글씨가 칸에 비해 살짝 작은 것 같은데" → "제안대로 해줘", "디자인 가이드 반영". From 360 px up: chips 13→15 px (icon 18), See all 13→16, tab bar 11.5→13, card buttons 13→14. Below 360 px (zoomed / large text) unchanged.
- English chips at 411 px now use 2 columns instead of 3 (already 2 at 360–390).
- LAYOUT.md + tests/layout_check.py: **R12**.

## 2026-12-29 — Production release (sw v67)
- Jay: "정식반영 가능하면 해줘". Text sized to its box (R12) and the Joeun Susan pick go to main (the monthly picks run reads main). Backup of the previous main: `backup-main-1229` (7ee59ff).

## 2026-12-29 — Update notice, weekly check repair, Bugaksan source (dev, sw v68; not released)
- Jay: "수정해줘 반영은 대기하고"; "글씨가 커진 거 같지 않은데" (his screenshot was the old version kept in memory: chip row pitch 40 px, new one 44).
- App: looks for a new version when it comes back to the front (every 10 min at most); reloads by itself on the idle home screen, else shows a "new version" bar (5 languages).
- Weekly check: KTO through the app's own `/api/tour/` first (data.go.kr refused GitHub: 0 of 32 on 12/28); Kakao falls back to `/api/alive`; anything not checked is reported as "점검 못 함" instead of looking fine.
- Telegram: /start is forgotten after 24 h, so the 12/28 notice was not sent. The notice now tells its owner the chat number to save as secret `TELEGRAM_CHAT_ID`; the run shows a warning when a notice is not sent.
- Bugaksan: deleted JoongAng article (410) replaced by Herald Business 10903508 (same facts: 1.32 km, open since 10/17, 24 h, free).

## 2026-12-29 — Largest safe text (dev, sw v69)
- Jay: "입력되는 글씨도 좀 더 키우고 안전한 범위 내 최대한" → preview → "최대로 키워줘 더 키울수있으면 더 좋고".
- v2.css: from 360 px up every text group grows to the largest size that fits in 5 languages (about 8% margin); above the previewed sizes. Guide, walks and hiking text grows with it. Below 360 px unchanged.
- index.html: search box example shortened to one place in 5 languages. LAYOUT.md and tests/layout_check.py: R12 minimums raised.
- Layout check found "138 分钟" splitting at 360 px (Simplified Chinese walks): numbers and units in info lines are now joined by a no-break space (sw v70). The check also reads Traditional Chinese 分鐘.

## 2026-12-29 — Production release 2 (sw v70)
- Jay: "반영해줘". Largest safe text (R12), new-version notice, weekly check repair, Bugaksan source. Backup of the previous main: `backup-main-1229b`.
