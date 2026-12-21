# Updates card

Home Assistant dashboard card for update entities, in a list and in groups, such as by integration or area.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/updates-card/main/docs/images/waiting-light.png#gh-light-mode-only" width="400" alt="ESPHome devices in two groups, a house and a garden. Five devices of the house fold into one row going from 2026.9.1 to 2026.10.0, the garden lists two devices with their own buttons and one unreachable">
<img src="https://raw.githubusercontent.com/jesmak/updates-card/main/docs/images/waiting-dark.png#gh-dark-mode-only" width="400" alt="ESPHome devices in two groups, a house and a garden. Five devices of the house fold into one row going from 2026.9.1 to 2026.10.0, the garden lists two devices with their own buttons and one unreachable">
<img src="https://raw.githubusercontent.com/jesmak/updates-card/main/docs/images/mixed-light.png#gh-light-mode-only" width="400" alt="Updates of Home Assistant Core, two Marketplace cards and a router in three groups, the router without an install button">
<img src="https://raw.githubusercontent.com/jesmak/updates-card/main/docs/images/mixed-dark.png#gh-dark-mode-only" width="400" alt="Updates of Home Assistant Core, two Marketplace cards and a router in three groups, the router without an install button">
</p>

## What is it?

A card for Home Assistant's `update` entities, such as the firmware of ESPHome, Zigbee or WLED devices, Marketplace downloads,
Home Assistant itself, or anything else that has an update entity. It shows them in groups you choose, by integration, by area or
by a list of entities.

Most of the time everything is up to date, and the card says so in its header, with a row for each group that opens to its devices. When updates come in, each
group shows only what is waiting. When many devices wait for the same release, as every ESPHome device does when
ESPHome releases, they fold into one row that opens to them all.

Each row has its own install button, and the card installs one row at a time. Updating everything is left to an action
of your own, such as a script that installs one device after another and skips the ones that are offline. While such
a script runs, the card follows it, shows how far it has got, hides the rows' buttons so nothing installs alongside
it, and offers to stop it.

Updates that have no update entity can go in too, as a sensor that counts them, such as a server's waiting packages, and
a problem sensor that says something needs attention.

## Installation

### With the Marketplace

1. Open Settings › Marketplace and search for Updates card
2. Open it and choose Install
3. Refresh your browser

### Manual

