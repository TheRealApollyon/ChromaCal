# ChromaCal

**Automatic holiday lighting for Home Assistant.** ChromaCal knows 130+ holidays, heritage and awareness months, and cultural observances, and lights your color bulbs in the right colors every night, year after year, with nothing to maintain.

It runs entirely inside Home Assistant as a native integration. No cloud, no access tokens, no browser tab that has to stay open.

> *"The whole world celebrates with light. Now you can too."*

---

<!-- ha-marketplace:exclude-start -->
## Install

**[➕ Add ChromaCal to your Home Assistant Marketplace](https://my.home-assistant.io/redirect/marketplace_repository/?owner=TheRealApollyon&repository=ChromaCal&category=integration)**

1. Click the link above, or in Home Assistant open **Marketplace** and search for **ChromaCal**.
2. Install **ChromaCal** and restart Home Assistant.
3. Go to **Settings → Devices & services → Add integration → ChromaCal**.

**Manual install:** copy `custom_components/chromacal/` from the [latest release](https://github.com/TheRealApollyon/ChromaCal/releases/latest) into your HA `config/custom_components/` folder, then restart.

Requires **Home Assistant 2026.10 or newer**.
<!-- ha-marketplace:exclude-end -->

## First setup

The setup wizard asks three things:

1. **Your region** — your primary holiday calendar (US, Canada, UK, Australia/NZ, Europe, Asia-Pacific, Latin America, Global).
2. **Categories** — which kinds of events you want: Federal & National, Cultural, Military & Veterans, Heritage Months, Pride, Health & Awareness, Religious, Pagan & Wiccan (Beta), and your own Custom Events.
3. **Your first light** — the light entity, when it turns on (at sunset or a set time), when it turns off (before midnight), and optional warm-white cutoff, fade times and verification.

Add more lights any time from the ChromaCal integration page (**Add light**). Then open **ChromaCal** in the sidebar.

---

## ✨ What it does

- **Zero maintenance** — Easter, Thanksgiving and Mardi Gras are calculated, and Islamic, Jewish, Hindu and Lunar New Year dates are built in through 2035, so there are no dates to update each year.
- **130+ events** across Federal, Military, Cultural, Heritage, Pride, Awareness, Religious and Pagan categories, plus your own.
- **Split nights** — when several events share a date (June has a lot of them), the color window is split between them automatically.
- **Tonight's Pick** (⭐) — let one event own the whole evening. It can also show a season, like Advent, on a night when a holiday would normally take over.
- **Skip** — skip an event permanently (⊘) or just tonight (🌙, resets at midnight). Both are always reversible. Permanent skips need an administrator account.
- **Color sets** — split a light group so its bulbs show different colors at the same time and trade places every minute, like red on the left and green on the right. ChromaCal asks when you add or edit a group.
- **Light effects** (✨) — on any event, run one of the light's own effects instead of colors, such as a WLED effect or a Govee DIY scene. The ✨ button shows up when a light lists effects in Home Assistant, with search, favorites and a one-minute try-out. If the effect is ever renamed or removed, the event's colors show instead. (WLED presets aren't listed; they're a separate setting in Home Assistant.)
- **Custom colors** (🎨) — change any event's colors and they stick.
- **Custom Events** — birthdays, anniversaries, game nights, a team's big game. One-off or yearly, all lights or just some, with an optional time window. Military Tribute and Memorial types load fitting colors automatically.
- **Warm white cutoff** — switch to plain warm white at a set time before lights-off. Pick its color (2200K amber, which draws the fewest bugs, up to 4000K) and how bright it is, per light, so it can stay on as a dim safety light.
- **Sunset fade-in** — an optional warm-white ramp that starts before sunset, replacing a separate automation.
- **Verify and retry** — after turning a light on or off, ChromaCal checks it actually happened and retries if not. **Verify Off** can also check 30 minutes after off-time and send you a notification.
- **Multiple lights** — each light keeps its own schedule. Light groups and single lights get their own sections, each light is one short row with Force White, and tapping a row opens its timeline and controls. Admins can use Move up/Move down there to set the order.
- **Needs attention** — a short list at the top of the page that only appears when something is wrong: a light or bulb that isn't answering, a command that didn't work, or Force White still on during the day. Hide a line until tomorrow with ✕.
- **Customize Layout** — start from a ready-made layout (Everything, House first, Planner or Simple), pick a color theme and an accent color, then move sections up or down and hide the ones you don't use. It's saved per person, so it follows you to every device and doesn't change anyone else's view. The lights can move but never hide, so Force White is always on the page.
- **On This Day** (optional, off until you turn it on) — a short note about today's holiday on the panel, like why we celebrate it or how it started. Written for ChromaCal and checked against solid sources. Turn it on with the "Show a short note about each holiday" link under Upcoming Events.

### Quick Controls

Every light has one-tap controls in the panel:

- **Force White** — plain white at a Kelvin you choose (1800K candle to 6500K), held for a set time or **until you turn it off**. Anyone in the house can use it, so getting normal light back is always one tap away.
- **Test Tonight's Color** and **Color Override** — try or force a color for a while.
- **Catch Up / Sync** — re-send whatever should be showing right now.
- **Stop** and **Turn Off Now**.
- **Emergency Mode** — an alternating alert pattern across all participating lights until you turn it off. Force White beats it: a light you turn white stays white, and Emergency Mode ends once every light has been taken over.
- **21 Gun Salute** — three white volleys with a red afterglow and a slow Taps fade, for military honors. Fires automatically on Memorial Day, POW/MIA Recognition Day and your Memorial-type custom events.

### House View

Optionally add a photo or floor plan (2D) or a 3D model of your house, then choose a light and click every spot where it shines. The markers glow in that light's live color. On a picture, you can also draw a line along a roof. In 3D, a marker placed on a lantern or lamp shade makes the fixture itself glow. If the model has more parts just like it, such as the rest of a roofline, ChromaCal offers to add them all in one click. Drag markers to move them, size them, duplicate them, and point at a row to find its markers. Markers for the same light share one row, so you can give them all another light or remove them together. You can upload several pictures and models, like one for outside and one for inside, and each keeps its own markers. Show a 2D picture or a 3D model; the 2D/3D buttons only switch the screen you're on, so a wall tablet can stay on 3D while your phone shows 2D. The **Help** button in House View walks through all of this.

#### Getting your house into ChromaCal

1. **Pick 2D or 3D.**
   - **2D Picture** is the quick way: a straight-on photo of the front of your house, a screenshot from a floor plan app, or a drawing. Any `.png`, `.jpg`, `.webp` or `.gif`.
   - **3D Model** lets you spin the house around. You need a `.glb` file:
     - **Sweet Home 3D** (free): draw the house, add lights and lamps from its furniture catalog, then *3D view → Export to OBJ format*. Open the OBJ in **Blender** (free) with *File → Import → Wavefront (.obj)*, then *File → Export → glTF 2.0* and choose *glTF Binary (.glb)*.
     - **Blender, SketchUp, Home Designer** and similar: export as glTF Binary `.glb`.
     - **Phone 3D scans** (Polycam and similar) work too, but a scan is one solid piece, so lights show as dots instead of the fixture glowing.
2. **Upload it.** In House View, click **Upload** and pick the file (up to 50 MB each, 250 MB for all uploads together). Please don't put it in `config/www/`: Home Assistant serves that folder to anyone who can reach your HA address, **without a login**. If you already have a picture or model there, House View shows a warning with a **Make it private** button that copies it into private storage, then a **Remove the public copy** button that deletes the original from `www` (only if it's exactly the same as the private copy).
3. **Place your lights.** Pick a light next to **Placing**, then click each spot where it shines. In 3D, click right on a lantern, lamp shade or path light so the fixture glows.

No naming or labeling is needed in the model: ChromaCal lights up whatever small part you click (a lantern, a shade), and gives larger parts like walls and windows a dot instead.

### Dashboard cards

ChromaCal also adds a compact card for any dashboard: each light with an orb in the color it's showing right now (tonight's color, dimmed, while it's off), its name and current event. In the dashboard editor, choose **Add card** and search for **ChromaCal**, or in YAML:

```yaml
type: custom:chromacal-card
```

It works in Masonry and Sections views, and needs no setup or separate resource.

**ChromaCal House** shows just your house from House View, glowing in your lights' live colors, with no setup controls. To fill a wall tablet or TV with it, make a dashboard, set its view type to **Panel (single card)**, and add the card:

```yaml
type: custom:chromacal-house-card
view: auto         # auto, 2d or 3d
still: false       # true: the house can't be turned by touch
show_lights: true  # each light and Force White under the house
```

**ChromaCal Tonight** is a full screen for a wall tablet: the time, tonight's holiday and colors, your house glowing live, what's next, and one big **Force White** for every light. Once the lights are off for the night it dims itself, and the button still works on the first tap. Use it the same way, in a **Panel (single card)** view:

```yaml
type: custom:chromacal-tonight-card
look: classic  # classic, hud, retro or clock
```

Everything else is in the card's settings, so you can make it your own. Open **Style** to pick from small pictures of all 24:

| Setting | Choices |
|---|---|
| **Style** (`look`) | **Classic**; **Sci-Fi HUD**, your 3D house as a slowly swaying hologram with a countdown ring; **Retro 8-bit**, your house in chunky pixels; **Big clock**, the time large enough to read across the room; **Holidays and seasons** (`holiday`), a scene that changes with the day, like eagles and flags on the Fourth of July or cupids on Valentine's Day (days of remembrance stay quiet); **Snow globe** (`globe`); **Frosted glass** (`glass`); **Liquid glass** (`liquid`), clear rounded panels over tonight's colors; **Starship panel** (`starship`); **Armor visor** (`visor`); **Neon synthwave** (`synthwave`); **Green terminal** (`terminal`); **Retro desktop** (`desktop`); **Blueprint** (`blueprint`); **Wooden** (`wood`); **E-ink** (`eink`), black on white and never moving; and drawn ones, with your 3D house as a cartoon: **Painted anime** (`anime`), **Anime twilight** (`twilight`), **Manga page** (`manga`), **Cartoon backyard** (`backyard`), **Old-time cartoon** (`oldtime`), **Island adventure** (`island`), **Giant robot** (`robot`) and **Hero team** (`heroes`) |
| **Backdrop** (`backdrop`) | The scene behind the house, for Holidays and seasons only: `auto` matches tonight, or keep one, like `christmas`, `july4`, `halloween` or `winter` |
| **Accent color** (`accent`) | The style's own, `tonight` for tonight's color, a color from the list, or `custom` with your own in `accent_color` (or any `"#rrggbb"`) |
| **Holiday effect** (`effect`) | `off`, `auto` (snow at Christmas, fireworks on New Year's and Independence Day, bats on Halloween and so on; serious days get nothing; with Holidays and seasons, the backdrop's own), or always `snow`, `fireworks`, `hearts`, `bats`, `leaves`, `clovers` or `confetti` |
| **Size of the words and buttons** (`size`) | Everything fits itself to the space it has, from a phone to a TV and in any kind of dashboard view. This makes it bigger or smaller, `60` to `200` percent. Above `100` it may need scrolling |
| **Size of the 3D house** (`house_size`) | The house opens as large as fits, seen from the side you last turned it to. This makes it bigger or smaller, `50` to `200` percent |
| **Glow from the lights** (`light_glow`) | Your lights shine onto the 3D house around them, in their real color and brightness. The house itself is sunlit by day and moonlit at night, following Home Assistant's sun. `0` to `200` percent; `0` turns it off, which is easier on a slow tablet. E-ink never glows |
| **Hide these** (`hide`) | Any of `house`, `countdown`, `lights`, `next`, `colors`, `glow`, `emergency` |
| **Swap sides** (`flip`) | `true` puts the left side on the right |
| **Movement** (`motion`) | Turns all movement on or off: the sway and the holiday effect. `auto` follows the device's reduced-motion setting, `on` always moves, `off` holds still (good for a slow tablet) |
| **Sway the 3D house** (`sway`) | `false` keeps the house itself still while the effects play. E-ink never sways |
| **Lock the house in place** (`still`) | `true` stops it from swaying or being turned. Otherwise drag it with a finger or the mouse, and double-tap it to fit it back in view |
| **What to show**, **Dim** (`view`, `dim`) | Which house view, and whether the screen dims after the lights go off |

**Force White** can't be hidden, and it stays on the screen while you scroll. The small **Emergency Mode** button takes two taps to start, so a stray touch can't set the house flashing, and one tap to stop.

On Home Assistant 2026.6 or newer, these cards are also offered when you add a card **By entity** and pick one of your ChromaCal lights.

---

## 🏠 Entities and services

ChromaCal creates entities you can use in your own dashboards, automations and voice assistants:

| Entity | What it is |
|---|---|
| `sensor.<light>_schedule` | Tonight's event, phase and colors for each light |
| `sensor.chromacal_upcoming_events` | The next 45 days of events |
| `button.<light>_force_white`, `..._test_tonight_s_color`, `..._turn_off_now` | One-tap actions per light |
| `button.chromacal_stop`, `..._catch_up_sync`, `..._21_gun_salute` | Actions across all lights |
| `switch.chromacal_emergency_mode` | Emergency Mode on/off |
| `switch.chromacal_on_this_day_notes` / `sensor.chromacal_today_s_note` | On This Day notes on/off, and today's note (for your own dashboard, or to read aloud) |
| `switch.chromacal_<event>_skip` / `..._skip_tonight` | Skip switches for tonight's events |

Services (**Developer tools → Actions**, domain `chromacal`) include `force_white`, `fire_color_override`, `resume_light` (ends either one on a light), `stop_emergency` (turns Emergency Mode off and can go straight to bright white), `set_tonight_pick`, `set_color_override`, `create_custom_event` and more.

**Permissions:** services that change ChromaCal's saved settings (custom events, event colors, permanent skips, On This Day notes, light order, House View) need an **administrator** account. Everyday controls (Force White, Test Color, Tonight's Pick, Skip Tonight, Emergency Mode) work for every user. Automations can use all of them.

