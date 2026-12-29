# Manoj Rai's island

A playable portfolio website. Plain HTML, CSS and JavaScript: nothing to install or build.

## Open it
Double-click `index.html`. Keep all the files in the same folder.

## Files
- `index.html`: the page. It also holds the island layout (houses, trees, neighbours and what they say) in the block with `id="world"`.
- `content.js`: your words. Name, role, email, bio, journey, projects. Edit this one first.
- `museum/`: the pictures on the Museum wall. Titles and order are in the `gallery` list in `content.js`.
- `trees/pine.webp`, `trees/round.webp` and `trees/orange.webp`: the pine, green round and orange round trees. Replace one with another transparent WebP of the same name to change every tree of that kind.
- `characters/me.webp`: the main character, 21 poses on one sheet. `characters/me-scarf.webp` is the scarf alone in grey, which lets the pigment jars dye it. Replace both together. The order and size of the poses are in `HERO` in `game.js`.
- `characters/fox.webp`, `characters/rabbit.webp` and `characters/bear.webp`: the neighbours Bramble, Pim and Olive. Each holds four equal views side by side: front, back, facing left, facing right.
- `things/bench.webp`, `things/lamp.webp`, `things/crystal.webp`, `things/pond.webp`, `things/boat.webp` and `things/bridge.webp`: the benches, the lamp posts, the floating crystal, the pond, the boat and the bridge beside it. Replace one with another transparent WebP of the same name.
- `buildings/works.webp`, `buildings/museum.webp`, `buildings/journey.webp`, `buildings/contact.webp` and `buildings/about.webp`: the Works, Museum, Journey and Contact buildings and the About me board. Replace one with another transparent WebP of the same name to change it. Their size and position are in `HART` in `game.js`.
- `style.css`: colours, type and layout of the menus and rooms.
- `game.js`: the island, characters, sound and rooms.

## Visit counts

Umami counts visits through a script tag in `public/index.html` and `app/layout.tsx`. `data-domains` limits it to the live address, so if the site moves to a new address, change it in both files.

## Switches in content.js
- `showWorks: false` keeps Works closed. The six in the list are samples, so replace them before you set this to `true`.
- `articles: []` keeps the Articles building closed until you add one.
- `showBuild: false` hides build mode. Saving from build mode only works on the Claude version of the page.

## Put it online
Follow `SETUP.md`. It also connects the shared drawing board.
- `review.html`: where you approve visitors' drawings.
- `database.sql`: sets up the database for them.

The lettering loads from Google Fonts. Offline, a standard font is used instead.