1. Take `dist/updates-card.js` from the source code of the [latest release][releases] and copy it to the `config/www`
   folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/updates-card.js` and type JavaScript
4. Refresh your browser

## Options

Every option can be set in the card's visual editor, except the three [set in YAML only](#options-set-in-yaml-only).

| Name             | Type    | Description                                                                                                                                                                                                                     | Default                                   |
| ---------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `layout`         | string  | `full`, or `line` for a single row ([Line](#line))                                                                                                                                                                              | `full`                                    |
| `read_only`      | boolean | No buttons, for a dashboard nobody touches, such as a kiosk. A row still opens its entity's dialog                                                                                                                              | `false`                                   |
| `title`          | string  | The card's title. Set to a space, or empty (`""`) in YAML, the card has none, and its status line takes the title's place beside the icon. Cleared in the editor, it is the default again                                       | "Updates" in the viewer's language        |
| `icon_mode`      | string  | `auto` is the icon of the card's state (below). `custom` is `icon`, and no icon without one                                                                                                                                     | `custom` with an `icon`, otherwise `auto` |
| `icon`           | string  | An icon of your own, with `icon_mode: custom`                                                                                                                                                                                   |                                           |
| `icon_color`     | boolean | Whether the icon takes the colour of the card's state                                                                                                                                                                           | `true`                                    |
| `groups`         | list    | The groups, each with the options below. Without any, every update entity in one group                                                                                                                                          |                                           |
| `install_action` | action  | What the **Update all** button does. The editor offers performing an action, navigating and opening a URL, and YAML takes any dashboard action. A script is followed while it runs (below). Without it, there is no such button |                                           |
| `queue_entity`   | string  | A sensor that keeps track of a run, which the card then shows instead of following the script ([A queue sensor](#a-queue-sensor))                                                                                               |                                           |
| `clear_action`   | action  | What the **Clear** button does to a run kept by `queue_entity`, such as a script that empties the sensor ([A queue sensor](#a-queue-sensor)). Not needed without `queue_entity`                                                 |                                           |
| `refresh_action` | action  | What the refresh button in the header does, such as a script that reads the versions again ([What it shows](#what-it-shows)). Its icon turns while the script runs. Without it, there is no such button                         |                                           |
| `when_quiet`     | string  | What the card shows while nothing is waiting. `groups` is a row for each group, `tiles` is tiles of what there is over a line that opens to every device, `line` is that line alone                                             | `groups`                                  |
| `list_rows`      | number  | The list's greatest height in rows of a sections view, 1 or more, while the card's height follows its content ([Sizes](#sizes)). A longer list scrolls                                                                          | `4`                                       |

### Options set in YAML only

These are for a dashboard fitted by hand, such as a wall display. The visual editor leaves them as they are.

| Name             | Type    | Description                                                                                                                                                                                    | Default |
| ---------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `rows`           | number  | Holds the card to this many rows of a sections view, 5 or more, where there is no layout tab to do it, such as a masonry or panel view or a stack. Rows set in the layout tab are used instead |         |
| `height`         | number  | Holds the card to this many pixels instead, 312 or more, for a dashboard fitted by the pixel. `rows` is used instead when both are set                                                         |         |
| `hide_scrollbar` | boolean | Hides the list's scrollbar. The list still fades at the edge where it runs on                                                                                                                  | `false` |

### Group options

A group takes its updates by filters or as a list of chosen entities. The visual editor asks which when a group is
added, and shows only that way's options. With `entities`, the filters are not used, except that an entity also in `exclude` is left out. Either way, its `name` is shown
above it, and a group without one has no heading.

By filters, a group holds every update entity that matches all the filters given. With none given, it holds every
update entity.

| Name            | Type   | Description                                                                        |
| --------------- | ------ | ---------------------------------------------------------------------------------- |
| `integration`   | string | Only update entities of this integration, such as `esphome` or `marketplace`       |
| `areas`         | list   | Only update entities in these areas, by the entity's own area or else its device's |
| `exclude_areas` | list   | No update entities from these areas                                                |
| `exclude`       | list   | Update entities never shown                                                        |
| `names`         | list   | Names of your own for the group's rows, each an `entity` and a `name`              |

As a list, `entities` holds exactly the entities given, shown sorted by name. Besides update entities, they may be
sensors that count waiting updates and binary sensors that tell of a problem (below). Each is an entity id, or an object
with the entity and the options its row reads:

| Name                 | Type   | For                     | Description                                                                                                              |
| -------------------- | ------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `entity`             | string | All                     | The entity                                                                                                               |
| `name`               | string | All                     | The row's name, instead of the one the card gives it                                                                     |
| `list_attribute`     | string | Count sensors           | The attribute that lists what waits                                                                                      |
| `reason_attribute`   | string | Problem sensors         | The attribute that tells what the problem is, as a text or a list of them                                                |
| `age_attribute`      | string | Update entities, counts | The attribute that tells how many days the oldest update has waited                                                      |
| `age_days`           | number | Update entities, counts | From how many days on, by `age_attribute`, the row's version or count is shown in orange                                 |
| `reported_attribute` | string | All                     | The attribute that tells when the entity's source last reported, as a date and time. Shown under the group's row (below) |

Update entities hidden in Home Assistant are left out, except when listed in `entities`. Sensors and binary sensors are
taken only from `entities`, never by the filters.

Configurations from before version 2.0.0, which gave a group the row attributes of all its entities and the card the
names of all rows, still work. The visual editor writes them in the shape above when something is changed in it.

## What it shows

<img src="https://raw.githubusercontent.com/jesmak/updates-card/main/docs/images/folded-light.png#gh-light-mode-only" width="460" alt="With nothing waiting, a check before the title, All up to date under it, and a row for each of the two groups counting its devices up to date">
<img src="https://raw.githubusercontent.com/jesmak/updates-card/main/docs/images/folded-dark.png#gh-dark-mode-only" width="460" alt="With nothing waiting, a check before the title, All up to date under it, and a row for each of the two groups counting its devices up to date">

**Nothing waiting.** A check before the title, the status line, and a row for each group with how many of its devices
are up to date and how many are unreachable. Tapping a row opens the group's update entities, muted, with their
versions. The groups without a name share one row. Each row whose `reported_attribute` tells when its source last
reported has a line under its group's row, saying how long ago that was. With `when_quiet: line`, there is one line
counting the devices up to date instead, and its **Show** opens them all by group. With `when_quiet: tiles`, tiles
over that line tell how many devices and groups there are, how many devices are unreachable, and the version the
devices are on when they all run the same software on the same one.

**The icon before the title** tells the card's state at a glance, in the theme's colours. It is a check while nothing
waits, an arrow while updates do, a spinning one while something installs, and a red alert after an install that
failed. With nothing waiting it turns into an orange minus sign while a device is unreachable. When only a problem
sensor is on, it is an orange alert. An `icon` of your own stays the same and only its colour tells the state, and with
`icon_color: false` the icon has no state's colour.

**Updates waiting.** Each group shows the rows with an update, with the version installed and the one available. A
line at the bottom opens the rest. Three or more rows of a group that update the same software to the same version
fold into one row, named after the software, which opens to all of them. The same software means the same integration
and the same title, which an update entity gives for the software it updates. Every ESPHome device's says "ESPHome".
An entity without a title updates its integration's software, unless its device is a service, as each Marketplace
download is, which is software of its own. So two Marketplace cards never fold together. The card compares versions
only as text and never reads them as numbers, so any kind of versioning works.

**Installing a row.** The row's button calls `update.install` for that entity alone. While it installs, the other
buttons wait, so two installs never run at once from the card. A device reboots after its firmware is written, so the
row keeps showing "Updating" until the new version shows, for up to three minutes. A row whose version hasn't moved by
then shows that the update failed. An entity whose integration can't install updates has no button, and a tap on any
row opens its details.

<img src="https://raw.githubusercontent.com/jesmak/updates-card/main/docs/images/running-light.png#gh-light-mode-only" width="460" alt="Updating the desk lamp, the first of seven, with a stop button, a progress bar of seven segments, the folded row of the house at 1 of 5 and the garden's rows waiting their turn">
<img src="https://raw.githubusercontent.com/jesmak/updates-card/main/docs/images/running-dark.png#gh-dark-mode-only" width="460" alt="Updating the desk lamp, the first of seven, with a stop button, a progress bar of seven segments, the folded row of the house at 1 of 5 and the garden's rows waiting their turn">

**Updating all.** The **Update all** button runs `install_action`. When the action runs a script, by its own name
(`script.update_devices`) or with `script.turn_on` on one script, the card follows the script while it runs. It hides
the rows' buttons, counts how far it has got, the rows updated or failed and the one updating now, and offers **Stop**,
which asks first and then turns the script off. The count covers every waiting row the card can install, so a script
that leaves some of them out ends short of the total.

The card follows the script only while the page is open, and can't tell which rows the script takes or which of them
failed. With a [queue sensor](#a-queue-sensor) in `queue_entity` it can.

**Clearing.** An updated row stays on show for five minutes, and a failed one until it is tried again or gets its update
some other way. Once **Update all** has nothing left to install, or on a card without it, the header has a **Clear**
button that puts both away at once. The rows of a queue sensor's run have it only with a `clear_action`, as the sensor
would otherwise bring them back.

**Checking for updates.** Some update entities hear of a new version only now and then, such as once a day. With
`refresh_action` the header has a button that makes them check now, whether anything is waiting or not. It runs any
action. When that is a script, the button's icon turns and the button rests until the script ends, so a script that waits for
the new versions shows how long the check takes. The entities an integration polls can be asked directly:

```yaml
refresh_action:
  action: perform-action
  perform_action: homeassistant.update_entity
  data:
    entity_id:
      - update.living_room_lamp