---

## 🗓️ Calendar coverage

**US:** federal holidays, military observances (POW/MIA, USMC Birthday, Armed Forces Day), cultural, heritage and awareness months, Pride, religious observances.

**International:** Canada, UK, Australia/NZ, Europe, Asia-Pacific, Latin America, and global Islamic, Jewish, Hindu and Lunar calendars.

**Dates that move:** Easter and nth-weekday holidays are calculated. Islamic, Jewish, Hindu and Lunar New Year dates come from a table checked two independent ways, through 2035; solstices and equinoxes come from a table too. Jewish and Islamic holidays begin at sundown, so their lights start the evening before the date on most calendars.

---

## 🛠️ Compatibility

Works with any Home Assistant `light` that supports color, including:

- Zigbee (ZHA or Zigbee2MQTT): Innr, IKEA, Sengled and others
- Philips Hue
- LIFX
- Z-Wave color bulbs
- ESPHome RGB/RGBW
- Tuya / Local Tuya
- Shelly RGBW

Color-temperature-only lights get warm white and Force White; event colors are approximated by the bulb.

### Known limitations

- **Lights turn off before midnight.** The schedule covers one evening, so the off time has to be before 00:00.
- **Some bulbs show paler colors.** ChromaCal sends RGB colors. Bulbs that only accept xy color (some Innr and other Zigbee bulbs) can look washed out, especially purples. Native xy support is planned.
- **Islamic dates are estimates** and can differ by a day from local moon sighting.
- **One ChromaCal per Home Assistant**, with any number of lights.