```

**Unreachable devices.** An update entity counts as unreachable when it is unavailable, or when each of its device's
other entities is unavailable or is a connection sensor that is off. Such rows go on a line of their own at the end of
their group, and don't count as waiting. The status line counts them instead. ESPHome, for one, keeps a sleeping device's update
entity available, and its status sensor too, which turns off. That is why the device's other entities are asked, and
why a connection sensor counts by what it says.

**Counts and problems.** A sensor listed in `entities` counts updates that have no update entity, such as a
server's waiting packages. It waits while its state is above zero and shows the state with its unit, and at zero it is
up to date. With `list_attribute`, its row opens to the list. With `age_attribute` and `age_days`, its count turns orange
once the oldest update has waited that long. A binary sensor listed there tells that something needs attention, such as
a reboot. It shows only while it is on, with what its `reason_attribute` says. Neither has an install button, and neither
counts for **Update all**.

**Names.** A row is named after its device, as the entity's own name adds only "Firmware" to it. When a device has more
than one update entity, each row is named after both the device and the entity, to tell them apart. When an update
entity shares its device with another entity of the group, its row takes the entity's name alone. A count or problem
sensor's row is named after its device. A listed entity's `name`, or a name in the `names` of a group of filters, wins
over all of these.

**Entities not found.** When an entity listed in `entities` doesn't exist, as after it has been renamed, its group has a
line counting those not found, with their IDs behind its info button. With `when_quiet: line` or `tiles` there is one
such line for the whole card. In the line layout they are counted in the rest, with their IDs as the tooltip.

**A device that isn't there.** The card lists update entities, and Home Assistant creates a new ESPHome device's update
entity disabled. Such a device shows once its update entity is enabled in the device's settings.

## Line

<p>
<img src="https://raw.githubusercontent.com/jesmak/updates-card/main/docs/images/line-light.png#gh-light-mode-only" width="410" alt="The line layout, one row saying 7 waiting, with the device out of reach as an icon and its count and the Update all button at its end">
<img src="https://raw.githubusercontent.com/jesmak/updates-card/main/docs/images/line-dark.png#gh-dark-mode-only" width="410" alt="The line layout, one row saying 7 waiting, with the device out of reach as an icon and its count and the Update all button at its end">
</p>

`layout: line` is always one row of a sections view, six columns wide at least, with no title. It says the card's
status in words in the colour of its state, with the rest at its end. While all is up to date that is how many devices
there are and the version they share, and otherwise what is out of reach, the version the waiting ones all go to or
how far a run is. Where
the words don't fit, the rest becomes icons with their counts, and on the narrowest card it is left out. The header's
button is at the end, Update all, Stop or Clear, as on the full card, and only its icon when its text would cut the status
short. The refresh button, when there is one, is before it. `when_quiet` and `list_rows` are not read, and the editor leaves them out.

## Sizes

The card takes a whole section by default and can be made as narrow as half of one. Where the **Update
all** button's text would cut the title short, the button shows only its icon. Below 400 pixels the card's padding is
smaller. From 700 pixels on, the groups go side by side, two to a row.

The card's height follows its content, as long as nothing holds it. With nothing waiting it is its header and the
groups' rows. With updates waiting, the list grows to `list_rows` rows of a sections view, four by default, and scrolls
from there on. In a sections view the card always ends on a whole row.

The card is held to a height by rows set in the layout tab of a sections view, five at least, or by `rows` where there
is no layout tab. Then it is that tall whatever it shows, and the list has the room the rest leaves. Outside a sections
view a row is 56 pixels with 8 pixels between two, so five rows are 312 pixels.

The header, the status line and the line of those up to date stay in view and the groups scroll between them. The
title, the status line, the group names and that line keep to one line each, cut short with an ellipsis when they are
longer, with the whole text as a tooltip.

## Upgrading from 1.x

A card with `height_mode`, `max_height`, `row_step` or `scroll_indicator` shows an error that names them until they are
removed.

- **`height_mode: max` with `max_height`** becomes `list_rows`, the list's greatest height in rows of 64 pixels. The
  card still follows its content.
- **`height_mode: fixed` with `height`** keeps its `height`, from 312 pixels up, once `height_mode` is removed. Rows in
  the layout tab of a sections view, or `rows` elsewhere, do the same in whole rows, where a row is 64 pixels less the
  last one's 8. A card that had `height: 440` is as tall with `rows: 7`.
- **`row_step`** has nothing in its place. The card ends on whole rows.
- **`scroll_indicator: fade`** becomes `hide_scrollbar: true`. The other two values have nothing in their place, as the
  list now always fades its edge and shows its scrollbar.

With nothing waiting, the card no longer shows a large check. Each group has a row of its own instead, and
`when_quiet: line` brings back the single line.

## Examples

### ESPHome devices at home and at a summer cottage

A script that updates one reachable device after another, and the card on top of it.

```yaml
type: custom:updates-card
title: ESPHome devices
groups:
  - name: Home
    integration: esphome
    exclude_areas: [cottage]
  - name: Cottage
    integration: esphome
    areas: [cottage]
install_action:
  action: perform-action
  perform_action: script.update_esphome_devices
```

### A queue sensor

A sensor that remembers the run, so that the card shows the same run on every screen and after a reload, counts only the
devices the script takes, and keeps a failed one marked until the next run. Set it as the card's `queue_entity`. While
the sensor is missing or unavailable, the card follows the script.

The sensor's state is `running` during a run, and anything else between runs. Its attribute `items` lists the run's update
entities in order, each with:

| Key         | Description                                                                                                |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| `entity_id` | The update entity                                                                                          |
| `status`    | `queued`, `running`, `done` or `failed`. With any other, such as `not_run`, the row shows as if not queued |
| `from`      | The version installed when the run started                                                                 |
| `to`        | The version it is being updated to                                                                         |
| `error`     | Optional, why it failed. Without it, the card says that the version didn't change                          |

This template sensor gathers them from two events the script fires. A script that is stopped can't tell so itself, so the
sensor also watches it turn off, and Home Assistant start. Its state comes from the list, not from the trigger, as Home
Assistant may handle the script turning off before the script's last event.

```yaml
template:
  - triggers:
      - trigger: event
        event_type: update_queue_started
        id: started
      - trigger: event
        event_type: update_queue_progress
        id: progress
      - trigger: state
        entity_id: script.update_esphome_devices
        from: "on"
        id: ended
      - trigger: homeassistant
        event: start
        id: ended
    variables:
      queue: >-
        {% set ns = namespace(items=[]) %}
        {% if trigger.id == 'started' %}
          {% set ns.items = trigger.event.data['items'] %}
        {% else %}
          {% for item in state_attr('sensor.update_queue', 'items') or [] %}
            {% if trigger.id == 'ended' and item.status in ['queued', 'running'] %}
              {% set item = dict(item, status='not_run') %}
            {% elif trigger.id == 'progress' and item.entity_id == trigger.event.data.entity_id %}
              {% set item = dict(item, status=trigger.event.data.status) %}
            {% endif %}
            {% set ns.items = ns.items + [item] %}
          {% endfor %}
        {% endif %}
        {{ ns.items }}
    sensor:
      - name: Update queue
        unique_id: update_queue
        state: "{{ 'running' if queue | selectattr('status', 'in', ['queued', 'running']) | list else 'idle' }}"
        attributes:
          items: "{{ queue }}"