---

## 🔁 Upgrading from ChromaCal v1 (the HTML version)

v2 replaces the single HTML file, the Blueprint and the access token entirely. To switch:

1. **Delete the access token you made for v1:** your HA profile → **Security** → **Long-lived access tokens** → delete the ChromaCal token. v1 kept it in your browser's storage, and v2 doesn't need one.
2. Delete `chromacal.html` from your HA `config/www/` folder.
3. Delete the **ChromaCal Sync Engine** automation and the ChromaCal Blueprint, and the `input_text.chromacal_*` helpers it used.
4. Install v2 (above) and set up your lights in the wizard. v1's settings lived in your browser, so they don't carry over.

---

## 🔒 Privacy and security

- ChromaCal runs entirely inside your Home Assistant. It makes no internet connections, has no cloud service, and collects no analytics.
- It needs no access token, and stores its settings in Home Assistant like any other integration.
- **House View files:** pictures and models you **upload** in House View are stored privately in `config/chromacal/house_view/` and are only shown to people signed in to your Home Assistant. Only an administrator can upload, list or delete them, and only real `.png`/`.jpg`/`.webp`/`.gif` pictures and `.glb` models are accepted (checked by their contents, not just the name). They're included in your normal HA backups.
- **Photo details:** phones save where and when a photo was taken inside the photo. ChromaCal removes that from `.png`, `.jpg` and `.webp` pictures you upload. Pictures uploaded before 2.15.1 still have it: upload them again to clean them.
- **3D models** can ask for files from other websites. ChromaCal blocks that, so opening House View never contacts anyone.
- Files you put in HA's `config/www/` folder yourself are different: Home Assistant serves everything there at `/local/` **without a login**, so anyone who can reach your HA address and guesses the file name can view it. If your HA is reachable from the internet, use **Upload** for photos or models of your home instead of `www`.
- **Event names:** the names of holidays and your custom events show in ChromaCal's sensors, so everyone signed in to your Home Assistant can see them, and Home Assistant's history can save them. Pick names you're fine with the household seeing.