```

The script goes on past a device that fails, and gives each one two minutes to come back on its new version. ESPHome holds
an install until its device is online, however long that takes, so leave out devices that sleep.

```yaml
script:
  update_esphome_devices:
    sequence:
      - variables:
          queue: >-
            {% set ns = namespace(items=[]) %}
            {% for id in integration_entities('esphome') | select('match', '^update\\.') | select('is_state', 'on') %}
              {% set ns.items = ns.items + [{'entity_id': id, 'status': 'queued',
                'from': state_attr(id, 'installed_version'), 'to': state_attr(id, 'latest_version')}] %}
            {% endfor %}
            {{ ns.items }}
      - event: update_queue_started
        event_data:
          items: "{{ queue }}"
      - repeat:
          for_each: "{{ queue }}"
          sequence:
            - event: update_queue_progress
              event_data:
                entity_id: "{{ repeat.item.entity_id }}"
                status: running
            - action: update.install
              target:
                entity_id: "{{ repeat.item.entity_id }}"
              continue_on_error: true
            - wait_template: "{{ is_state(repeat.item.entity_id, 'off') }}"
              timeout: "00:02:00"
            - event: update_queue_progress
              event_data:
                entity_id: "{{ repeat.item.entity_id }}"
                status: "{{ 'done' if wait.completed else 'failed' }}"