Found a security problem? Please report it privately; see [SECURITY.md](SECURITY.md).

---

## How this was built

The code in this repo was written with extensive AI assistance (Claude, Anthropic). Saying otherwise would be dishonest, so this isn't buried in a footnote.

What's actually mine: the entire feature set and how it behaves, every architectural decision (the holiday calendar scope, the skip system rules, the scheduling model, moving the whole thing into a native Home Assistant integration), the visual design direction, and every bit of testing against my own real ZHA lights and Zigbee mesh. Bugs that AI-written code introduced got found by me actually using the thing, not by code review. What ships and what doesn't is my call.

What AI did: wrote the bulk of the actual Python, TypeScript, and documentation implementing those decisions, helped debug issues I found through real testing, and helped research how the wider Home Assistant community handles comparable problems.

If that changes how you weigh this project, that's a completely fair call to make. I'd rather you make it with the real picture than a curated one.

<!-- ha-marketplace:exclude-start -->
---

## 🤝 Contributing

Issues and pull requests are welcome. The easiest way to report a bug is the **Report a problem** link at the bottom of the ChromaCal panel: it opens the bug form with your versions filled in. Attaching a diagnostics file (**Settings → Devices & services → ChromaCal → ⋮ → Download diagnostics**) helps a lot; personal details like light names are removed from it. Spot a mistake in an On This Day note? Report it the same way.

**Developing:** the integration is in `custom_components/chromacal/`. The sidebar panel and card are built from `frontend/` (see [frontend/README.md](frontend/README.md)); the built files in `custom_components/chromacal/panel_dist/` are committed. Run the tests with `pip install -r requirements_test.txt` and `python -m pytest`.
<!-- ha-marketplace:exclude-end -->

---

## 📄 License

MIT. Do whatever you want; attribution appreciated.

*Honor your heritage. Light your home.*