```

The card's **Clear** button runs its `clear_action`. This script empties the sensor by starting a run of nothing, and leaves
a run that is going on alone.

```yaml
script:
  clear_update_queue:
    sequence:
      - condition: state
        entity_id: script.update_esphome_devices
        state: "off"
      - event: update_queue_started
        event_data:
          items: []
```

```yaml
queue_entity: sensor.update_queue
clear_action:
  action: perform-action
  perform_action: script.clear_update_queue
```

### Everything Home Assistant itself and the Marketplace update

```yaml
type: custom:updates-card
title: Updates
groups:
  - name: Home Assistant
    integration: hassio
  - name: Marketplace
    integration: marketplace
```

### A few entities by hand

```yaml
type: custom:updates-card
groups:
  - entities:
      - entity: update.router_firmware
      - entity: update.nas_firmware
        name: NAS
```

### Servers' packages

Each server reports its waiting packages to a sensor, with the packages listed, the oldest one's age and the time of the
report in attributes, and a problem sensor for a reboot it needs.

```yaml
type: custom:updates-card
title: Servers
groups:
  - entities:
      - entity: update.web_server_os
        name: Web server OS
      - entity: sensor.web_server_packages
        list_attribute: packages
        age_attribute: oldest_days
        age_days: 60
        reported_attribute: reported_at
      - entity: binary_sensor.web_server_problem
        reason_attribute: reasons
      - entity: sensor.media_box_packages
        list_attribute: packages
        age_attribute: oldest_days
        age_days: 60
        reported_attribute: reported_at
      - entity: binary_sensor.media_box_problem
        reason_attribute: reasons
```

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code. English
and Finnish are there. To add a language, copy `en.json`, translate its texts and open a pull request. A file may name
a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the language alone (`pt.json`), and
then to English.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/updates-card.js`, which is the
file the Marketplace installs and is committed to the repository.

| Path                      | What it contains                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| `src/updates-card.ts`     | The card itself, and how it follows installs                                             |
| `src/editor.ts`           | The visual editor                                                                        |
| `src/updates.ts`          | Choosing each group's entities, the rows, unreachable devices, folding and statuses      |
| `src/list-size.ts`        | The card's height in rows                                                                |
| `src/look.ts`             | The header, the line, the scrollbar and other looks shared with the author's other cards |
| `src/fade.ts`             | The fading edges of what scrolls, shared with the author's other cards                   |
| `src/localize/languages/` | The card's texts, one JSON file per language                                             |
| `docs/screenshots.json`   | The made-up data the README's screenshots are taken from                                 |
| `tests/`                  | Tests, run with vitest                                                                   |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/updates-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/updates-card?style=for-the-badge
[releases]: https://github.com/jesmak/updates-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/updates-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Default-green.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=updates-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/updates-card.svg?style=for-the-badge
