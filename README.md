# Sinnoh Trainer Log: GitHub Pages edition

A shared campaign tracker for your table. Everyone creates an account, signs in, and controls their own trainer and Pokémon. The GM sees and changes everything.

- **Hosting:** GitHub Pages (free). The site is plain files, so there is nothing to build.
- **Accounts and data:** Firebase (Google), free "Spark" plan. No credit card needed.
- **Who gets in:** only people who create an account **and** enter a table code that you choose.

## What each person can do

| | Players | GM |
|---|---|---|
| Their own trainer sheet and Pokémon | edit | edit |
| Other players' sheets | read only | edit (for example, awarding badges and levels) |
| Deleting a trainer or a Pokémon | their own (type the name to confirm) | anyone's |
| People and leads | add and edit (anyone), delete their own | edit or delete anything |
| Journal, timeline, map pins | add, and edit or delete their own | edit or delete anything |
| Region map, place pages, banner, table settings | read | edit |
| Honors and awards | see | give and revoke |
| Loyalty scores, NPC secrets, GM place notes, foe sheets, NPC trainers' sheets, items, rosters and secrets, the battle map until you show it (and always its hidden markers, the terrain you keep to yourself, the hazards you keep to yourself, the shapes you have not shared, your terrain stages, your saved formations and the library of saved maps), and where hidden foes stand | never sent to players | read and edit |
| Battle page: turn order, health, stages, status | see the order and what the GM reveals; change their own Pokémon | run the whole battle, change anyone's |
| Battle map: seeing it, the ruler, and moving tokens | only after the GM shows the map, with only the foes the GM shows; they move their own Pokémon | see and move everything, including hidden foes |
| Battle map: adding, aligning, showing, hiding and removing it; showing or hiding a foe | no | yes |
| Battle map: range shapes (burst, cone, line, blast) | draw their own, which only they see; see the ones the GM shares | draw, share, hide and remove |
| Battle map: painted terrain and markers | see the terrain and the markers the GM shows | paint, place, show, hide and delete |
| Battle map: walls (painted as terrain) stopping range shapes and tokens | stopped only by walls they can see; cannot go through | paint them; can go through with Shift, or switch the stopping off |
| Battle map: fog of war | see only the squares uncovered or in sight of their Pokémon; no controls | switch it on, set the sight range, uncover or cover squares, see everything |
| Battle map: saved formations and the library of saved maps | no | yes |
| Battle map: movement (what a token's skills do, and the count on its own turn) | see it for their own Pokémon and trainer | see everyone's; reset a count |
| Battle map: riding a Pokémon | climb onto a Large or bigger Pokémon of the party standing next to them, and get off | put any trainer on any Large or bigger Pokémon |
| Battle map: hazards (Spikes, Toxic Spikes, Sticky Web, Stealth Rock) | see the ones the GM shows; roll the damage, poison or slow their own Pokémon when it sets one off | lay, convert from a shape, show, hide, break and clear them |
| Battle map: light (bright, dim, dark), lamps and terrain stages | see only what light and sight allow; no controls | set the light, place lamps, save and switch stages |
| Battle map: the look of a blank grid | see it | choose it |
| Battle map: Undo | no | yes (on that device, until a reload) |
| Wild encounter tables (a weighted list of Pokémon on a place, and rolling it) | no access; the list is never sent to them | build, roll, and add the result to the battle |
| Pokémon HP multiplier (double HP for every Pokémon) | see the result on their sheets | change the number and set the Pokémon already on the site |
| Contests page: the contest move list, keywords, appeal helper, guide and the Option B example | see and use; mark the contest type of a move that is not on the list | see and use |
| Ribbon case on a trainer sheet (one slot per contest hall) and the Ribbons page | tick their own case; see everyone's progress toward the Grand Festival | tick anyone's case, or award a Contest Ribbon from GM Desk |
| The list of ribbons and how many are needed for the Grand Festival | see | rename, add, remove and reorder the ribbons, and set the number |
| Shop page: buying with credits | buy several of an item at once from open shops, as far as stock and their credits allow; cannot sell back | the same, plus sell to any trainer |
| Shops: making and stocking them, prices, stock, opening and closing, hidden items, items that wait for a place, the purchase log | no access; they never receive hidden or locked items | build and run them, read the log |
| Dice rolls and the table's roll log | roll for their own Pokémon and trainer; everyone sees the log | roll for foes, apply damage, clear the log |
| Giving a Pokémon to a trainer | no | yes (GM Desk, or from a foe in a battle) |
| NPC trainers: making them, their picture, stats, items and Pokémon, putting them in a battle, Mega Evolving their Pokémon | no | yes (NPC Trainers page and Battle page) |
| Seeing an NPC trainer (picture, level, class, stats, items, held items, Mega form) | only after the GM shows it, and only what the GM ticked | everything |
| Pokédex: seen and caught marks | none (they see their own marks) | anyone's, the suggestions to confirm, and the lock |
| Private notes | only they can read them | only they can read theirs |
| Table code and player list | no access | change code, remove players |

These limits are enforced on Google's servers by `firestore.rules`, not just hidden in the page.

A player can edit every field of their own sheet, including level and badges. If you want those to be GM-only, ask for a rules change.

## Set-up (about 20 minutes, once)

### 1. Create a Firebase project

1. Go to <https://console.firebase.google.com> and choose **Add project**. Name it anything. You can turn Google Analytics off.
2. On the project's home page, click the **web** icon (`</>`) to add a web app. Give it a nickname. Do **not** tick Firebase Hosting.
3. Firebase shows a block of settings called `firebaseConfig`. Keep that page open. You can find it again later under the gear icon → **Project settings → General → Your apps**.

Firebase rearranges its console menus from time to time. If a label below does not match what you see, use the search box at the top of the console.

### 2. Paste the settings into this folder

Open `firebase-config.js` in any text editor. Replace each `PASTE_...` value with the matching value from `firebaseConfig`. Save the file.

These settings are not passwords, and it is normal for them to be public in your repository.

### 3. Turn on sign-in

In the Firebase console left menu: **Security → Authentication** (older layouts put it under **Build**). Click **Get started**, then the **Sign-in method** tab.

- Turn on **Email/Password**.
- Optional: turn on **Google** (it asks for a support email). If you would rather not offer it, set `google: false` in `firebase-config.js`.

Then open **Authentication → Settings → Authorized domains** and **Add domain**: `YOURNAME.github.io` (your GitHub user name, lower case, no `https://`, no repository name). `localhost` is already listed for testing on your own computer.

### 4. Create the database

In the left menu open **Databases & Storage → Firestore** and click **Add database**. Choose **Standard edition**, leave the database ID as `(default)`, pick a location near your players (it cannot be changed later), and start in **Production mode**.

### 5. Publish the security rules

In Firestore, open the **Rules** tab, delete what is there, paste in the whole contents of `firestore.rules`, and click **Publish**.

Do this before you share the link with anyone.

### 6. Put the site on GitHub

1. Create a new repository on GitHub. On a free account it has to be public.
2. Upload everything in this folder, including the `vendor` folder: **Add file → Upload files**.
3. In the repository, open **Settings → Pages**, set **Source** to **Deploy from a branch**, choose `main` and `/ (root)`, and save.
4. After a minute or two the site is live at `https://YOURNAME.github.io/REPOSITORY-NAME/`.

### 7. Make yourself the GM

1. Open your site and choose **Create an account**. Leave **Table code** blank, because you have not made one yet.
2. You land on **Join the table**. Open **Setting this site up as the GM?** and copy your **account ID**. (You can also find it later in the console under **Authentication → Users**, in the **User UID** column.)
3. In the Firebase console, open Firestore and its **Data** tab, click **Start collection**, and create two things:
   - Collection `admins`, document ID = your account ID, one field: `gm` (boolean) = `true`.
   - Collection `config`, document ID = `invite`, one field: `code` (string) = the table code you want to give players. Use at least 6 characters, such as a short phrase.
4. Reload the site. You are now signed in as the GM and a **GM Desk** appears in the menu.

From then on you can change the table code, and see and remove players, on **GM Desk → Table access**.

### 8. Upload the map

Open the **Map** page and choose **Upload map**, then pick your Sinnoh map image. The hover highlights, place cards and place pages switch on when the picture has the same shape as the original map (the page tells you if it does not).

The map image is stored in your Firebase database, not in the repository, so it is not publicly downloadable from GitHub.

### 9. Invite your players

Send them the site address and the table code. Use a code that is not easy to guess (for example three unrelated words), because anyone who knows it can join. They choose **Create an account**, enter a display name, email, password and the code, and they land on their own empty sheet.

## Running it on your own computer

In this folder run `python3 -m http.server 8000` and open <http://localhost:8000>. It uses the same Firebase project and data as the live site.

## Updating the site

When you get a new version of these files:

1. In your GitHub repository, choose **Add file → Upload files** and drag in the new files over the old ones (including the `vendor` folder if it is included; this release adds `vendor/fonts`). **Do not** replace your own `firebase-config.js` unless you re-enter your settings in the new one.
2. If `firestore.rules` changed, open Firebase console → **Firestore → Rules**, paste in the new contents, and click **Publish**. Do this before players use the new version. **Update 32 changed the rules** (one new block, `pics`, for the sharp copies of pictures), so publish the new `firestore.rules` for it. Until you do, everything else works and pictures still upload; only the sharp copy is skipped, and you are told so. Before that, the rules had not changed since the delete-your-own-trainer update, so there was nothing to do for Mega Evolution, the handbook data, evolution, the Battle page, the combat reference, the Pokédex, NPC trainers (including their pictures and picture framing, stats, items and Mega Evolution) the battle map or its terrain, markers, shapes, formations and library of saved maps, contest moves, contest stats, Pokémon gender, shiny, Poké Ball, wild encounter tables (and the weather on the Today bar), shops or contest ribbons: they are all stored in documents the existing rules already cover (the secret foe sheets go in `gm/battle` and each NPC trainer in `gm/nt_…`, which only you can read; what the table is shown of an NPC goes in `meta/npcs`, which only you can write, and an NPC's shared picture goes in `mapimg/npc_…`, in the same collection as the map, which members can read and only you can write; a player's Seen and Caught marks go on their own trainer sheet; the Pokédex lock goes in `meta/mega`, which only you can write; the battle map's working copy, with where every foe stands and whether it is shown, goes in `gm/bmap` and `gm/bmi_…`, which only you can read; what the table sees of a shown map goes in `meta/bmap`, which only you can write, and its picture in `mapimg/bm_…`, in the same collection as the map; where a Pokémon stands goes on its own sheet, so its player can move it; the terrain, markers, shapes and formations are extra fields on those same two map documents, and the library of saved maps goes in `config/`, which only you can read or write; the contest move list goes in `meta/pta_contest`, next to the rest of the handbook data, which members can read and only you can write; the contest type a player picks for a move that is not on the list is a field on that move on their own sheet; a Pokémon's gender, shiny mark, Poké Ball and contest stats are more fields on its own sheet, and gender and shiny are also on an NPC's or foe's entry in the GM's own documents; what the table is told about a shiny foe goes in `meta/battle`, which only you can write; your shops, with every price, stock count, hidden item and locked item, go in `gm/shops`, which only you can read, and the shelves the players see go in `meta/shops`, which only you can write; a purchase is saved on the buyer's own trainer sheet; a trainer's ribbon case is a field on their own sheet, and the list of ribbons and the number needed for the Grand Festival are two more fields in `meta/table`, the table settings, which every member can read and only you can write; the time of day and weather go in `meta/conditions`, which every member can read and only you can write; the encounter tables, with their alphas, hordes and conditions, go in each place's `gm/place_…` document, which only you can read).
3. GitHub Pages takes a minute or two to update (check the repository's **Actions** tab for a green tick). Each person should refresh the page once, holding Shift while clicking reload.
4. **Check that the new version is running.** The very bottom of every page says **Version** followed by a date and a name (this release: `Version 2026-10-25 · Double HP and the Option B contest`). If it is missing or shows something older, the browser is still using the old files. Reload with Shift held, or open the site in a private window. If a private window is also old, the upload did not replace the files: check that `app.js` and `index.html` are in the top level of the repository (not in a sub-folder) and that you pressed **Commit changes**.

Nothing in your database changes when you update the files. The handbook data is a separate step (see **Handbook data** below). The handbook data is now version 3 (`pta-handbook-data.json`). Version 2 added evolution lines and five species the first file missed (Bisharp, Heliolisk, Amoonguss, Stantler and Azumarill); version 3 adds the contest move list. **If you already imported the version 3 file from the contest-moves update, this release needs no new import.** If you have not, sign in as the GM and use **GM Desk → Handbook data → Import again** with the `pta-handbook-data.json` in this update. Until you do, everything else keeps working, but the Contests page says the list has not been imported yet and the contest line does not appear on Pokémon moves. (If you never imported the earlier versions, the same import brings in those too.)

## How it looks

- **Pokémon cards** are tinted with their type colours (a Fire and Fighting Pokémon shades from orange to red) and show a Pokémon-game sprite chosen from the species name. "Alolan Raichu" or "Shiny Lucario" still find the right species. If a Pokémon has an uploaded picture, that is shown instead. If the species is not recognised, or the sprite cannot load, the card shows the first letter of its name.
- **Where sprites come from.** The pictures are loaded when someone opens the page, from the public PokeAPI sprite collection on GitHub (`raw.githubusercontent.com/PokeAPI/sprites`). They are not stored in your repository or your database. If you ever open the site in a place that blocks that address, the letter tiles appear instead and nothing else is affected.
- **Bag icons.** Items in a trainer's inventory, and a Pokémon's held item, show an item icon when the name matches one from the games. The Item and Held item fields suggest names as you type. Capitals, accents and plurals do not matter ("great balls" finds Great Ball, "Oran" finds Oran Berry). Items the games do not have, such as something you invented, show the first letter instead. Mega Stones and the Mega Bracelet and Key Stone have icons too. Icons come from the same public PokeAPI sprite collection as the Pokémon pictures.
- **Badge case.** The eight Sinnoh badges sit in a case on the trainer sheet. Dull slots are not earned yet. Tap one to light it up. Only the trainer's owner and the GM can change a case. A full case glows gold. Below it is the ribbon case for contest ribbons (see **Contest ribbons and the Grand Festival**).
- **Day and Night.** Use the sun or moon button at the top, or **Account → Appearance**. Auto follows the device. The choice is remembered on that device only.
- **Fonts** (Pixelify Sans, Nunito and VT323) are included in `vendor/fonts`, so the site does not call Google Fonts. They are free to use under the SIL Open Font License; the licence files are in the same folder.

## Handbook data: stats, passives and moves

Once you import the PTA 3 Pokédex data, typing a species fills in everything the book lists for it, and typing a move or passive name fills in that row.

**Import it once.** The data is in `pta-handbook-data.json`, which came with the update as a separate download. **Do not upload that file to GitHub.** The book's text would then be public. Instead: sign in as the GM, open **GM Desk → Handbook data**, tap **Import handbook data** and choose the file. It takes a few seconds and stores the data in your Firebase database, where only signed-in members of your table can read it. The panel then shows how many Pokémon are in the database. Importing again simply replaces it, so you can use that if you ever get a corrected file. Nobody else needs to do anything.

**What a species fills in.** Type a species (including the book's own variants, such as "Zigzagoon (Urban)" or "Raichu (Island)", which now appear in the suggestion list) and move on. Types, the book's real stats (HP, Attack, Defense, Special Attack, Special Defense, Speed), size, weight, skills, passives with their full text, and the three moves with kind, type, range, uses, damage and effect are all filled in. These are the book's numbers, not the ÷15 conversion used before. Things to know:

- A field you changed after the last fill is **kept** when the species changes (change a passive, and the passives stay; the moves you did not touch still follow the new species). A short note says what was kept.
- The **Fill from the handbook** button under the species box puts everything back on purpose. If it would replace passives or moves you wrote, it asks you to tap a second time.
- Passives the book only names (it defines each one in the first Pokémon that has it) are filled in from that first definition.
- Species the book does not list, such as regional forms ("Alolan Vulpix"), still get the basic types and base stats described below.
- A Pokémon can now hold up to 8 passives, since some entries have five or more.

**Moves and passives by name.** In a move row, type a move's name (the list of suggestions has all 638 moves in the books, the legendaries' signature moves included) and, if the row's **Effect** and **Damage** are still empty, its kind, type, range, uses, damage and effect fill in. In a passive row, typing a passive's name fills in its effect. A row with text you wrote is never overwritten.

**Mega Evolution numbers.** For the 49 Mega forms in the books (43 in the Players Handbook 2, plus Mega Mewtwo X and Y, Latias, Latios, Diancie and Rayquaza from the Game Master’s Guide), the Mega panel uses the book's stat bonuses and Mega passive instead of an approximation. Mega details that were filled in automatically update by themselves the next time the owner opens the app after the import. Ones a player edited by hand are left alone.

**Legendary Pokémon (handbook data, version 4).** The Game Master’s Guide’s legendaries are in the handbook data now: 161 entries (every legendary, mythical, Ultra Beast and Paradox Pokémon the Guide statblocks), bringing the file to 1,128 species. They work exactly like any other species: type the name on a sheet and the stats, passives and moves fill in; add one as a foe on the Battle page; look it up in the Pokédex. **To get them, re-import the new `pta-handbook-data.json`** in GM Desk → Handbook data (the same steps as before; **do not upload that file to GitHub**). Nothing else needs doing and no new database rules are needed. Until you re-import, the panel says that this copy has no legendary Pokémon.

- **Category and capture rate.** Each legendary is filed under one of the Guide’s five kinds, and its Pokédex Handbook box shows a banner with the kind and the **base capture rate**: Time-Displaced (Paradox) −25, Ultra Beast −25, Man-made −50, Being of Nature or Oddity −100, God −500. The banner also reminds you that a captured legendary loses its Legendary (or Paradox, or Ultra Beast) moves, passives and features, and its HP drops, rarely above 100. Those extras carry a gold tag in the Pokédex so you can see exactly what would go. On a player’s sheet nothing is removed automatically when a legendary is filled in; if you let a player capture one, delete the tagged rows yourself.
- **Forms.** Entries with several forms or modes (Tornadus’ Incarnate and Therian forms, Calyrex, Zacian, Ogerpon’s four masks, Terapagos, and so on) are separate entries named as in the book. Typing the plain name (“Tornadus”) picks the first form listed. A form lists the base form’s moves with its own additions.
- **Gigantamax.** Urshifu and Melmetal’s Gigantamax forms are handled as **G-Max** moves, with the Gigantamax HP (600 and 840) in the move’s text, since they are not separate Pokémon.
- **Long lists.** Some legendaries have more than the usual 8 passives or 6 moves. They fill in whole. The Passives and Moves headings then say, for example, “9 (usual limit 8)”, and the Add buttons hide until you are back under the limit. Nothing is cut and nothing stops you saving.
- **Contests.** The Players Handbook’s contest chapter does not list 97 of the legendaries’ signature moves (Psystrike, Judgment and so on). On a sheet those moves show “Not on the handbook list” with the usual contest-type picker, exactly like a tutored move, and they appear as “Not listed” in the Contests page’s move lists.
- **Judgement calls.** Ogerpon’s mask types follow the games where the book’s listing disagreed with them. Regigigas’ move bonus is +1 where the book prints “+1/+X”. Biology, lore and “proficiency” notes from the Guide are **not** imported; only what a sheet or a battle needs (types, size, weight, stats, skills, passives, moves, Mega bonuses and evolution conditions). Kubfu’s evolution lists both Urshifu styles with the condition for each.

## Pokémon gender

Every Pokémon sheet has a **Gender** box next to **Species**: **Not set**, **Male**, **Female** or **Genderless**. It is for writing down what the Pokémon is. The handbook data does not list genders, so nothing fills it in by itself, and the app does not change any numbers because of it.

- A Pokémon with a gender set shows **♂ Male** or **♀ Female** (or **Genderless**) next to its types at the top of its card, and in the party list on the **Overview** page. **Not set** shows nothing.
- Changing the species, for example when a Pokémon evolves, keeps the gender.
- Players set it on their own Pokémon, and everyone can see it. The GM can set it on anyone's.
- A few handbook entries have passives that depend on gender (Oinkologne and Indeedee list a Male and a Female version), so this is a handy place to see which one applies.
- **For the GM.** The Pokémon on **NPC Trainers** sheets and the foes in a **Battle** have a Gender box too. It goes with the Pokémon from the NPC's roster to the battle and, when you give or catch a foe, onto the trainer's new sheet. It is not part of what the table is shown about a hidden foe. The **Give a Pokémon** form in the GM Desk does not ask for it; set it on the sheet afterwards.
- No new import and no rules change are needed.

## Shiny and Poké Ball

Two more boxes on every Pokémon sheet, both for writing down what the Pokémon is.

- **Shiny ✦** (a tick box next to Gender). A shiny Pokémon shows a gold **✦ Shiny** mark beside its types, and its picture switches to the shiny sprite, here and in the Overview party list. If the shiny sprite is not available for a species, the normal one is shown.
- **Poké Ball** (suggestions include the standard balls). The ball's name and icon show under the Pokémon's name on its card, next to its species and held item.
- Players set them on their own Pokémon and everyone can see them; the GM can set them on anyone's.
- **For the GM.** NPC trainers' Pokémon and battle foes have a **Shiny ✦** box too, which goes with the Pokémon from the NPC's roster to the battle and onto the trainer's sheet when you give or catch a foe. The players see a foe as shiny only once you tick **Picture** for that foe (the table is told nothing before then). There is no Poké Ball box for foes, because the ball comes with the catch.
- No new import and no rules change are needed.

## Species auto-fill and Mega Evolution

**Auto-fill.** Without the handbook data (or for a species it does not list), type a species in a Pokémon's **Species** box and move on. The app fills in its types and base stats, and adds its Mega details if it has a Mega form. Regional forms work too (try "Hisuian Zorua" or "Alolan Vulpix"). Base stats are the games' base stat divided by 15, rounded, never below 1 (Bulbasaur's 49/49/65/65/45 becomes 3/3/4/4/3). That scale is a starting point, so change any number you like. Anything a player has already changed is kept when the species changes. The **Fill types and base stats** button under the fields overwrites them on purpose.

**Mega Evolution.** Every Pokémon with a Mega form gets a **Mega Evolution** panel on its card. It lists what the form needs, and each line turns green when met:

- the Pokémon is holding the right Mega Stone (typed in its **Held item** box),
- the trainer has a **Key Stone** in their inventory (the name "Key Stone", "Mega Bracelet", "Mega Ring" and the like all count),
- that Key Stone has not been used yet this battle (**once per battle for the whole trainer**),
- **you, the GM, have approved that Pokémon.**

When all four are met, the player taps **Mega Evolve**. The card gets a rainbow ring and a Mega sprite, the types, stat bonuses and ability switch to the Mega form, and the trainer's Key Stone shows as **spent**. **Revert to normal** goes back but does not recharge the Key Stone.

**Your approval.** Nothing can Mega Evolve until you mark it **Allowed**. Do that on the **GM Desk** (the Mega Evolution panel lists every Pokémon with a Mega form, by trainer) or on the Pokémon's own card. Players never see these switches. The approval is stored in `meta/mega`, which the existing rules already limit to you.

**Ending a battle.** **End battle** on the Pokémon page reverts that trainer's Mega forms and recharges their Key Stone. **Pokémon Center** and **Rest 8h** do the same. On the GM Desk, **End battle for everyone** does it for the whole table.

**Editing a Mega form.** **Edit details** on the panel lets you change the form's name, stone, types, ability and stat bonuses, or reset them to the official values. Once you edit a value, a later change of species leaves that Mega alone.

## Evolution

Once the new handbook data is imported (see above), every Pokémon whose species evolves in the PTA 3 Pokédex (477 species, 519 evolution links) gets an **Evolution** panel on its card. It lists what the book says it can become and the condition printed for each (level, stone, trade, time of day and so on).

**Your approval.** Evolving works like Mega Evolution: nothing happens until you allow it. Two ways:

- **Per Pokémon.** On the **GM Desk → Evolution** panel (or on the Pokémon's own card) switch a Pokémon to **Allowed**. If it has a branching line, such as Eevee, you can also pick which form it may become, or leave it open to all of them. Players never see these switches.
- **Everyone.** At the top of the Desk's Evolution panel, choose **Players may evolve freely** (the other choice is **I approve each one**). Players can then evolve any Pokémon whose line allows it, with no approval.

A per-Pokémon approval **closes itself** the moment that Pokémon evolves, so the next stage needs a new approval. You can always evolve a Pokémon yourself, and the GM's view of a card has a box for **any other species** with an **Evolve into it** button, for things the book does not cover (a regional form, a story evolution).

**What the player sees.** Tapping an evolution shows a preview before anything changes: the new types, the old and new stat blocks side by side, the passives and skills that change, and the moves. Then **Evolve** applies it.

- **Replaced:** types, base stats, HP, size and weight come from the new species.
- **Kept:** the nickname, held item, notes, nature, and the **Adj** boxes (the stat adjustments the player or you have entered).
- **HP:** the damage already taken is kept. A Pokémon that was at 10 HP below full is still 10 below full after evolving. A fainted Pokémon stays fainted.
- **Passives and skills:** the new species' list is used. If the player had changed the text of a passive that also exists on the new species, their version is kept. Passives and skills the player wrote themselves are kept, up to the limit of 8 passives.
- **Moves:** the Pokémon keeps its current moves, and the new species' moves fill any free slots up to the limit of 6. In the preview each move is a chip the player can switch on or off. If more than six are on, **Evolve** is disabled until some are switched off. **Use the handbook’s moves** instead picks only the new species' moves.
- **Evolution stones.** If the condition names a stone (Fire Stone, Thunder Stone and so on) and the trainer has it in the bag, one is used up.
- **Undo.** Right after evolving, the card offers **Undo evolution** (puts everything back exactly as it was) or **Keep it**.

**Stat passives and the Adj boxes.** The stats printed in the Pokédex already include the effect of passives such as Power Up (+1 Attack) or Mighty (+2 Attack), so the app does **not** add them again. Because of that, if a player adds, removes or changes one of those passives by hand, the shown stats do not move by themselves. The app notices and offers a note on the card, **Passives changed**, with the stat change the passive implies. **Add to Adj** applies it to the Adj boxes, and **Leave it** dismisses it. The same prompt appears after an evolution if the new species' passives differ from the old. Situational passives (such as Guts) are not part of the printed numbers and are never counted.

## Battle

**Table → Battle** runs a fight. Everyone sees the turn order, the round, and whose turn it is, and the page updates for everyone as you change it. The menu shows **LIVE** next to Battle while one is running.

**Setting up (GM).** Under **Who is fighting**, add a whole party, single Pokémon, and foes. Then tap **Roll initiative**. Two ways to decide the order, switchable any time:

- **Highest Speed first** (the default): each one's Speed, with ties settled by a hidden d20.
- **d20 + Speed**: each rolls a d20 and adds Speed.

**Next turn** moves on and counts the rounds. A Pokémon at 0 HP is marked **Down** and skipped. If someone's Speed changes mid-fight (a Speed ▲ is +5 Speed per step), **Re-sort by Speed** puts everyone back in order. On any row, **Acts now** jumps the turn there, ↑ and ↓ move it in the order, and **Remove from battle** (two taps) takes it out. Only the GM adds or removes Pokémon.

**Health, stages and status.** Open a row with **Details**. Players can do this for their own Pokémon, and you can for anyone. You can change HP with the −5 / −1 / +1 / +5 buttons or by typing an **Amount** and tapping **Damage** or **Heal**. HP is capped between 0 and the maximum. Under it are the status chips (Bound, Burned, Confused, Dazed, Disabled, Drowsy, Entranced, Frostbitten, Paralyzed, Poisoned, Toxified) and the **combat stages**: each of Atk, Def, SpAtk, SpDef and Spd goes from −3 to +3 and shows as ▲ or ▼. These are saved on the Pokémon's own card too (Pokémon page → Combat stages), so the two stay the same. Stages change rolls like this:

- Each Attack or Sp. Attack ▲ on the attacker adds **1 die** to the damage, and each ▼ removes one.
- Each Defense or Sp. Defense ▼ on the target adds 1 die, and each ▲ removes one.
- Speed ▲ and ▼ move Speed by 5 per step (for initiative and for Effect-move accuracy).

**End battle** (two taps) clears the order and every foe, and also does what **End battle** on the Pokémon page does for each trainer: Mega forms revert, Key Stones recharge, and stages reset to zero.

### Foes the players cannot see

A foe has its own sheet (species, types, HP, stats, moves, passives, your notes). It is filled in from the handbook data when the species is listed, otherwise it starts from basic numbers (you can edit every field). Add several of the same species at once with **How many** (up to 8).

**The sheet is stored in `gm/battle`, a document that Firestore's rules let only you read.** A player's browser never receives it, so there is nothing hidden "behind" the screen to find. What the table sees is a separate, smaller document (`meta/battle`) that holds only what you have chosen to show:

- By default a foe is just **Foe A**, **Foe B**… with a question-mark picture, **Types unknown**, and **Health hidden**.
- Open the foe and use **GM only · what the players see**: tick **Name**, **Picture**, **Types**, and **Status and stages** as you like, and set **Health** to **Hidden**, **Bar only** (a bar with no numbers), or **Numbers**. **Show everything** and **Hide everything** do the lot at once. **Name while hidden** lets you rename "Foe A" to something like "Shadow in the grass". A line under the controls spells out exactly what players now see.
- A foe's initiative number and Speed are never shared. Players just see where it stands in the order.
- Your **Notes** on a foe are yours only.
- A foe at 0 HP shows as **Down** to everyone, even if its health is hidden. (Otherwise the order would stall with no reason given.)

**Moves and rolling for a foe.** Each move on the sheet has **Roll attack** (accuracy and damage) and **Damage only**. Pick a **Target** among the Pokémon in the fight first, and the roll compares against that Pokémon's Defense and types. Typing a move's name into an empty row fills in the rest from the handbook. The table log shows a foe's roll as **totals only** (accuracy 14, hit, damage 21), never its dice or its stats. Tick **Roll in secret** to keep a roll off the shared log.

**Caught.** On a foe's sheet, pick a trainer under **Caught by** and tap **Give to trainer**: its sheet and current HP are copied into that trainer's party (or box if the party is full) and it leaves the fight.

## Double HP

Every Pokémon on the table has **double the handbook's HP**. The number lives in **GM Desk → Pokémon HP** as the **HP multiplier** (2 by default; set it to 1 for the book's own numbers, or up to 5).

**What uses it.** A Pokémon filled in from the handbook, a Pokémon that evolves, a wild foe, a Pokémon added to an NPC's team and the HP tile on the Pokédex all use the multiplier. The Pokédex shows the doubled number with the book's number beside it (for example 72, "book 36"). An alpha foe is still twice its normal HP, so an alpha Pokémon has four times the book's HP at ×2.

**The Pokémon that are already on the site (once, as the GM).** Sheets filled in before this update still have the book's HP. Open **GM Desk → Pokémon HP**. If any Pokémon are at a different multiplier from the table's, the panel lists them and offers **Set all … to ×2 HP**. One press changes the current HP and the maximum HP of every player's Pokémon, every Pokémon on an NPC's team and every foe in the battle. Damage already taken stays in proportion (12 of 24 becomes 24 of 48), a fainted Pokémon stays at 0, and a blank sheet that was never filled in is left alone. Do this once, straight after you update the files; the button disappears when everything matches. Each Pokémon remembers the multiplier it was set up at, so pressing it again, or changing the number later and pressing it again, never doubles a Pokémon twice.

**Hand-typed HP.** If a player typed their own HP number, it is scaled with the rest. HP that you or a player type in after that is not changed again.

**Nothing new in the database rules.** The multiplier is saved with the table settings (`meta/table`), and each Pokémon's mark is one more field on its own sheet.

## Weather and the Today bar

Under the title, every player sees a strip with the **time of day, the weather, the season** and, at night, the **moon**. Low tide and festival week appear on it when they apply. The screen shows it too: a sun glow by day, a starry sky and the moon phase at night, rain, storms with lightning, snow, blizzards, fog and wind. The effects never block a tap or a click, they pause when the tab is hidden, and each person can switch them off for themselves with **Effects: on/off** on the strip (the choice is remembered on that device). People who ask their device for reduced motion get a still picture instead.

**Changing it (GM).** Tap **Change** on the strip. Pick the time of day, weather, season, moon and tide, and toggle **Festival week**. **Next time of day** steps dawn, day, dusk, night and wraps around. **Roll the weather** picks real weather for the current season (Sinnoh is cool and wet, with a long snowy winter in the north). The change shows up for everyone within a second or two.

*Where it is kept:* in one small document, `meta/conditions`, which every member can read and only you can write. No rules change.

## Wild encounters

Each place on the map has a **table of the Pokémon that turn up there**, and the odds follow the Today bar. Rolling gives one encounter, a horde, a swarm, or (where you can fish) a catch, and you can drop the result straight into the battle as foes.

**The data.** The update comes with `sinnoh-encounter-data.json`: a table for every place on the map (106 of them, plus a second table for Mt. Coronet Pass and for Fuego Ironworks). Each Pokémon has its chance, how many come at once, whether it travels in a herd or pack, whether it can come as a swarm, its chance of an alpha, its **PTA book rarity** (● Common, ◆ Uncommon, ★ Rare, from the Pokédex book), and a note. Each table also has the conditions that change it: night, dusk, rain, storm, blizzard, a season, a new moon, low tide, festival week, and situations you switch on by hand (a zone, an amber flag at a ski slope, a ferry day, the hidden Feebas Pools). Tables for places the Campaign Bible gave no list for were **drafted from the nearest places** and carry a red **Draft: check it** tag.

**Importing it (GM).** This file is big, so it does not go in the public site. Sign in as the GM, open **GM Desk → Encounter data**, tap **Import encounter data** and choose `sinnoh-encounter-data.json`. Pick the mode first: **Only places without a table** (the default; a table you wrote yourself is kept), **Update wishes in existing tables** or **Replace every table**. Your GM notes on each place are always kept. **Update wishes in existing tables** is the one to use after an update brings new wished Pokémon (see below): a place that has a table gets the wished Pokémon it lacks, and its wish marks and reasons are brought in line with the file (a wish the file no longer has is removed, and a level that changed is updated), and the chances, notes and conditions you set are left alone (the chances share themselves out to 100% on their own). Places without a table get the whole table, and running it twice changes nothing the second time. Everything goes into your private GM notes (`gm/place_…`); the players never receive it. **Download tables** saves your tables back to a file as a backup, and **Rarity sheet (CSV)** saves a spreadsheet of every Pokémon in every place with its PTA book rarity, usual chance, group size, alpha chance and who wants it, for your own reference.

**The place page (GM).** Open a place from the **Map** page and scroll to **Wild encounters**. You see the Danger, the conditions in effect, and every Pokémon with its chance **right now** (and its usual chance when the conditions have changed it), a **local rarity** worked out from that chance (Abundant 15% or more, Common 8%, Uncommon 4%, Rare 2%, Very rare under 2%), and the PTA book rarity beside it. The two are different on purpose: the book rarity is the PTA books' idea of the Pokémon, the local rarity is how likely it is in this place at this moment. **Situations here** are chips you switch on by hand; one that also needs a time or weather (like the Weavile Ledges, which need night) says so and waits. Where a player's character wants something, it is marked (for example **Implala really wants this**, or **Implala wants an alpha**); the name is set in the edit panel.

**Two wish lists.** The tables can track **two players' wishes** at once. Each has a name (set in the edit panel, "Name for the player you track" and "Name for a second player") and its own colour: purple for the first, green for the second. In the edit panel each row has a **Wanted by** choice for each player (Interested, Really wants, Wants an alpha) and, once a player wants it, a **Why** box for a reason in your own words ("Farm Pokémon", "Dead berry tree vibes"). The mark shows on the row (the reason is its tooltip), on a roll's result together with the reason, and beside the visitors from other regions, so a wished visitor shows up when it is rolled. The rarity sheet says who wants what and why. **GM Desk → Encounter data → Wished Pokémon** lists, for each player, every Pokémon they want and the places where it turns up, with its usual chance there. A Pokémon from outside Sinnoh is marked ⟡ and given a small chance in the places that fit it (farms, orchards, meadows, forests, marshes), so it is a find; the rarest are Very rare, under 2%.

**Catch calculator (Game Master only).** **GM Desk → Catch calculator** and the **Who is fighting** panel on the Battle page hold the same calculator; players never see either. It follows the PTA 3.5 rules: you roll a d100 and add the ball's modifier, and the Pokémon is caught if the total is under the capture rate. The rate is the base for the family's rarity and stage, plus the best HP bonus, the start-of-fight modifier and the best status bonus, plus anything you add by hand. Alpha, Totem and Titan Pokémon count as full HP and are refused by anything but a Master Ball unless they are at half HP or lower (Titans never). It shows the chance, the exact d100 needed, and a line-by-line sum. **Look up from the encounter tables** takes the rarity from the tables you imported; on the Battle page **Use a foe** fills HP, status and the alpha mark from a foe, and each foe's sheet has a one-line catch chance with an **Open in calculator** button. Balls that depend on a condition count +10 when you leave the box unticked; a custom ball modifier replaces the ball. The roll button is private and nothing is saved.

**Rolling.**

- **Roll an encounter** picks a Pokémon from the odds right now and how many (its Min to Max). A reduced encounter rate (a blizzard halves it) or a "nothing happens" range (the new-moon night on Fullmoon Island) can turn up **Nothing turns up**.
- **Roll a horde** is the GM Guide's number of wild Pokémon per player: Easy 0–1, Normal 1–2, Hard 2–3, Dangerous 3–4, for each player. The place's **Danger** picks the difficulty (1–2 Easy, 3 Normal, 4 Hard, 5 Dangerous); the **Players** box and the **Horde difficulty** box above the buttons override it. A horde is never more than 12. It is built from groups of the place's Pokémon, so a herd arrives as a herd.
- **Roll a swarm** is 3–6 of one kind, for the Pokémon marked as swarming.
- **Cast a line** appears when you switch on a fishing situation and rolls what bites. Some places forbid it (the Safari Zone is catch-and-release) and say so.
- A roll can be an **out-of-region visitor** (the chance is shown under the table); it rolls on the place's visitor list and tells you where it came from and why it is here. The **Once per campaign** box holds the place's single big sighting, with **Mark as used**.

**Alphas.** A group of a herd or pack species can have an alpha: no chance at Danger 1, 3% at Danger 2, 6% at 3, 10% at 4 and 15% at 5, higher for the named ones (Route 217's Weavile pack, Route 212's Tauros herd leader, Route 233's Heracross near the honey lines, the Larvitar "mother" in Mt. Coronet Pass, the Numel herd on Mt. Stark). The result shows an **ALPHA** tag, and **Make one an alpha** adds or removes it by hand. When it goes into the battle it becomes one foe with the GM Guide's alpha package: HP doubled, +5 Attack and +5 Special Attack, its better defense raised to 15 (change the **Adj** boxes if you prefer the other), the **Wild Alpha Aura** (Alpha Beam, Alpha Impact, Alpha Restoration), **Alpha Tenacity** and **Wild Might**. Players see it as "Foe A" until you reveal it; you see an **Alpha** tag. When you give a caught alpha to a trainer with **Give to trainer** it loses the aura and the doubled HP and gains the stat passive **Alpha** (+1 Attack or Special Attack and +1 Defense or Special Defense, chosen once on its sheet). If it ends up with four stat passives, one must go.

**Editing a table.** Tap **Edit table**. Every row has its Weight (a weight of 30 out of about 100 is 30%; 0 means it only appears when a condition adds it), Min, Max, Alpha %, Book rarity, who wants it, Herd and Swarm. Under it are the conditions: each has a name, whether you switch it on by hand, when it applies (time, weather, season, moon, tide, festival week; everything named must match), and what it changes, one per line: `Pikachu +8`, `Pikachu =10`, `Pikachu x2`, `Pikachu > Raichu, Pichu` (becomes), `Swinub / Snover -15` (shared between them), `* -10` (shared by the rest), `* each -2`. The odds are always scaled to add up to 100%.

**On the Battle page.** The **Who is fighting** panel (GM only) has a **Wild encounter** box under **Add a foe**. Pick a place and tap **Roll and add**, **Horde** or **Swarm**, and the result goes straight in.

**What the foes look like.** They are ordinary foes with full sheets (HP, stats, moves and passives from the handbook data), so everything else on the Battle page works on them. They start **hidden**, like every foe, named "Foe A", "Foe B" and so on, and the note on each sheet says where it came from (**Wild encounter at Route 201**).

*Where it is kept:* a place's table is stored in the place's GM document (`gm/place_…`, next to the GM notes), which Firestore's rules let only you read. A player's browser never receives it, and the public battle never mentions where a foe came from. No rules change is needed.

## Shops

The **Shop** page (in the Table section of the menu) lets players spend their credits (P). You build as many shops as you like, put each one on a place on the map, and give it its own shelves, prices and limited stock.

**What players do.** They pick a shop, optionally search by name or effect or filter by kind, type how many they want (the box beside **Buy**; it stops at what is left and at 99) and tap **Buy**. The credits come off their trainer sheet, the items are added to their bag (a stack they already have just grows), and the sale is written to a short list of their recent purchases at the bottom of the page. A price that is more than they have shows in red, and the shop will not sell what they cannot afford. **There is no selling back.** A sold-out item sinks to the bottom and says **Sold out**.

**Building a shop (GM).** Open **Shop → Edit shops**.
- **Make the shop.** Give it a name, choose **Start with** (an empty shop, or a ready-made shelf: *Mart in a Pokémon Center*, *Poké Mart*, *Department store*, *Specialty shop*), and set **Stock of each** (a number, or leave it blank for unlimited). Up to 30 shops, 250 items each.
- **Where it is.** Choose a place from the map list. A shop with no place shows as *Travelling*.
- **Stock the shelves.** Type an item from the handbook and its price and description fill in: the list holds **436 goods with the prices printed in the Players Handbook and the second handbook** (balls, medicine, berries, held items, stones, TMs, vitamins, packs and kits, clothing and armor, tech, camping gear and general goods). Anything else you type becomes a custom item that you price yourself. Or pick a kind under **Or add a whole group** to add every priced item in it at once. A few things have no printed price (a Master Ball, for example); they show **Needs a price** and stay off the shelf until you give them one.
- **Edit anything.** Every row has editable name, price, stock, kind and description, arrows to reorder, and × to remove. Under each row you can see how many have **sold** and how many are **left**.
- **Open and close.** **Open shop / Close shop** on the list, on the shop's own editor, or on its place page. Players see only open shops. Once the party has reached the shop's place, a closed shop still shows there with a **Closed** sign and your note, but no shelves.
- **Hide items.** Tick **Hidden** on an item and players never see it, though it stays in your editor. Untick it to put it on sale.
- **Wait for a town.** Under **On sale once the party reaches**, choose a place. The item stays off the shelf until you mark that place as reached. Mark places under **Edit shops → Where the party has been**, or tick **The party has reached …** on the place's own page on the Map (a **Shops and the party** panel there also lists the shops in that place with Open/Close). Unticking a place takes its items off sale again.
- **A note players see.** A line such as "Back in ten minutes" appears on the open shop.
- **Delete the shop.** Two taps. Purchases already made stay in the players' logs.

**Limited stock.** The count left is what you set minus what the players have bought, and every player sees the same number. Editing the stock changes the count immediately (setting it to 10 after 4 sold leaves 6). Deleting a trainer returns that trainer's purchases to the shelf.

**The purchase log (GM).** **Shop → Purchase log** lists every sale, newest first, with the time, who bought, how many, the price each, the shop and the total, a running total of what is shown, and filters for shop and trainer. A sale you made with **Sell to** says *sold by the GM*. Each sheet keeps its last 300 purchases, which is the history the log is built from.

**Selling as the GM.** On the **Shop floor** you also get **Sell to**, a trainer picker. Buying then charges that trainer and puts the goods in that trainer's bag, which is handy for a player who is not at the table.

**Limits worth knowing.**
- *Two people buying the last one at the same moment* can both succeed, because there is no central counter. The log then shows a yellow note ("Sold more than the stock") and the item row says **Sold N too many**; fix it on the players' sheets or raise the stock.
- *This is bookkeeping, not an anti-cheat lock.* A player can edit their own credits and bag on their own sheet (as they always could), so a determined player could skip the shop. What the shop does protect is what players are shown: hidden items, items waiting for a place, the shelves of a closed shop and items with no price never reach their browsers.
- Prices are whole numbers of P. A shop document can hold roughly 800 KB of definitions; the app warns before it is full.

*Where it is kept:* your full shops (every price, stock number, hidden and locked item) are in `gm/shops`, which Firestore's rules let only you read. What the players see, plus the list of places the party has reached, is a copy in `meta/shops`, which only you can write; your browser refreshes that copy the moment you change a shop, so the players' shelves follow your edits right away (you need to make the change from your own signed-in page, which is the only place shops can be edited). A purchase changes only the buyer's own trainer sheet (credits, bag, a count of what they bought and a purchase record), which the rules already allow. No new import and no rules change are needed.

## Battle map

On the **Battle** page, the **Turn order | Map** switch above the battle opens a map of the fight: a picture or a blank grid, with a token for every Pokémon and foe in the battle. Players see the switch only while you are showing a map.

**Making a map (GM).** Tap **Map**, then **Upload a picture** (a photo or drawing of the area, shrunk to at most 1600 pixels on its longest side) or **Use a blank grid** (columns and rows, 4 to 80 each). Nothing is shown to the players yet. The settings stay open so you can finish setting up.

- **Lining the grid up with the picture.** A new picture starts with 24 squares across. If the picture has its own printed squares, type **Squares across** and tap **Set**, or tap **Mark one square** and then tap two opposite corners of one square on the map. Fine-tune with **Square size (pixels)** and **Offset across / down**. **Show the grid lines** can be unticked.
- A new map (or a new picture) puts everyone back in the **Not on the map yet** list, because squares on the old map mean nothing on the new one.

**Putting tokens down.** Everyone in the battle has a token: the Pokémon standing on a colored base (blue for the party, red for foes), a health bar, a status tag when there is one, and a glowing gold base under whoever's turn it is. Tiny, Small and Medium Pokémon cover one square, Large 2 × 2, Huge 3 × 3 and Gigantic 4 × 4 (a foe's size comes from the handbook, a Pokémon's from its **Size** field).

- Anyone not yet on the map waits under **Not on the map yet**. Tap a name, then tap a square.
- To move a token: **drag it** (it snaps to a square when you let go, and a small tag shows how many squares it has moved), or **tap it and then tap a square**, or use the arrow buttons under the map, or focus it and use the **arrow keys** (hold Shift for three squares). A token cannot be put partly off the map.
- Tap a token to see its name, health, types and status under the map. **Open details** goes to its row in the turn order. **Take off the map** puts it back in the waiting list.
- A token's name shows when it is selected or when it is its turn; hold the pointer over any token to see it.

**Who can move what.** A player moves only their own Pokémon (where it stands is saved on that Pokémon's own sheet, so they do not need you). You move everything, including other players' Pokémon and all foes.

**Walls stop tokens.** Once a map has **Wall** squares (see Terrain below), a token cannot be moved onto or through one. Dragging, tapping a square, the arrow buttons and the arrow keys all walk the token one square at a time and stop it in front of the first wall, and the note at the top right of the page says "A wall stopped it" (or "A wall is in the way" if it could not move at all). While you drag, the token follows your finger square by square, so you can steer it round the end of a wall; if your finger goes behind a wall, the token waits at the wall (its tag says "wall") until your finger comes back to somewhere it can reach. A token cannot squeeze diagonally between two walls that touch at a corner, but it can brush past the corner of a single wall. A large token needs room for its whole body: a Gigantic foe stops when any of its 16 squares would touch a wall. Tokens do not block each other, only walls do. A token that is already standing on a wall (you painted one under it) can always step out. **GM:** hold **Shift** while dragging, or tap a square with Shift held, to move a token through a wall; or untick **Walls stop tokens from moving onto or through them** in **Settings** to turn the stopping off for the whole map. Players can do neither, and a player is stopped only by walls she can see: if you keep the terrain from the players (**Show painted terrain to the players** off), her tokens move freely and you move them back yourself. **Put them there** (formations) leaves a token where it is if its saved square is now a wall, and says so.

**Ruler.** Tap **Ruler**, then drag across the map to see the distance in squares, a diagonal step counting as one. Anyone can use it. While the ruler, range shapes, paint terrain, hazards or fog of war is on, the map does not scroll under your finger, so tap the tool again to move around. Only one tool is on at a time.

**Range shapes.** Tap **Range shapes** (under the header), pick a **Burst**, **Cone**, **Line** or **Blast**, set its size with **−** and **+** (one square is 5 ft, and the size is shown in feet as well), then put it on the map. The list under the map says who is in it.

- **Burst:** everything within that many squares of the square you tap, so it is a square block, with a diagonal step counting as one square like the ruler (up to 10). **Blast:** a square area, that many squares on a side, centred on the square you tap, or as near the centre as a blast with an even width can be (up to 10). **Cone** (up to 20 long): starts beside the square where you press and fans out, as wide as it is long (1, 3, 3, 5, 5, 7… squares wide). **Line** (up to 20 long): a straight line out from that square, 1 to 5 squares wide (draw a beam with a width of one and a wave with a wider line).
- For a cone or a line, **press where it starts and drag the way it should point**: it snaps to one of eight directions and the note under the buttons shows what it covers as you go. A plain tap uses the direction pad instead. A burst or blast follows your finger and lands where you let go. **Start from** puts a shape on the token you have selected.
- Shapes are clipped at the edge of the map. **Walls stop them too**: a square is covered only if a straight line from the shape's starting square reaches it without crossing a Wall (a wall square itself is not covered, and the line cannot slip diagonally between two walls that touch at a corner). A cone fired at a wall therefore has a shadow behind it, and a burst beside a wall does not reach the other side. The list under the map says "Cut short by walls" and leaves out anyone shielded. Each shape can ignore walls: untick **Walls stop new shapes** (it appears once the map has a wall) before you place it. Cover and other terrain do not affect shapes: judge those yourself.
- Up to six shapes can be on the map; adding another drops the oldest. **Remove** takes one away; **Remove all** clears the lot.
- **Players** draw shapes too, but theirs exist only on their own screen: nothing is saved, and their list never names a foe you are hiding. **GM:** your shapes are saved with the map, so a reload does not lose them. They are private until you tap **Show to players** on one (the map must be shown for them to see it); a shared shape is dashed, and the list marks it "From the GM" for them, without Remove. **End battle** clears your shapes along with the tokens.

**Terrain (GM).** Tap **Paint terrain**, pick **Water**, **Rough ground**, **Wall**, **Hazard**, **Cover** or **Erase** and a brush of 1 × 1, 2 × 2 or 3 × 3, then drag across the map. Each kind has its own pattern, not only a colour, and a key under the map lists what is on it. A token standing on terrain says so under the map. **Wall** is the one kind the app acts on: it stops attack shapes and tokens (see **Walls stop tokens** above and **Range shapes**); a wall is the whole square, not an edge between squares. **Clear all terrain** takes two taps. **Water** and **Rough ground** cost movement (Update 75: see **Movement and skills** below). The app does not apply damage or other effects for **Hazard** or **Cover**: their pattern is a reminder, and the rules are yours (for Spikes and the like, use the **Hazards** tool instead). **Show painted terrain to the players** (in **Settings**, on by default) controls whether the table sees it; with it off they see none, and you still do.

**Fog of war (GM).** Tick **Cover the map** under **Fog of war** in **Settings** (or open the **Fog of war** tool and tap **Turn fog of war on**) and the map starts covered for the players: solid black where nothing has been seen, a lighter shade where it was seen earlier but is out of sight now, and clear where they can see right now. You still see everything, with the covered squares hatched and a note under the map. Squares open up in two ways, and you can use either or both:

- **What the Pokémon can see.** With **The players' Pokémon uncover what they can see as they move** on (the default), every Pokémon of the party that is on the map and not fainted sees a number of squares around it (**Sight range**, 6 by default, up to 30; a Large or bigger Pokémon sees a little further). With **Walls block sight** on (also the default) a wall can be seen but not what is behind it, using the same straight-line rule as shapes. Squares a Pokémon has seen stay on the map, dimmed, after it moves on, so the party's map fills in as they explore.
- **By hand.** Open the **Fog of war** tool and drag across the map with **Uncover** (the squares are open for good), **Cover** (hidden, even from a Pokémon standing next to them: a dark room, say) or **Undo** (back to normal: hidden until a Pokémon sees it). Brushes are 1 × 1, 2 × 2 or 3 × 3. **Uncover everything** opens the lot; **Cover everything again** (two taps) wipes what has been seen and what you set by hand, and sight starts again from where the Pokémon stand.

What the fog hides from the players: a foe you have shown stays out of their copy of the map while it is in covered or only-seen-earlier squares, and appears when it is in view (its card tells you "In the fog: players cannot see it"); a marker or a wall in a covered square is not sent either (dim squares count as seen, so a marker there still shows). The players' Pokémon are always visible to the party. Shapes you share are drawn above the fog, because you chose to share them.

*Two limits.* The fog is a **cover over the picture**: the picture file is still sent to the players' devices (so a secret drawn into the picture is not protected: crop it out before you upload), but nothing else in a covered square is. And the table's copy is worked out on **your** device, so a player moving her Pokémon uncovers new squares only while your page is open (it catches up a moment after you open it or the Pokémon moves again).

**Markers (GM).** Tap **Add markers**, pick a kind (**Note**, **Trap**, **Item**, **Exit**, **Objective**, **Start**), type an optional note, then tap a square. A new marker is **hidden**: you see it dashed, the players do not. Select it to change its note or kind, **Show to players** or **Hide from players**, or **Delete marker**. Drag a marker (or use the arrow keys on it) to move it. Players tap a shown marker to read its kind and note. A map holds up to 40.

**Formations (GM).** In **Settings**, name a formation and tap **Save where everyone stands**; later, **Put them there** moves everyone back. Allies are matched by Pokémon, foes by their letter (Foe A, Foe B…), and a saved foe keeps whether it was shown. Anyone in the battle who is not in the formation stays where they are. A map keeps up to eight; formations belong to the map and travel with it into the library.

**Saved maps (GM).** In **Settings**, **Save to the library** keeps the current map with its picture, grid, terrain, terrain stages, markers, formations, fog settings (including the squares you uncovered or covered by hand, but not the ones your players' Pokémon had seen), light and the look of a blank grid, under a name you choose (a name you have used already is replaced). **Use this map** puts a saved map in place of the current one (it asks for a second tap, because the current map's terrain and markers are replaced; save it first if you want to keep it). A map you bring back starts hidden from the players, with nobody on it, no shapes and no hazards. The library holds six maps. It is yours alone: it lives in `config/`, next to the table code.

**Movement and skills (Update 75).** Select a token you may move and the blue squares show where it can get to this turn, with its movement in squares (a Pokémon moves 5 ft per point of Speed; a trainer 30 ft; **Dash** adds 30 ft). What the ground costs depends on its skills, which the map reads from the Pokémon's **Skills** on its sheet (or a foe's species):

- **Rough ground** costs two squares a step. **Water** costs two squares a step for anyone who cannot swim, trainers included.
- **Swimmer:** water costs nothing extra. **Flight** or **Hover:** neither water nor rough ground costs anything extra. **Flopper:** dry land costs two squares a step ("treats dry land as special terrain"). **Sinker:** it cannot go into water at all, so its blue squares stop at the edge (if you or a player put it in anyway, the map says it cannot swim).
- **Swift Swim** counts in water as well as in rain, as the 3.5 handbook says.
- A line under the token says what its skills do, for example "Flopper: dry land costs two squares".

**Movement per turn.** On a token's own turn (the one with the gold ring), every move it makes is counted against its movement: the details under the map say "This turn: moved 4 of 8 squares (4 left)", the turn bar says it too, the blue squares shrink to what is left, and the tag on a token you drag shows the running total. A move costs the cheapest way round, so a token that went the long way is not charged for it. Going over is allowed (you may have a reason), but it turns red and the map says by how much. The count starts again on the next turn, and moving a token when it is not its turn (tidying up between turns) is not counted. Its movement for the turn is fixed where it stood when it first moved, so Swift Swim in water counts from the start of the turn. **GM:** **Reset the count** under a token clears it, and a move with **Shift** held is not counted.

**Riders and mounts.** A trainer standing next to a Large or bigger Pokémon can climb on: select the trainer and tap **Ride** (a Large Pokémon carries one rider, a Huge one three, a Gigantic one four). A rider is drawn as a small picture on the Pokémon's corner and goes wherever it goes; the Pokémon's details say who it is carrying. **Get off** puts the rider on the first free square beside it (dry land first). A player can ride any of the party's Pokémon; you can put any trainer, NPC trainers included, on any Large or bigger Pokémon, foes too, from anywhere. An NPC trainer riding a foe is shown to the table only while that foe is. A rider cannot be dragged off: they get off first (you can also just tap a square to move them off).

**Hazards (GM).** Tap **Hazards**, pick **Spikes**, **Toxic Spikes**, **Sticky Web** or **Stealth Rock**, and whether it was **Set by the party** or **Set by the foes**, then drag across the map (Stealth Rock goes down one rock per tap). The handbook's text for the move is shown with it. A range shape can become a hazard too: under each of your shapes, **Turn it into** Spikes, Toxic Spikes, Sticky Web or **Rough ground (Earthquake)**, and **Make it** (handy for Toxic Spikes over a Blast area or Sticky Web over a Burst). The squares show the hazard's pattern with a blue dashed edge if the party set it and a red one if the foes did, and the key under the map lists them.

- **When they go off.** A hazard hurts only the side that did not set it, and only on that side's own turn (the handbook: "Enemies who move through or onto the Hazard on their turn"): Spikes, Toxic Spikes and Sticky Web when a token moves through or onto them, Stealth Rock when a token moves next to a rock. **Sticky Web** stops the token on the web square. Pokémon with **Flight** or **Hover** pass over all but Stealth Rock, as in the games. Moves you make with **Shift** held set nothing off.
- **What happens then.** The map says what went off, and the token's details list each one with its text and a button: **Roll 2d8 damage** (Spikes, Stealth Rock; it goes in the roll log), **Make it Poisoned** / **Make it Toxified** (Toxic Spikes), **Speed ▼** (Sticky Web), and, for you, **Break the rock** to remove a Stealth Rock. The turn bar says "set off Spikes" too. A player can use the buttons for their own Pokémon.
- **Show hazards to the players** (in the tool, on by default). Hazards in covered squares are never sent. **Clear all hazards** takes two taps, and ending the battle clears them.

**Light (Update 76).** In **Settings**, **Light** is **Bright** (as before), **Dim**, **Dark** or **Follow the time of day** (night is dim). Darkness works through fog of war, so choosing Dim or Dark turns the fog on. In the dim the players' sight range is halved; in the dark a trainer or Pokémon sees only the squares next to it, plus anything lit and in sight. Light comes from Pokémon with **Glow** (4 squares round them) or **Firestarter** (3), whichever side they are on (so a glowing foe gives itself away), from **Lamp** markers (4 squares, or what you set when you select the lamp; a hidden lamp still gives light), and, if you tick **Each trainer carries a light**, from every trainer (2). Walls stop light. The lights glow softly on the map; you see the dark as a tint.

**Terrain stages (GM).** Under **Paint terrain**, **Terrain stages** saves the terrain painted on the map under a name (up to eight), so you can switch between versions in the middle of a fight: the water rising step by step, a bridge before and after it falls. **Use this stage** puts that terrain on the map; a quick button by the tools (for example "Water step 2 → Water step 3 ▸") goes to the next one. If you paint over a stage, the list says so and offers **Save the painted terrain into** it. Walls change with the stage, so a token can end up on a wall; it can always step off.

**The look of a blank grid.** In **Settings**, a blank grid can look like **Grass**, **Forest floor**, **Marsh**, **Sand**, **Snow**, **Water**, **Cave**, **Paving stones**, **Wooden floor** or a **Gym floor** (with its battle lines and centre circle). Pick it before **Use a blank grid** (the new grid is named after it) or change it any time. It is drawn by the page, so there is nothing to upload, and the players see it.

**Undo (GM).** **Undo** (by the Ruler, or **Ctrl+Z** / **⌘Z** while the map is on screen and you are not typing) takes back your last change to the map: moving, placing or taking off a token (theirs or yours), riding, a paint stroke, clearing terrain, a hazard, a shape turned into a hazard, a marker, the fog brush, a stage switch, a formation, a reset count. It remembers your last 30, on that device, until you reload the page; its tooltip says what it will undo. A player moving their own Pokémon is theirs to undo by moving it back.

**Zoom.** **Fit**, **2×**, **3×** and **4×**. On a phone, drag on an empty part of the map to scroll it. Dragging a token you may move carries the token instead.

**What the table sees.** The map is private until you tap **Show the map to the players** (in **Settings**). Foes start **hidden**: you see them with a dashed outline and a "hidden" tag, the players do not see them at all. Select a foe and tap **Show to players** to put it on their map, or use **Show all foes** / **Hide all foes**. A shown foe appears as whatever the battle already shows of it (a question mark and "Foe A" until you show its picture and name), and its square and size are all the map adds. Moving a shown foe moves it for everyone within a second or two. **Hide the map from the players** takes the whole map, and everyone's tokens, off their screens.

*Where it is kept:* your working copy (the picture, the grid, the terrain, every marker, your shapes and formations, where every foe stands and which are shown) is in `gm/bmap` and `gm/bmi_…`, which Firestore's rules let only you read, so a hidden foe's square or a hidden marker's note is never on a player's device. When you show the map, the table's copy is a small document, `meta/bmap`, with the grid, the terrain (if you chose to share it, and without the walls in covered squares), whether walls stop tokens, which squares are in view if fog of war is on, only the markers and shapes you showed (a shape that walls cut short is sent as the squares it covers, so it looks the same to a player who cannot see the walls), and only the foes you showed, plus the picture in `mapimg/bm_…`. The library of saved maps is in `config/bsc_…` (settings) and `config/bsi_…_…` (pictures), which only you can read. Hiding the map deletes the picture copy again. Where a Pokémon stands is a `bpos` field on its own sheet.

**Ending.** **End battle** takes every token off the map; the map stays for next time. **Clear every token** does the same without ending the battle. **Remove the map** (two taps) deletes it and its picture.

**Good to know.**

- Showing the map sends the **whole picture** to the players, even with fog of war on: the fog is a cover, not a cut. If part of the picture is a secret, crop it before you upload it. (Terrain, markers and foes you keep hidden, or that are in covered squares, are not on their devices; a secret drawn into the picture itself is.)
- Token pictures are the same Pokémon sprites as elsewhere, so they need the internet to appear; a letter or question mark shows meanwhile.
- One map at a time. Two people dragging the same token at once: the last drop wins.
- Squares are counted for you, walls stop shapes and tokens, water and rough ground cost movement by a token's skills, and hazards say when they go off, but cover, painted Hazard squares, doors and real line of sight are not applied: you judge those. A wall is a whole square, and "line of effect" is a straight line between square centres, so a corner case may need your ruling. The terrain, markers and shapes are there to show everyone what you decided.
- **Download my backup** includes the map's settings, terrain, markers and foe positions for the GM, but not the picture or the library. Keep the original picture files.

## Style moves (Update 35)

PTA 3.5 splits the old "Effect" moves in two: **Effect** moves, and **Style** moves, which have a type but never roll to hit or deal damage. The site now has a fourth move **Kind**, *Style*, next to Physical, Special and Effect.

- A Style move has a gold bar down its left edge and a **Style** tag under it, on Pokémon sheets and on foes in the Battle page.
- It has **no Roll button**. In the maths it counts like an Effect move.
- If a Pokémon has more than one Style on its sheet, the tag adds a short note that a Pokémon normally has one (a Pokémon with Lucky Charm is exempt).
- The Kind drop-down on any move, for players, foes and NPC trainers, now includes Style.

**Handbook data, version 5.** The 3.5 draft Pokédex and Mega file replace the 3.0 stats and moves. Import the new `pta-handbook-data.json` in **GM Desk → Handbook data → Import handbook data** (do not upload it to GitHub). It sets each handbook move's kind to Physical, Special, Effect or Style. Moves you already have on sheets keep the kind they were saved with; use the Kind drop-down to change one, or delete the move and type its name again to fill it from the handbook.

No new database rules are needed.

## Trainer sheet sections (Update 34)

Under the ID card, the **Trainer** page now has a row of section buttons: **Stats & skills**, **Features**, **Bag**, **Badges & ribbons**, **Profile** and **All**.

- **On a phone** the sheet opens on Stats & skills and shows one section at a time, so there is far less scrolling. The row slides sideways if it does not fit.
- **On a wide screen** it opens on **All**, which shows every panel as before. You can still pick one section if you prefer.
- **Profile** holds the name, class, hometown and the other identity fields, and the Delete this trainer panel (which also shows under All).
- Your choice is remembered only until you reload. Nothing is saved and nothing about the rules changed.

## Moving and zooming trainer and people pictures (Update 33)

The picture on a **Trainer** sheet and on a person in **People** now has the same frame as an NPC's: **drag** the picture to move it, use the **Zoom** slider to zoom in, or click the picture and use the **arrow keys** (hold Shift for bigger steps). **Reset frame** centres it again, and **View full picture** opens the whole thing.

- The photo is now kept whole (up to 640 pixels, in its own shape) instead of being cut to a portrait when you upload it, so you can choose which part shows. The frame you set is what shows on the sheet card, the Overview ID card and the People list. The enlarged view always shows the whole picture.
- A new main photo (an upload, **Use as main**, or the next one after a removal) starts centred at normal size.
- Only the trainer's owner and the GM can move a trainer's picture; anyone at the table can move a person's, as with the rest of that card. Everyone else sees the framed result.
- Pictures uploaded before this update were already cut to a portrait, so they show as before and can still be zoomed and moved a little. Upload them again to choose a different crop.
- Nothing about the rules changed in this update.

## Sharper pictures (Update 32)

Pictures used to look soft when enlarged, because the only copy was the small one kept on the card (a few dozen kilobytes, so a record never grows too big). Now each upload keeps **two** copies: the small one for cards, thumbnails and the strip, and a sharper one (up to 1600 pixels on the long side, and not cropped) used only in the enlarged view.

- The enlarged view shows the small picture straight away, then swaps in the sharp copy when it arrives ("Loading the sharp copy…").
- The card photo for trainers and people is a little bigger too (400 × 500, up from 320 × 400).
- Sharp copies live in a new `pics` collection. Each is named after its small picture, so nobody can list them. Players can open one only if they can already see its small picture, and an NPC's extra pictures stay private to you. The person who uploaded a picture, or you, can replace or delete it. Removing or replacing a picture deletes its sharp copy.
- **You must publish the new `firestore.rules`** (Firebase console, Firestore, Rules, paste, Publish) for sharp copies to be saved. Before that, uploads still work and the enlarged view shows the small copy.
- Pictures uploaded before this update have no sharp copy. Upload them again to get one.
- Deleting a whole trainer does not delete that trainer's sharp copies; they stay in `pics`, unreachable and small in number. You can delete them in the Firebase console if you like.

## More than one picture (Update 31)

Player characters (**Trainer** page), people (**People** page) and the GM's NPCs (**NPC Trainers**) can now hold several pictures.

- **Add.** Under the portrait, **Add a picture** (or **Add another picture**) adds one more. A trainer or person holds up to six pictures in all; an NPC holds up to five, because NPC pictures are kept larger. The first picture you add becomes the main photo.
- **Look through them.** A strip of small pictures sits under the portrait. Click any of them, or the portrait itself, to see it large. In the large view, **Previous** and **Next** (or the left and right arrow keys) move through the set, and Escape or a click closes it. Other players can browse a trainer's pictures too, but only the owner and the GM can change them.
- **Choose the main photo.** **Use as main** under any picture makes it the photo shown on the ID card, the Overview and everywhere else. The old main photo stays in the strip. **Remove** deletes one. Removing the main photo promotes the next one.
- **NPCs.** The extra pictures stay with the GM. Players only ever see the one picture you have chosen to show them (tick Picture), and changing the main photo updates that public copy. A new main photo starts centred in the frame.
- Nothing about the rules changed, so the Firestore rules and `backend.js` are untouched. Pictures are small JPEGs stored on the same document as before, in a new `imgs` list beside `img`.

## Phone app tiles and the sheet ID card (Update 30)

- **Phone home screen.** On a phone, the Overview now starts with a grid of app tiles: Trainer, Pokémon, Pokédex, Map, Journal, People, Leads, Battle, Contests and Shop (the GM also gets NPCs and GM Desk). Tap a tile to open that page. The Menu drawer still works. On a computer-sized screen the tiles are hidden, because the side rail already does the job.
- **Trainer sheet ID card.** The **Trainer** page opens with a full-width ID card: portrait, name, class and level, hometown, who plays them, the eight badge slots, an HP bar and the code strip. It shows what you enter in the fields below it, which are unchanged.
- Only the look changed. Nothing new is saved, and the Firestore rules and `backend.js` are untouched.

## Trainer ID cards (Update 29)

On **Overview**, each trainer is now an ID card. The coloured header strip reads "Sinnoh League · Trainer ID" with a card number; the number and the colour come from the trainer's own id, so they never change. The front shows the portrait, name, class and level, who plays them, HP, the eight badges, contest ribbons and the party. **Flip card** turns it over to show the combat stats (HP, Atk, Def, SpA, SpD, Spe), hometown, class and ribbons. **Flip to front** turns it back. **Sheet** and **Pokémon** open the same pages as before. Which side of a card is showing is remembered only until you reload. Nothing new is saved, so the rules have not changed.

## The Trainer Gear look (Update 28)

The whole site now looks like a handheld device: a red shell with the screen inside it, a side rail with an icon for every page, a status strip, and cleaner panels and cards, in a light or a night theme (the moon button still switches them). Only the look changed. Every page, button and saved document works as before, and the Firestore rules and `backend.js` are untouched.

- **Phones.** The shell shrinks to a slim frame and the rail becomes the **Menu** drawer, as before.
- **Where it lives.** The look is one block of styles at the end of the style sheet in `index.html` (search for "Trainer Gear look"), plus a small wrapper around the page. To go back to the old look, put your previous `index.html` back; nothing else depends on it.
- **Phone tiles.** Added in Update 30.

## NPC categories and sorting (Update 27)

Every person on **People** and every NPC on **NPC Trainers** now belongs to a **kind**: Gym Leader, League, Rival, Trainer, Coordinator, Ranger, Researcher, Farm and co-op, Healer, Shopkeeper, Local official or Other. The GM's NPC Trainers page also has **Villain faction**, a kind only the GM ever sees.

- **Picking one.** Open a person (Edit) or an NPC and use the **Category** box. It starts on **Auto**, which guesses from the role and name ("Gym Leader" files under Gym Leader, "Ranger" under Ranger, a role with "grunt", "villain" or "faction" under Villain faction for NPCs). The box shows what Auto would pick. Choose a kind to override the guess.
- **Finding people.** A row of chips with counts filters to one kind. **Sort by** (People: name, newest, session met, category, attitude; NPCs: your order, name, newest, category, most Pokémon) and **Group by category** put sections under headings. The People page filter, search and sort also apply to **Trainers you have met**. These choices are remembered only on that device.
- **What the table sees.** Players see each shown NPC's kind (except Villain faction, which is never sent: that NPC just has no kind for them). The kind is one small extra field in `meta/npcs` and on shared people, so the rules have not changed.
- **Badge leaders.** Marina (Flying) now stands behind the Beacon badge and Klevin (Fairy) behind the Fen badge. The badge names are unchanged.

## NPC trainers

**Game Master → NPC Trainers** is where you make the people your table meets who have Pokémon of their own: a rival, a gym leader, a stranger on a route. Nothing you put there reaches the players until you decide to show it.

**Making one.** Tap **New NPC trainer** and fill in the name, role or title, where you met, **notes the table learns once you show them**, and a **secret** that only you ever see. Then use **Give this NPC a Pokémon**: type a species (and a name if you like) and tap **Add Pokémon**. Its types, stats, passives and moves fill in from the handbook data, like a foe. Tap **Edit** on a Pokémon to change anything: HP, stats (Base and Adj), held item, nature, moves (typing a move's name into an empty row fills in the rest), passives and your notes about it. **Fill from the handbook** (two taps) puts the handbook numbers back. **Remove Pokémon** and **Delete this NPC** also take two taps.

**Where it is kept.** Each NPC is one document, `gm/nt_…`, that Firestore's rules let only you read. A player's browser never receives it, so the secret, the notes and every sheet are not hidden "behind" the page: they are simply not there. What the table may see is a separate, small document, `meta/npcs`, that holds only the NPCs you have shown and, for each one, only what you ticked.

**Showing an NPC.** In **GM only · what the players see**, tick **Show this NPC to the table**. That alone shows just the name. Then tick any of **Role**, **Where you met**, **Your notes**, **Picture**, **Level and class**, **Stats** and **Items** to add those. The line below spells out what the players see right now. Players find them on the **People** page, on one card with the party’s entry of the same name, or on a card of their own (since Update 73). Untick **Show this NPC** and she disappears from their screens again; what you ticked is remembered for next time.

**Showing a Pokémon.** Every Pokémon starts fully hidden. On its sheet, tick **Name**, **Picture** and **Types** to show those on the NPC's card (**Show all** and **Hide all** do the lot). Tick **Held item** to show what it is holding ("holding Garchompite"). With the name hidden the card says "Unknown Pokémon" and the picture does not give the name away; the moves, stats, nature, passives and your notes are never shown. A Pokémon only appears on the card once the NPC herself is shown. A Pokémon with its picture shown on a card is suggested as **seen** in the Pokédex, for you to confirm.

**In a battle.** On the NPC's page, **Add to battle** puts one Pokémon in and **Add the whole team to the battle** puts them all in. (The Battle page has the same buttons under **Who is fighting → NPC trainers**.) They join as **foes**, with the full sheet in `gm/battle`, so everything in **Foes the players cannot see** applies: they start as "Foe A", "Foe B" with no picture, types or health, and you show what you like. A foe remembers whose it is: you see "Foe · Cynthia" on its row and "Belongs to Cynthia" on its sheet. The players see her name on it only once you have shown her.

**Pictures.** On an NPC's page, **Upload picture** (beside her name) takes a photo or drawing from your device and keeps the whole of it, shrunk to at most 900 pixels on its longest side. **Change picture** and **Remove** appear once there is one. A small version also shows on her card in your list, and her first letter shows until you add one.

**Moving and zooming the picture.** Cards show the picture in a tall frame, so a wide picture would lose its sides. Under the picture on her page, **drag it** to move it inside the frame, use the **Zoom** slider to zoom in, or click it and use the **arrow keys** (hold Shift for bigger steps). The frame on her card in your list follows as you go. **Reset frame** centres it and sets the zoom back to 1. A new picture always starts centred.

**The full picture.** **View full picture** (under the picture on her page) opens all of it, uncropped, in front of the page. Players can do the same: on the NPC's card the picture has a "Tap to enlarge" label, and tapping it opens the whole picture. Tap anywhere, press **Escape** or use **Close** to put it away. Pictures saved by Update 9 keep working: they open at the size they were saved at, and you can add a new one to get a larger one.

**Showing it to the players.** The table sees nothing until she is shown **and** you tick **Picture**; then the portrait, in the frame you chose, appears on her card under **People**. Unticking **Picture**, hiding the NPC, removing the picture or deleting her takes the table's copy away at once (an open full picture closes by itself). Moving or zooming while it is shared updates the table's frame within a second. The line under the picture says which state it is in.

*Where the picture is kept:* her own copy (the whole picture and its frame) sits on her private sheet (`gm/nt_…`), which only you can read. While it is shared, the table's copy is one small document, `mapimg/npc_…`, in the collection the map picture already uses (the existing rules let members read it and only you write it, so nothing needs republishing). The public NPC document, `meta/npcs`, never holds picture data.

**Trainer sheet and items.** Open an NPC and, under **Trainer sheet**, give her a **level**, a **class** (and an **advanced class** once the class has one), **HP** and the five stats, the same way a player's sheet has them. Each stat shows its modifier and a **d20** button; **Skills and features** opens her skills (tap a skill's badge to mark a talent) with a **Roll** beside each, and a **Features** list for abilities you want to keep track of. Rolls are made by you and appear in the table's roll log under your name as, for example, "Cynthia: Attack check". Tick **Roll in secret (not shared)** to roll without logging it. **Inventory** takes any items, each with a quantity and a note that only you see; typing "Key Stone" (or "Mega Bracelet", "Mega Ring") gives her one, and a **Key Stone ready** chip says so. NPCs saved by the last update get these fields, at level 1, 20 HP and stats of 2, the first time you open them. The table sees none of it until you tick **Level and class**, **Stats** (maximum HP and the five stats; her current HP is never shown) or **Items** (the item names and how many, never your notes or features).

**Their Pokémon: held item and nature.** On a Pokémon's sheet there is a **Held item** box (with its icon), and **Nature**, **Nature raises** and **Nature lowers**. The stat tiles include the nature, just as on a player's sheet.

**Mega Evolution for NPCs.** A Pokémon with a Mega form gets a **Mega Evolution** panel on its sheet, and a **Mega-ready** tag on the roster row when it holds its stone and she carries a Key Stone. **Add Mega Evolution details** fills in the form, stone, types, ability and stat bonuses from the handbook (an older Garchomp offers this; new ones get it when you add them). If the species has more than one Mega form, pick the one you want. **Give it the stone and a Key Stone** does both at once; the checklist shows what is still missing and says, in plain words, "Normally needs…. You can still do it", because you decide. **Edit details** changes the numbers or resets them to the official ones. The NPC has **one Key Stone use per battle**, shared by her whole team, and **End battle** (on the Battle page or the GM Desk) recharges it.

In a battle, the foe copy keeps the held item, nature and Mega details. Its sheet has **Mega Evolve** and **Revert to normal** buttons, and the stats, types, sprite and ability switch to the Mega form. **Mega Evolve** spends her Key Stone (one use per battle, as for the players). Any foe whose species has a Mega form can do this, whether or not it belongs to an NPC. Nothing about the Mega Evolution reaches the players until you tick **Mega form** on the foe's "what the players see" row; then they see a **Mega** mark, and the Mega picture, name and types follow the **Picture**, **Name** and **Types** ticks you already have. **Held item** shows what it carries. Leave these unticked and the players see only what they saw before.

**Good to know.**

- A foe is a **copy**. Damage, status and moves used in the battle change the foe, not the roster, so the NPC's Pokémon are back at full strength the next time. What you had ticked to show on the roster is copied into the battle when you add the Pokémon (after that the battle's own controls rule).
- Deleting an NPC, or removing a Pokémon, does not touch foes already in a battle: they stay, without the link and without her name.
- NPC against NPC is not set up: foes are always the GM's side.
- The NPC does not take a turn herself: her stats, items and rolls are for you to use at the table. The Pokémon are what fight.
- Damage, Mega Evolution and used items in a battle are **not** written back to the roster. A foe that Mega Evolves does not make the roster's Pokémon Mega, and the Key Stone's charge returns at **End battle**.
- **Give to trainer** on a foe's sheet works for an NPC's Pokémon too, if a player ends up with one.
- **Download my backup** includes your NPC trainers and what is shown, when you are the GM.

## Combat reference

At the bottom of the **Battle** page is a **Combat reference** with five folding sections: **Afflictions**, **Stat ▲ and ▼**, **Weather, terrain and zones**, **Type matchups** and **Rolls at a glance**. It is a short reminder in plain words, condensed from the PTA 3.5 Players Handbook (the handbook has the full rules). Everyone sees it.

- **Statuses explain themselves.** When a Pokémon or foe on the Battle page has an affliction ticked, a small note under the status buttons says what it does (the damage, the cure check, who is immune).
- **Type matchups** has a three-box helper: pick the attacking type and one or two defending types and it says how the move lands and how many dice that adds or removes, then lists every attacking type under Extremely effective, Super effective, Resisted, Shielded and No effect. It uses the same chart as the rolls.
- Nothing here is saved or shared. It is just a page to look things up.

## Contests

**Table → Contests** is a quick reference for the PTA 3.5 contest rules, with every contest move in the Players Handbook, 722 in all. It has six views:

- **Contest moves.** Your Pokémon's moves come first, each with its contest type, keyword and what the keyword does. Under them is the whole list, which you can search by name and filter by contest type, by keyword, or to show only moves your Pokémon know. The list shows 80 at a time with **Show more**.
- **Keywords.** All 22 keywords, with the Heart Points each one gives and what it does. The button under each one shows how many moves use it; tap it to see those moves in the Contest moves view.
- **Appeal helper.** Pick a move (type its name, or choose one of your Pokémon's moves), say what kind of contest it is, what Voltage the judge has, and whether you appealed first, repeated a move, followed Get Ready! or face an Electrified judge, and how many contest stat points you spend. It adds up the dice from the keyword, the contest type and your choices, tells you what happens to the judge's Voltage, and **Roll the appeal** rolls them and puts the result in the table's roll log. It is a memory aid: you still decide what is going on in the contest, and the handbook has the full rules. The helper keeps your choices until you press **Reset** (or reload the page), so clear the boxes between rounds. Only the keywords that need an extra choice show it.
- **Example (Option B).** A whole contest played out round by round, with the dice, the Voltage, the awards and the final standings. See below.
- **How contests work.** A short plain-words guide: what a contest is, the five contest types and which ones get along or clash, the three stages, contest stats, variations, and what to do with a move that is not on the list.
- **Ribbons.** The ribbon case, the road to the Grand Festival and how the festival runs (see **Contest ribbons and the Grand Festival** below).

**The Option B example.** The handbook does not say whether a judge's Star Point category counts every appeal or only the appeals made to that judge. **Option A** counts every appeal (judge choice then only matters for Voltage). **Option B**, the more tactical choice, counts only the appeals made to that judge, except for categories that are not about appeals (dress, stats, appearance), which look at everyone. The **Example (Option B)** page states the rule and then plays out a contest in Solaceon Town with three contestants (Ren's Luxray, Mae's Roserade and the coordinator Garrett's Infernape) and three judges (Brutus, Rosa and Madame Vex): the setup, each round's appeals with their dice, Heart Points and Voltage, the awards judge by judge, the final standings and what the example shows. Ren and Mae tie on Star Points and Ren wins on total Heart Points. Every move, contest type and keyword in it is from the handbook's list, and the arithmetic is checked by the tests. The rule is also a section of **How contests work**. If your players are new to contests, run the first one with Option A and switch to Option B afterwards. It is an example only: nothing in it is saved, and it is the same for everyone.

**On your Pokémon.** When a Pokémon's move is on the contest list, a **Contest** line appears under it on its card with the move's contest type, keyword and effect, and an **Appeal** button that opens the helper with that move ready. A move that is not on the list (for example one taught by a tutor) is an Appeal move, and the tutor chooses its contest type. A **Contest type** box on that row lets you record the choice, and the helper then uses it. If the row is empty or a Pokémon has no moves, nothing extra shows.

**Contest stats.** Every Pokémon sheet has a **Contest stats** box near the bottom with the five stats (Cool, Beauty, Cute, Clever, Tough), a total shown as "N of 10", and room to write what Poffins and PokéBlocks have given it. More than 10 is flagged but not blocked, since the handbook says scarves can go past it. In the **Appeal helper**, choose the Pokémon (or tap **Appeal** on one of its moves) and the helper shows its points as left over written, and the **Contest stat points you spend** box only offers what is left in the stat that matches the move's contest type. An any-type move asks which stat to spend from. Each roll takes the points it used, as the handbook says they are used up during a contest, and the **New contest: restore all stat points** button gives every Pokémon its points back. The helper's memory of what was spent is not saved: reloading the page restores them. Without a Pokémon chosen, the box is 0 to 10 as before, and the roll log names the Pokémon when one is.

**The contest list is handbook text, so it is not on the public site.** Like the rest of the handbook data, it comes from `pta-handbook-data.json`. Import that file in **GM Desk → Handbook data** (see above) and the list is stored in your Firebase database, where only signed-in members of your table can read it. Do not upload the JSON file to GitHub. Until you import it, players see a message saying the list has not been imported yet, and the GM sees a note with the same steps. No new database rule is needed.

Things to know:

- A move's name has to match the book's (capitals and punctuation do not matter). If you changed the spelling of a move, the contest line will not appear; choose the contest type by hand instead.
- 193 of the 722 contest moves are not battle moves in the book's move list, so they cannot fill in a move row by name; they are in the contest list only.
- The helper never changes a Pokémon's sheet and nothing about a contest is saved or shared, except the roll in the roll log.
- The Voltage and Heart Point rules in the helper are written in the app's own words. Check the handbook if a contest ruling matters.

## Contest ribbons and the Grand Festival

**The ribbon case.** Under the badge case on every trainer sheet (the **Honors** panel) is a **Contest ribbons** case with one slot per contest hall, like the gym badges. A trainer ticks a slot when they win a ribbon there; the owner and the GM can tick any case, and everyone else sees it but cannot change it. Above the case a bar and a line say how far the trainer is ("2 more for the Grand Festival", then **Qualified for the Grand Festival**), and each trainer's overview card shows the same count. A slot is one hall's ribbon, so winning again at a hall you already hold counts once, as the handbook's "one honour per contest hall" says.

**How many contests there are.** The case starts with the **18 ribbons of the Sinnoh region in the anime**: 17 contest-hall towns (Jubilife, Floaroma, Alamos, Hearthome, Sage, Solaceon, Celestic, Majolica, Gerbera, Beach Rose, Chocovine, Sandalstraw, Lilypad, Brussel, Daybreak, Neighborly and Arrowroot) plus the **Aqua Ribbon**, the prize of the Wallace Cup at Lake Valor. Five ribbons were needed to enter the Sinnoh Grand Festival, the number the table starts with. Two caveats from the source: most of those towns are anime-only places, and the Alamos Ribbon was only ever shown in an end-credits sequence. Eighteen is far more than a campaign needs, so you can change the list (below).

**The table rule.** The Ribbons view states the rule you chose: **five ribbons from five different contest halls open the Grand Festival**; the Grand Festival's appeal stage is a **Double Performance** (two Pokémon per trainer, both in every appeal, the two moves combined, no repeating last round's move unless Reliable); and the finals use **Rival Showcase** pairings (contestants paired off and judged head to head), with the winner taking the Ribbon Cup and the title of Top Coordinator. It also says what the books say: your first ribbon registers you in the region's contest circuit, the Grand Festival is usually held a week or two before the League championships, and a champion can win over 400,000 Pokécredits (GM's Guide). In the anime the five ribbons used to enter cannot be reused; the page leaves that to you (untick them on the sheet afterwards if you want it). Nothing in the page is copied from the books beyond those short facts.

**Making the list your own (GM).** At the bottom of **Contests → Ribbons**, **Set up the ribbons** lets you:
- change **Ribbons needed for the Grand Festival** (1 to 40);
- tap **Edit the list**, which copies the 18 anime ribbons into your table settings so you can rename any of them (a ribbon's name and town, for example swapping Alamos for a place on your own map), reorder them with the arrows, remove them with ×, or **Add a ribbon** of your own (up to 40);
- tap **Use the anime's list again** (it asks first) to go back to the default.

Renaming a ribbon keeps everything trainers have already ticked. Removing a ribbon takes it out of every case and count; the tick stays saved on the sheets but is no longer counted, so adding a ribbon back by the same name will not bring it back (it gets a new key).

**Awarding a ribbon (GM).** **GM Desk → Award honors** now has a **Which ribbon** list when the kind of honor is **Contest Ribbon**. Awarding ticks that slot in the trainer's case (with the little pop animation) and records the honor as, for example, "Solaceon Ribbon", with the usual optional level-up. Choose **Another ribbon (not in the case)** to record a runner-up ribbon or anything else without touching the case.

*Where it is kept:* a trainer's ticks are in the **ribbons** field of their own sheet, which the rules already let them (and you) edit. The ribbon list and the number needed are the **ribbonHalls** and **ribbonNeed** fields of `meta/table`, next to the campaign title and session number, which only you can write. No new import and no rules change are needed.

## Pokédex

**Table → Pokédex** is a book of every species (1025), with a search and filters, and a page for each one.

**The list.** Search by name or number (`pika`, `25`, `#393`; punctuation does not matter). Filter by **Region** (National, or **Sinnoh**, the 210-species Platinum order with its own numbers), **Generation**, **Type**, and **Show** (everything, seen or caught, caught, not caught yet). The list shows 60 at a time with **Show more**.

**An entry** has, from top to bottom:

- The picture, number, types, and the **Seen / Caught** buttons.
- **Latin name**, in italics under the name, from the field guide. (Update 118)
- **Height and weight**, beside the types, for the base species (wingspan or length where the site gives that instead).
- **Field guide.** The species' overview, habitat, diet, care, caution, behavior and research notes from [The World of Pokémon](https://theworldofpokemon.com/), credited with a link. Diet, care, caution, behavior and research notes are written once for the whole evolution family. It is read from that site when you open the entry, is **not stored**, and **needs an internet connection**; if it cannot load, the entry offers **Retry**. When the Pokédex is locked, players see it only on species marked caught. It always describes the base species. (Updates 107 and 108)
- **Handbook.** The PTA entry: size, weight, HP and stats, skills, passives, moves, and what it evolves into with the stone or condition. A legendary starts with a banner giving its kind and base capture rate, and its legendary-only passives and moves have a gold tag. This comes from the handbook data you imported (see **Handbook data** above), so it is the same text as in your sheets. A species with several entries (Raichu and its Island form, Meowth's climates, Wormadam's cloaks) shows each. A species the handbook does not list (most legendaries) says so and shows the game stats divided by 15 instead. If you have not imported the handbook yet, that is shown for everything.
- **Evolution family.** The whole line as a tree. Tap any member to open it. This is the games' evolution line, which can differ from the handbook's wording.
- **Other forms:** regional forms and Mega Evolutions, when there are any.
- **← →** step to the previous or next entry in whatever list you were looking at.

**Seen and caught.** Marks are kept per trainer, on the trainer sheet, and since Update 71 **only the GM sets them**. Nothing counts by itself: a Pokémon in a trainer's party or box, a foe you show in battle, or a Pokémon whose picture you show on an NPC's card becomes a suggestion under **To confirm** (see below). Players see their own marks as a pill on each entry; a Pokémon they own that you have not marked caught yet says *In your party or box · waiting for the GM*. One button appears when it would help: **Set “Pokédex owned” … ** copies the caught count onto the Trainer sheet's *Pokédex owned* box, which drives the certificate every 30. It does not run by itself.

**For the GM.**

- Use the trainer buttons at the top to view any trainer's book (which species show as seen or caught in the list).
- **On an entry**, every trainer has a row with **Not met / Seen / Caught**. Tap to set it. A row also notes *in their party or box* or *shown to the table* when that is why it could change.
- **To confirm** (at the top of the Pokédex, with a count on the Pokédex tab) lists what would have counted by itself: *Rookidee · in Impala's party* (**Mark caught**), *Shinx · shown to Impala, Iris, Victor* (**Mark seen**, for every trainer listed). **Not now** hides that suggestion for good for those trainers; you can still mark it by hand on the entry. **Approve all** and **Dismiss all** do the whole list. Dismissed suggestions are kept in `gm/dash`, which only you can read.
- **Mark seen for every trainer** (on an entry) is for "the whole party saw a Gible".
- **Lock the Pokédex for players** turns the book into a discovery game. A species the trainer has not met shows as **???**: no name, no picture, no handbook text, and it cannot be found by typing its name (a number still finds the empty slot). A **seen** species shows its name, picture, types and family. A **caught** species shows everything, except that what it evolves into stays **???** until you have met that one too. The book fills in as you mark it. You always see everything.
- The lock is a **spoiler guard, not security**. It hides things in the page, and a determined player could still look the species up elsewhere. The handbook data itself is readable by every member either way, as before.

**Where it comes from.** Names, types and base stats of all 1025 species, the evolution lines and the Sinnoh order are built into `app.js` (taken from the open-source `@pkmn/dex` data and PokeAPI's Pokédex lists). Pictures come from the PokeAPI sprites repository on GitHub, the same place the Pokémon sprites already come from. Nothing about the Pokédex needs a new import or a new database rule.

## Dice and the roll log

**Rolling a move.** Every move on a Pokémon card has a **Roll …** button (players do not get it on another player's Pokémon, which they can only read). It opens a small form:

- **Target:** the others in the battle, by the names the table can see. Optional.
- **Type advantage:** **Automatic** uses the PTA type chart when the target's types are known (a player's Pokémon, or a foe whose types you have shown), and treats it as neutral otherwise. Or pick Neutral, Super effective (+1 die), Extremely effective (+2), Resisted (−1), Shielded (−2) or No effect yourself, for example once the GM tells you.
- **Accuracy bonus** and **Damage bonus**, for anything the handbook gives you.
- **Normal / Advantage / Disadvantage** (the same switch as the skill checks): two d20s, taking the higher or lower.
- **Critical hit (damage only)**, for when you rolled the 20 yourself or the GM says so.

**Roll attack** makes the accuracy check and the damage roll together, following the PTA 3.5 handbook:

- **Accuracy:** d20 + the modifier of Attack (Physical), Sp. Attack (Special), or Speed (Effect moves). When the target's Defense (or Sp. Defense, or Speed) is visible, as with another player's Pokémon, it says **Hit** or **Miss**. Against a hidden foe it does not say, because that would reveal its Defense: the GM calls it.
- **Damage:** the move's dice (for example 3d8), plus 1 die per step of type advantage or stage, minus 1 per step of resistance, then plus the stat modifier and **+4 if the move's type matches one of the Pokémon's types**. **No effect** deals 0.
- **Critical hit:** a natural 20 on the accuracy roll. Every die then counts as its highest face.
- **Effect moves** roll accuracy only. A move with no dice listed also rolls accuracy only.

**Damage only** rolls just the damage (use the critical box when it applies).

**Where results go.** The Pokétch box at the corner shows the full working. The same roll is saved on the player's trainer sheet and shows in **Battle → Table rolls** for everyone, with its working. Skill and stat checks from the Trainer sheet go there too. The newest 20 rolls per player (and 20 of the GM's) are kept, and the log shows the newest 30 overall. As GM you can **Clear the log** (two taps) and tick **Roll in secret** so your next rolls stay on your screen only.

**Apply.** When a logged attack has a target and damage, you see a button such as **Apply 22 to Foe A** (or to a player's Pokémon). Tapping it subtracts that damage from the target's HP and marks the roll as applied. Nothing is subtracted automatically.

## Giving Pokémon and the evolution log

**GM Desk → Give a Pokémon.** Pick a trainer, type a species (and optionally a nickname and where they got it) and tap **Give it**. The sheet is filled in from the handbook data (stats, types, passives, moves). It goes to the party, or to the box if the party already has six. A species the data does not know is still given, with basic numbers to edit.

**GM Desk → Evolution log.** Every evolution, by a player or by you, is listed with the trainer, the Pokémon, "from → to", and the date. Undoing an evolution removes its line. The list starts with evolutions made on this version; earlier ones were not recorded.

## Deleting trainers and Pokémon

- **A Pokémon:** open its card on the **Pokémon** page and tap **Delete Pokémon** twice.
- **A trainer:** at the bottom of the **Trainer** page, choose **Delete this trainer**, then type the trainer's name to confirm. This removes the sheet, all of its Pokémon, the honors recorded for it and (for the GM) the loyalty notes. It cannot be undone, so download a backup first if you are unsure.
- Players can delete their own. The GM can delete anyone's (open that trainer from the Overview first).
- Deleting a trainer does not remove the person's account or table access. They can make a new trainer from the **Trainer** page.

## Good to know

- **The repository contains** the app and the player-facing text for each place on the map. Nothing secret lives in it: no GM notes, no NPC secrets, no passwords, no map image. Those are in Firebase, and the rules keep players out of the GM-only parts.
- **Cost.** The Spark plan has daily limits (about 50,000 reads and 20,000 writes). They reset around midnight Pacific time. A table of a handful of players should stay far below them. If a limit is ever hit, the app stops loading data until the next day. Nothing is charged on the Spark plan.
- **What the Battle page keeps secret, and what it does not.** Foe sheets and NPC trainers are protected by the database itself (`gm/battle`, `gm/nt_…`), so players cannot read them even if they try. The roll log and the Mega and evolution approvals are different: they are stored where a determined player editing their own sheet could tamper with them, so they rely on trust at the table, as the Mega approvals already did.
- **The Pokédex needs the internet for one thing:** the field guide in each entry, with the height and weight, is read from The World of Pokémon when you open it. Everything else in it works from the page and your database. The lock hides things in the page; it is not a security feature.
- **Backups.** Every player has **Download my backup**. As GM, your backup contains the whole table. Do one now and then.
- **Removing someone.** **GM Desk → Table access → Remove** ends their access. Anyone who still knows the table code can join again, so change the code too if you want to keep someone out.
- **Forgotten passwords.** Players use **Forgot your password?** on the sign-in screen. The email comes from Firebase.
- **Changing a name.** **Account** in the menu.
- **Optional hardening.** In Google Cloud Console, under **APIs & Services → Credentials**, you can restrict the browser API key to `https://YOURNAME.github.io/*` (and `http://localhost:8000/*` if you test locally).

## If something goes wrong

| What you see | What to do |
|---|---|
| "Not connected to Firebase yet" | `firebase-config.js` still has the `PASTE_...` placeholders, or the file was not uploaded. |
| "This web address is not authorized for sign-in yet" | Add `YOURNAME.github.io` under Authentication → Settings → Authorized domains. |
| "This sign-in method is not turned on yet" | Turn on Email/Password (or Google) under Authentication → Sign-in method. |
| "Access was refused…" or "Could not open the table" | The rules are not published, or `firebase-config.js` points at a different project. Redo step 5 and check step 2. |
| "That table code did not work" | The code must match `config/invite` exactly, including capitals, and be at least 6 characters. Check it in the Firestore console. |
| You added `admins/…` but still see "Join the table" | The document ID must be exactly the account ID shown on that screen. Reload after saving. |
| The Map page has no picture | The GM has not uploaded one yet (step 8). |
| "Could not delete that trainer" (as a player) | The new `firestore.rules` have not been published yet. See **Updating the site**. |

## What is in this folder

| File | What it is |
|---|---|
| `index.html`, `app.js` | The tracker itself. |
| `backend.js` | Sign-in screen and the connection to Firebase. |
| `firebase-config.js` | Your project's settings. The one file you edit. |
| `firestore.rules` | The access rules you paste into Firebase. |
| `vendor/` | Google's Firebase browser library, unmodified, plus the three fonts in `vendor/fonts`, so the site does not depend on an outside CDN. |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are. Harmless if it did not upload. |

## NPC packs (2026-11-05)
NPC trainers → **Import NPC pack** reads a `sinnoh-npc-pack` JSON file (for example `sinnoh-circuit-rivals.json`). Each entry becomes a GM-only NPC trainer with its team, moves filled from the handbook data. Entries with a `board` and `rp` also join the Gym (or Contest) rankings as rivals. Importing the same pack twice skips names that already exist. Keep pack files out of this public repo.

## Moves tab (Update 36)

A new **Moves** tab sits between Battle and Contests, open to everyone at the table. It lists every move from the Players Handbook with its type, kind, frequency, range, damage dice and effect text, and beside each one its contest type and keyword (with the keyword's Heart Point dice and effect).

- Search by name, or filter by type, kind (Physical, Special, Effect, Style), frequency, contest type and contest keyword.
- Pick one of your Pokémon in **Add moves to**, then press **Add to** on any move. The move is copied onto its sheet. It will not add a move the Pokémon already knows, it stops at the move limit (6, or 8 for a Move Tutor), and it asks for a second tap before giving a second Style move to a Pokémon without Lucky Charm.
- The GM sees the same page for the trainer chosen at the top.

**Needs a re-import.** Open the GM Desk, choose **Import again** under Handbook data, and pick the newest `pta-handbook-data.json` (it now marks which moves are in the handbook). Until then the tab shows a note instead of the list. Keep the JSON file off GitHub; no new database rules are needed.

## Who can learn each move (Update 37)

Every move now has a rule for who can learn it. The rule shows on each card in the **Moves** tab, and the tab has a **Who can learn it** filter.

- **Proficiency groups** (Slashing, Water and so on): a Pokémon can learn the move if it has a proficiency in one of the move's groups. This is how the 3.0 lists already worked; about 30 moves that were on no list now have groups.
- **Species list**: only the listed species can learn it. Signature moves use the Pokémon whose Pokédex entry lists them, and the Style moves use the Pokémon that learn them in the games. Evolutions are included. A few moves that no entry lists use the game learnsets instead.
- **Own type**: Majesty's Order, for Bug-types only.
- **Anyone**: Agile, Strong, Mach Speeds and Struggle.
- **By GM decision**: Arena Trap, Migraine and Tea Time. Players cannot add them; you can.

Players see **Add to** only work for a Pokémon that can learn the move, and the TM and tutor machines use the same rules. As GM, the Add button always works and says **Add anyway (GM)** when the Pokémon would not normally learn the move.

**GM Desk, Who can learn each move.** Type a move, then change its rule: groups, species, types, anyone or by GM decision. **Undo my change** puts back the rule that came with the data file. The rules are saved with the other handbook data, so no database rules change.

**Needs a re-import.** Open the GM Desk, choose **Import again** under Handbook data, and pick the newest `pta-handbook-data.json`. It now carries the rules. Importing again later updates the default rules and keeps the changes you made in the GM Desk. Keep the JSON off GitHub.

Struggle is now typeless, as in the book.

## Circuits and the Trainer ID (Update 38)

Not every trainer is on the Gym or Contest circuit. On a trainer's sheet, under **League kit & card**, two boxes say **Not on the Gym circuit** and **Not on the Contest circuit**. Players can set their own, and the GM can set anyone's by opening the sheet.

- A trainer who is not on a circuit leaves that Rankings list. The other trainers' places move up. Their points and history are kept, so unticking the box puts them back where they were.
- A trainer on only one circuit keeps the League Card, but it shows only that circuit: Badges, Wins and Rank for the Gym circuit, or Ribbons, Contests and Rank for the Contest circuit. Contest-only trainers get a coordinator card without the badge band.
- A trainer on neither circuit gets a **Trainer ID** on the Overview instead of the League Card: photo, name, hometown, an ID number, class and role, and the partner with its HP bar. The back shows the team, class, role and hometown.
- Everyone starts on both circuits, so nothing changes until someone ticks a box.

No new import is needed. If the database rules limit which trainer fields can be saved, the two new boxes (`noGym` and `noCon`) may need adding to them.

## Update 39: tested, with two fixes

Updates 36 to 38 were run in a browser against a test copy of the database: the Moves tab (search, filters, the Add button for players and the GM), the GM Desk move-rule editor, importing again, the circuit toggles and the four card styles, and every page on both a player and a GM login.

- **Undo my change** in the move-rule editor now puts back the rule that came with the data file. Before, it fell back to the old 3.0 lists, which for about 30 moves meant no rule at all.
- **Importing again** now updates the default rules and keeps the changes you made in the GM Desk. Rules already saved by Update 37 stay as they are until you import again.
- The ID number on the Trainer ID no longer wraps onto two lines.

## Forms and shiny on the Pokédex (Update 40)

Open any entry in the Pokédex and, when the species has other forms, a row of small pictures appears under the name.

- **Tap a form** to swap the big picture, the type badges and the caption. The row holds the base form, regional forms (Alolan, Galarian, Hisuian, Paldean), alternate forms such as Wormadam cloaks, Lycanroc, Oricorio, Deoxys and Rotom, and every **Mega Evolution** with its stone.
- **✨ Shiny** under the picture switches the big picture to the shiny colours. It stays on while you flip through entries. Entries with no shiny picture show the normal one.
- **Campaign-only forms** (Volcanic Marowak, Iron-rich Sliggoo, Icy Mountain Vulpix and the other habitat forms) have no official art. They show in the row with the base picture and a note saying so.
- The pictures load from the PokeAPI sprite collection on GitHub, so they need an internet connection. Nothing was added to the repo, and the data file is unchanged.

## Rolling moves that use the Monster die (Update 41)

A move written NdM in the handbook, such as Aqua Tail at 3dM, now rolls in battle. It uses the attacker's own **Monster die**: a d10 Pokémon rolls 3d10. 133 moves are written this way.

- **Same roller as every other move.** Type advantage and resistance, stat stages, same-type bonus, passives and the Critical hit box all work as before. The roll log reads, for example, "3dM → 3d10 (Monster die d10)".
- **Critical hits** show the top face of the Monster die on every die.
- **Not set means no roll.** If the Pokémon has no Monster die, the roll stops with "Set … Monster die first". Set it in the Monster die box on the Pokémon sheet (it now says Not set until you pick one).
- **Foes** have a Monster die box in the foe editor, set by the GM. Capturing a foe carries its die over to the new Pokémon.
- **Mega forms have their own die.** Open the Mega form editor and use **Mega Monster die**. While a Pokémon is Mega Evolved, that die is used, and if it is blank the roll stops. It does not fall back to the base form's die.

## Updating NPC teams to the 3.5 handbook (Update 42)

NPC teams were filled in from the handbook when they were imported, so they still carry the old stats. The GM Desk now has an **NPC teams and the handbook** panel under Pokémon HP.

1. **Scan NPC teams** checks every NPC Pokémon, including each growth stage, against the handbook you imported. Nothing is written yet. It lists each Pokémon that differs and what differs (types, base stats, HP, size or weight, passives, skills, moves), and any species or moves the handbook does not have.
2. **Download a backup first** saves all NPC teams to a file, in case you want to compare.
3. **Update** writes the changes.

What changes: types, base stats, HP, size, weight, skills, passives and the numbers on each move (frequency, kind, range, type, damage dice, text). What stays: nickname, notes, held item, Mega details, the moves each NPC chose, and how many uses of a move are spent. Moves or species the handbook doesn't list are left as they are and shown in the scan. HP uses the table's multiplier, and damage already taken stays in proportion.

## Alpha, Totem and Titan foes (Update 43, converted to 3.5 in Update 48)

Open a foe's sheet in the battle. The GM sees a **Kind** row with **Normal / Alpha / Totem / Titan**. Pick one and the PTA GM Guide rules are applied, converted to the 3.5 rules; pick Normal to undo it. Players never see the label.

- **Alpha:** HP ×2, +5 Atk and Sp. Atk, the better of Def and Sp. Def raised to 15. It gets the moves Alpha Beam (4d12, 35 ft beam), Alpha Impact (4d12, 10 ft burst) and Alpha Restoration (heals 15 HP and refreshes the other two). The Alpha Tenacity and Wild Might passives are temporary Passives.
- **Totem:** same stat boost, with Totemic Spirit and the Totemic Power, Call and Guardian moves. The team boost is a flat +2 to Attack and Special Attack, not a combat stage.
- **Titan:** max HP ×10, size at least Huge, weight Superweight, Titan moves and Titanic Vitality. Only a Master Ball can capture it.
- Switching kinds keeps the foe's current HP in proportion.
- **Capture or Give to a trainer:** Alpha gets the passive Alpha, Totem gets the move Totem Memory, Titan shrinks one size above its species, gains the Titanic passive and +18 max HP. A foe that was knocked out when it was caught starts at Loyalty 0 (set for you).

## Monster die filled in from the handbook (Update 44)

The handbook lists a Monster die for most species (1d4 to 1d12). It is now filled in for you:

- **Foes** added to a battle start with their species' die. Capturing or giving the foe to a trainer carries it over.
- **NPC team Pokémon** get the die when the team is imported or refreshed.
- **Players' Pokémon** take the die when the species is filled in. A blank die or the untouched d6 follows the handbook, and so does a die the handbook set earlier, for example after an evolution. A die the player picked stays. The **Fill** button replaces it, like the other fields.
- **Existing Pokémon:** open the sheet. If the handbook die differs from the one set, a **Handbook die** button shows next to the Monster die box. Tap it to use it.
- Species the handbook has no die for (Mewtwo, Mew, Silvally and some others), and Mega forms, are left as they are.

## Trainers in the turn order (Update 45)

Players' trainers now take a turn of their own on the Battle page, next to their Pokémon.

- In **Who is fighting**, each trainer has a **(trainer)** button, and **Add trainer and party** adds the trainer and all of their Pokémon in one tap.
- Initiative follows the battle's mode, as for Pokémon: highest Speed first in Speed mode, or a d20 plus Speed in d20 mode. A trainer's Speed is the **Spe** number on their trainer sheet.
- A trainer's row shows their picture, HP and initiative. A player sees **Your turn** when it is their trainer's turn, and can change their own trainer's HP from the row. The GM can move them up or down, set **Acts now** or remove them, like any other row.
- Damage applied from a roll to a trainer lowers the trainer's HP on their sheet.
- On the map, the trainer's token lights up on their turn.

## New badge art and names (Update 46)

- **The badge case now shows the ornate Sinnoh League medallions** instead of the small coloured coins. A badge a trainer has not won yet is dark and grey; a won badge lights up in colour with a glow.
- **Two badges have new names to match the new gyms.** Marina's Flying badge, from Sunyshore, is now the **Gull Badge** (it was Beacon). Klevin's Fairy badge, from Pastoria, is now the **Ring Badge** (it was Fen). Their art is a gull flying over the Sunyshore lighthouse, and a ring of mushrooms around a sparkle.
- **Nothing saved is lost.** Badges already won, and their dates, are stored under the old names behind the scenes, so every trainer keeps what they earned. Only the names on screen changed: the badge case, the badge band on the trainer card, Awards, Rankings and the map's gym notes.

## Badge puzzle (Update 47)

The badge case is now one round Sinnoh League medal made of eight interlocking jigsaw pieces around a League crest. It replaces the separate medallions from Update 46.

- **Each badge is a piece.** The pieces fit together, each with its engraved emblem and name. A piece the trainer has won is lit in its gym's colour with a glow. A piece they have not won is a dark, empty slot, so the shape is visible but incomplete.
- **Winning a badge.** Tap a piece (the GM, or the player on their own sheet) to mark it won or take it back, the same as before. A newly won piece flashes. Tap the middle of the crest and nothing changes.
- **The crest** is dim until all eight badges are won, then it lights up and the whole medal glows.
- **Under the medal** a short list gives each badge's name and its leader. On a phone the list is two columns.
- Nothing saved changed. Badges already won and their dates stay under the same internal names. On the trainer sheet the medal is under **Honors & career** on narrow screens, and in the same place as before on wide ones.

## Alpha rules brought up to 3.5 (Update 48)

The PTA GM Guide is a 3.0 book, so its Alpha, Totem and Titan rules used 3.0 numbers. This update converts them to the 3.5 rules.

- **Alpha Beam and Alpha Impact** are now the 3.5 Hyper Beam and Giga Impact: 4d12 (was 5d20), with +2d power if the Pokémon has used at least 3 other Normal-type moves this combat. They end with a Recharge: the foe cannot act next round and attacks against it have advantage. The old −2 Accuracy penalty is gone. The beam is 35 ft.
- **Alpha Restoration** heals a flat 15 HP (was 1d12) and still refreshes Alpha Beam and Alpha Impact.
- **Temporary Passives.** The aura's passives are marked as temporary and do not count toward the limit of four Passives. When a foe is caught or given to a trainer, the note now says "more than four Passives" instead of "four stat passives".
- **Totem team boost.** Totemic Power, Totemic Call and Totem Memory give a flat +2 to Attack and Special Attack for 10 minutes. It is not a combat stage (▲), so it does not use the ▲/▼ steps. Totemic Power can still stack.
- **Loyalty 0.** An Alpha, Totem or Titan that was knocked out when it was caught starts at Loyalty 0, and the capture note says so. The note is now also saved in the Pokémon's **GM-only private notes**, and Loyalty is set to 0 on the Loyalty board. One that was subdued awake gets the note but no Loyalty change; set its Loyalty yourself.
- **Foes already set to a kind** keep their older text. Their Kind row shows "This foe has the older 3.0 text". Tap the same kind again to refresh them to 3.5; current HP stays in proportion.
- **Capture notes now last.** The note shown when a foe is caught or given ("one Passive must go", "starts at Loyalty 0") used to be replaced by "Saving…" almost at once. It now shows after the save starts, and a copy is kept in the Pokémon's GM-only private notes so you can read it again.
- Nothing else changed. The capture calculator already treated these foes as at full HP and blocked non-Master balls unless they were at half HP or lower.

## Read-first cards (Update 49)

Cards used to be forms: every value sat in an input box all the time. Now a card opens as a clean **read view**, and a pencil button switches that one card to the form.

- **What stays live in the read view.** Only the things that change in play: HP, status chips, combat stage steppers, the dots for daily move uses, the held item (with a **Change** link), rolls, and item counts in the bag. Everything else is plain text.
- **Edit details / Edit sheet.** The pencil opens the full form for that one card, with a **Done** button at the top to go back. Changes still save as you type. A new Pokémon, a new trainer sheet and a new NPC open in the form straight away.
- **Pokémon cards.** Species, nature, size, die, ball and where it came from show as a short fact list. Moves are one line each (uses, kind, range, damage, type); tap a move's name to read its effect. Passives, notes and contest stats show as text. Evolution, the handbook fill-in, base and adjust numbers, moving to the box and deleting are under Edit details.
- **Foes in battle (GM).** The same read view, plus use dots on the foe's daily moves (new), Roll attack and Damage only on each move, and passives folded to one line that opens on a tap. The "what the players see" box is one line with **Show everything** and **Hide everything**; the tick boxes, the Kind row (Alpha, Totem, Titan), types, base and adjust numbers and GM notes are under Edit details.
- **Trainer sheets.** Details, features and the bag show as text. Stats, HP, skill rolls, talents, badges and item counts work as before. League kit and agency fields show as plain text until you press Edit sheet. Deleting the sheet is under Edit sheet.
- **NPC trainers (GM).** Role, place, notes and your secret show as text. Stats, HP, rolls, item counts and the team list stay live. The reveal tick boxes, portrait, rankings, team growth, adding a Pokémon and deleting are under Edit details.
- **Other players' cards.** Someone looking at a sheet they cannot change sees the same read view with no Edit button and no live controls, instead of a greyed-out form.
- **Phones.** Stat tiles sit three across with HP on its own row, and the fact list is two columns.
- Nothing saved changed, and who can change what is the same as before.

## Split files, a test suite and the Battle helper (Update 50)

### The app is now several files

`app.js` (one 1.2 MB file) is gone. The same code now lives in the `js/` folder as eleven files, loaded in order by `index.html`:

`01-core` · `02-species` · `03-rolls` · `04-battle` · `04b-battle-helper` · `05-pokedex-contests` · `06-world` · `07-npc` · `08-battlemap` · `08b-battlemap-more` · `09a0-badgeart` · `09-sheets` · `10-calendar-main`

- **Uploading.** Upload `index.html` and the whole `js/` folder, and **delete the old `app.js`** from the repository. Nothing loads it any more.
- The files share one scope and must load in the order `index.html` lists them. There is no build step.
- Nothing about the saved data or the database rules changed.

### Tests

`tests/` holds a headless-browser test suite. It opens the real page against an in-memory database, so it never touches the live table.

- Run it with `node tests/run.js` (needs Node and Playwright with Chromium). `node tests/run.js helper` runs only the files whose name contains "helper".
- `tests/fixtures/` holds the handbook lists the tests need. The `tests/` folder is not needed on the website; uploading it is optional.

### Battle helper

On the Battle page, a **Battle helper** box appears above the turn order when the site has worked something out. Nothing changes until someone presses a button. The GM can accept anything; a player can accept for their own Pokémon.

- **Hits waiting.** After an attack roll that hit (or a damage-only roll) with a target, a card offers **Apply** or **Skip**. Players can now apply hits to their own Pokémon; before, only the GM could. The button in the roll log still works and shows Applied or Skipped.
- **Start of turn.** For the Pokémon acting now, the helper lists what its statuses do: Burned (Attack ▼, 1d6), Frostbitten (Sp. Attack ▼, 1d6), Paralyzed (Speed ▼), Poisoned (1d10) and Toxified (1d8, then 2d8, 3d8...). Each has its own Accept and Skip. A type that is immune gets a Remove button instead.
- **Cure check.** One a turn: pick the status, the site rolls d20 against its number (16; 11 for Burned on Ice or Water types and Frostbitten on Fire types; Drowsy steps down 16, 14, 12...) and removes the status on a success. The roll goes in the table log.
- **Reminders.** Paralysis and Confusion checks, Drowsy, Bound, Entranced, Dazed and Disabled show as a reminder line with no button.
- **Recharge.** A move whose text says Recharge marks its user **Must recharge**. On its next turn the helper shows the Recharge card; press Recharged to clear it.
- **Alpha Beam and Alpha Impact.** The site counts each combatant's Normal-type moves during the fight. With 3 or more other Normal-type moves used, the Alpha move rolls two extra dice (4d12 becomes 6d12) and says so.
- **Move uses.** Roll attack on a daily move fills in one use dot. With no uses left the roll is refused; tap a dot to clear it if that is wrong. Damage only never spends a use.
- The counts start again with each new battle (Roll initiative after End battle).
- Not automated: the Paralysis and Confusion checks made when attacking, Bound's contested check, and field conditions (those keep their own panel).

## Homebrew rules switch (Update 51)

The GM Desk's old **HP multiplier for every Pokémon** setting is gone. In its place is a GM-only **Rules in use** switch: **Rules as written** or **Homebrew**. Players never see the switch, and nothing on their screens says which rules are on.

**What Homebrew changes, by Monster die**

| Monster die | Max HP | Damaging moves | Daily uses |
|---|---|---|---|
| d4 or d6 | as written | as written | as written |
| d8 | ×1.25 | +1 power | as written |
| d10 or d12 | ×1.5 | +1 power | 3/day becomes 4/day, 1/day becomes 2/day |

- **+1 power** is one more die of the move's own size: 3d8 rolls 4d8, 2d6 rolls 3d6, 3dM rolls four Monster dice.
- **Flipping the switch** rescales the HP of every player's Pokémon, NPC team and foe at once. Current HP stays in proportion, and flipping back undoes it. HP is rounded to the nearest whole number.
- **What players see:** their sheets, use dots, rolls and the Pokédex show the homebrew numbers with no label. Your GM view adds a short "Homebrew: …" note on sheets and foe cards, and the Pokédex shows the book HP next to the new number for you only.
- **Saved moves are not changed.** A Pokémon's move is still saved as 3/day and 3d8; the extra use and die are added when it is shown or rolled. The Edit details form shows the saved values.
- **Mega Evolution:** a Mega uses its Mega die for power and uses. HP follows the Pokémon's own die, so Mega Evolving does not move its HP.
- **Pokémon with no Monster die** are as written.
- **Alphas act twice:** under Homebrew, an Alpha's row in the turn order shows "Acts twice" (GM only). You run the second action. Totems and Titans act once.
- **House rules page:** "Show the house rules" on the GM Desk lists the table above plus the table rules the site does not enforce (two commands a round outside League and gym battles, prey fleeing at a quarter HP) and the encounter-sizing guide from the simulations.
- **Fix HP:** if any Pokémon's HP does not match the rules in use (for example a sheet made under the old ×2 multiplier, or one whose Monster die was changed), the GM Desk lists them with a button to fix them all.

**Battle helper fix:** a Burned, Frostbitten or Paralyzed Pokémon is offered its stat drop only when it does not already have that ▼. A ▼ from the status no longer stacks to ▼▼▼.

## Quick NPCs (Update 52)

The GM's *Quick & Simple NPCs V2* rules are built in, as GM-only tools. They work whichever rules are in use, and players never see any of it. The random team tables are left out; build teams with the usual species picker.

### Quick NPC trainers

- **Full or Quick.** In an NPC's Edit details, **Sheet** switches between the full trainer sheet and **Quick NPC**. Quick hides level, handbook class, stats, skills and features; the team, inventory, reveal settings and battle buttons work as before. Switching back to Full keeps everything you entered.
- **Rank and class.** Pick a rank (Novice, Skilled, Specialist, Experienced, Ace) and a class: the basic classes, the three grunts, Type Ace (with its type) or any specialist. Features are cumulative by rank; a Specialist has only the Experienced feature. The rank's description is shown as a guide for building the team.
- **Templates.** Experienced and Ace NPCs can be a **Veteran** (an extra Skilled or Experienced feature from any class). Ace NPCs can be a **Champion or Boss** (pick one feature; its numbers are doubled).
- **Squads.** Set the number of trainers (3 or more) to make the NPC a Squad. Its Pokémon show "Squad: 2 of 4 command" in the turn order, and its feature dots are one shared pool.
- **Features** show their exact text, with use dots for 2/combat, 1/combat and 1/day features. The dots belong to the current battle and start again in the next one.
- **Skill checks:** two buttons roll d20 + Rank, and d20 + Rank + 3 for their line of work.

**What the site applies when a Quick NPC's Pokémon enter a battle:** flat damage (Competitor), Defense and Special Defense (Caretaker), bonus moves (Performer, Idol, Biker, Officer, Artist, Water Type Ace), bonus passives (the grunts', Backpacker, Medic, Ninja and the Type Ace passives), neutral natures, and 3/day moves become 2 per combat. Everything conditional (positions, rules, "last Pokémon", type matchups) shows as text on the foe's sheet for you to rule.

### Wild ranks and Swarms

- **Wild rank** on a foe's Edit details: None, Skilled, Experienced or Ace, a **wild class** (Bruiser, Hunter, Leader, Lurker, Skirmisher, Trickster) and, for Experienced and Ace, an **Enhanced class** (Titan, Alpha, Totem, Ultra Beast, Paradox). A foe can have a wild rank or a GM Guide Alpha, Totem or Titan kind, not both.
- **HP** comes from the written Pokédex HP: Skilled +8, Experienced ×2, Ace ×2 + 150. Each rank's line is read as its total, not added to the one before. The homebrew HP multiplier does not apply to ranked wilds.
- **Moves:** 3/day moves are 2 per combat (5 per combat at Ace).
- **Experienced and Ace:** the Battle helper adds +4 to their Affliction checks, and the catch calculator blocks every ball except a Master Ball until they are below 30 HP.
- **Turn order (GM only):** "Experienced Bruiser" and, for an Experienced or Ace Enhanced Alpha, "Two turns".
- **Swarm:** "As a Swarm" on Add a foe adds 2 to 40 members with halved HP and 2-per-combat moves, labelled "Swarm: 2 of 8 act" (a quarter, rounded up).
- **Capture:** a caught ranked wild loses its rank's HP and features, and the capture note (also saved to its private GM notes) lists the **Captured** passives to choose from.

### With the homebrew rules on

Quick NPC Pokémon and ranked wilds still get **+1 power** by Monster die, and NPC trainers' Pokémon get the homebrew HP. Their move uses follow the Quick NPC rules (2 per combat) instead of the homebrew daily uses.

### Also fixed

The version label at the foot of each page said "Homebrew rules" in Update 51, which players could see. It now reads "Quick NPCs".

## NPC Pokémon and the homebrew switch, item pictures (Update 53)

### NPC trainers' Pokémon follow the switch

The homebrew rules go by **Monster die**, and many NPC Pokémon had none (made before dice were recorded, or never filled in from the handbook), so the switch left them as written. Now:

- **Turning homebrew on** first fills in every missing Monster die from the Pokédex (players' Pokémon, NPC teams and foes), then updates HP. A Pokémon whose species is not in the Pokédex is left as written and named on the GM Desk.
- **GM Desk, Rules in use:** while homebrew is on, it lists any Pokémon still without a Monster die, with a **Fill in their Monster dice from the Pokédex** button.
- **NPC Pokémon sheet:** a **Monster die** field. With homebrew on it shows the GM note ("Homebrew: HP ×1.5, +1 power, 4/day and 2/day uses"), an **In a battle: 4/day · 4d8** line under each move that changes (2/combat on a Quick NPC), a note when no die is set, and a **Fix the HP** button when the die was changed by hand.

### Item pictures

Item pictures were squeezed out of shape in the read-first bag (Update 49) and could shrink beside long descriptions in the Shop. Item tiles now keep their size and every item picture stays square, on a computer and on a phone. `tests/t_items.js` checks the bag (read and Edit), a Pokémon's held item and ball, the Shop and an NPC's inventory at both widths.

## Quick NPC settings in NPC packs (Update 54)

- **Packs can set up Quick NPCs.** A pack row may carry `q: {r, cls, ty, vc, vt, boss, sq, ch}` (rank, class, type, Veteran class and tier, Champion feature, Squad size, Choices). New NPCs from the pack arrive as Quick NPCs.
- **NPCs already on the site** are set up from the pack when you import it again, unless you have already given them a rank yourself. Nothing else about them changes, and no one is added twice. Their full trainer sheet is kept, hidden behind the Full / Quick switch.
- **Ranks grow with teams.** Each saved team under Team growth can carry a rank (`r` on a pack stage). Loading that team, by hand or when a rival reaches its badge mark, sets the NPC's rank too. Saving a team keeps the rank in use. Team growth shows each saved team's rank.
- **Choices.** Some features ask for a choice: a Rule and stat for Good Manners, a Nemesis, the type a Gym Trainer teaches. Quick NPCs have a **Choices for their features** field in Edit details, shown on the sheet and in the GM box in a battle.
- `tests/t_packs.js` checks this with the real packs, which stay out of the repo: run it with `PACKS=<folder with the packs>`.

## Gym Leaders as Quick NPCs (Update 55)

- **One click:** NPC trainers shows **Set up N Gym Leaders as Quick NPCs** while any NPC in the Gym Leader category has no rank. Leaders you have already ranked are left alone.
- **Class:** each Leader is a Type Ace in their Gym's type, with a Veteran feature that fits them:
  - Roark: Backpacker (Endurance).
  - Gardenia: Ranger (Styler Call).
  - Maylene: Athlete (Swift).
  - Klevin: Lady/Gentleman (Good Manners, Robert's Rules).
  - Fantina: Performer (Contest Training).
  - Byron: Gym Trainer (Lesson 2).
  - Candice: Skater (Accelerate).
  - Marina: Sailor (Read The Wind).
  - Any other Leader gets the type most of their team shares and the Gym Trainer's Lesson 1.
- **Rank follows the challenger's badges**, like the vault's tier teams: Novice at 0–1, Skilled at 2–4, Experienced at 5–6, Ace at 7 or more. Veteran features start at Experienced.
  - Saved tier teams under Team growth get the rank for their badge mark, so loading a team sets the rank.
  - A team saved later at a badge mark gets that mark's rank.
  - A Leader without saved teams is ranked by team size: 2, 3, 4, or 5+ Pokémon.
- **Out of battle** a Leader is a professional: skill checks use +4 at every tier.
- `tests/t_gymq.js` checks it.

## Road battles (Update 56)

- A GM-only **Road battles** panel sits under the trip on the Calendar and Map pages. It is not drawn for players, and its rolls and pending challenges are kept in `gm/road`, which only the GM can read. The rules are in the vault note *Road Battles*.
- A settled battle is recorded on the Gym circuit rankings as a public battle, so the feed shows who won and where, never the rolls.
- Rankings code: the battle recording behind **Save the battle** is now `rkSaveBattle()`, shared with the road panel. The season engine also reports which Gyms each trainer holds and when they won them.
- `tests/t_road.js` checks it, including that players see nothing and that the panel fits a phone.

## Typed initiative and private travel days (Update 57)

- **Initiative form.** An **Initiative** button (GM only) on the turn order and on the Battle map's turn bar opens one form listing everyone in the fight with their Speed.
  - For each combatant you type either the d20 (Speed is added) or the final total; a switch on each row picks which. The sum shows beside the box as you type, and a d20 outside 1–20 is flagged.
  - When starting a battle, empty boxes are rolled d20 + Speed. In a running battle an empty box keeps its number, and **Re-sort the order** keeps whose turn it is. Late joiners can be fixed the same way.
  - Applying switches the battle to d20 + Speed so **Re-sort by Speed** can't overwrite typed numbers. Escape closes the form.
- **Ties** now go to the higher Speed, then a roll, everywhere the order is sorted (the roll buttons, re-sorting, adding someone mid-fight).
- **Travel days.** Players see each day's weather and progress only.
  - A day's wild encounter, road event and rival sighting are saved in `gm/road` (`trip {k, d}`), which only the GM can read.
  - A trip rolled before this update moves its secrets there the first time the GM opens it.
  - **Copy the log to the journal** has an *Include encounters and events* tick box.
  - Ending a trip clears both parts.
- `tests/t_init.js` and `tests/t_trip.js` check them.

## Team growth (Update 58)

Circuit trainers' teams now change as badges are won. Everything is kept in `gm/teams`, which only the GM can read. The **Team growth** panel on the GM Desk shows it.

- **When.** A trainer gets one growth check each time they win a badge: when you run a rankings week, or when a rival paced to the players follows them. Everyone also gets one check each time the party's average badge count goes up.
- **How often.** A check becomes a step every time at 0–2 badges, half the time at 3–5, rarely (15%) at 6–7, and never at 8. Nobody grows past six fully evolved Pokémon, so veterans stay as they are.
- **A step** is one of these:
  - **Catch a Pokémon.** It comes from the routes between home and their latest Gym, or less often from elsewhere in Sinnoh. Catches lean toward their favourite type and suit their style, and about 1 in 12 comes from another region.
  - **Evolve one.** Natural evolutions can happen any time. Stone, item and place evolutions need 3+ badges, the last of three stages needs 4+, and pseudo-legends need 6+.
  - **Learn a stronger move.** This is for rivals with sheets, capped by their badges.
  - **Swap out** the weakest member of a full team.
- **Field trainers** each get a saved team the first time the GM opens the site after this update. It is sized by their badges, and the first Pokémon is always their favourite type. Their changes apply by themselves and are listed with **Undo**. Undoing a rankings week takes that week's changes back out. Road battles now meet the trainer's saved team.
- **Rivals with an NPC sheet** get proposals instead, and you **Accept**, **Reroll** or **Skip** each one.
  - Accepting writes the change to the sheet. A catch or swap builds the new Pokémon from the Pokédex; an evolution keeps the nickname, item and moves.
  - A rival's Quick NPC rank rises with their badges: Skilled at 2, Experienced at 4, Ace at 6.
  - Hand-written saved teams no longer load by themselves for rivals on the rankings, but **Load now** still works.
- `tests/t_growth.js` checks it, using a small Pokédex fixture (`tests/fixtures/growth-species.json`).

## GM Dashboard (Update 59)

A GM-only **GM Dashboard** page (first item under Game Master in the menu, with a count of waiting reminders). Its own data is kept in `gm/dash`, which only the GM can read.

- **Today.** The date and conditions, with **Start the next day**, **Next time of day**, **Roll the weather**, **Rest everyone** and **Pokémon Center: everyone** (two taps).
- **Reminders**, each with a button where one fits: rankings week due or overdue, unpublished headlines, rival team changes waiting, eggs ready, an unrolled travel day, open road challenges and unpaid prizes, fainted Pokémon, a running battle, calendar events today and tomorrow, and open to-do items.
- **Today's checklist.** Rest, once-a-day gear, the travel day, road trainers, the weekly rankings, eggs and today's events. It starts again each new day. Jobs the site can see (a rolled day, a run week) tick themselves.
- **The party.** A card per PC: level, HP, credits, badges, ribbons and rank on each circuit. Each party Pokémon shows HP, fainted, status, daily uses spent, loyalty and an allow-evolution switch. Each card has **Rest 8h** and **Pokémon Center**.
- **On the road** and **Road battles**: the same panels as on the Calendar.
- **Weekly.** Pick the rankings day (Sunday by default). Run either circuit's week and publish its headlines from here. A week not run by its day shows as overdue.
- **Eggs.** Add an egg for a trainer; the hatch time comes from the Pokédex unless you type one. It counts down with the calendar, and **Hatch** gives the Pokémon to the player.
- **To do.** A plain list to tick off.
- `tests/t_dash.js` checks it, including that players get neither the page nor its data.

## GM Dashboard, reworked (Update 60)

- **One Today list.** It replaces the separate Reminders and checklist, so each job or alert appears once with its button.
  - Square boxes are yours to tick; round ones tick themselves when the site sees the job done.
  - Alerts (a fainted Pokémon, an egg ready, headlines or rival changes waiting, open road challenges) have a dot and go away once dealt with.
  - Finished jobs drop to the bottom. The menu count shows what's left.
- **Grouped buttons** at the top: Time (next day, next time of day, weather), Party care (rest, Pokémon Center), Weekly (run either circuit's week).
- **Folded panels.** The trip and road battles fold to a one-line summary with their main button. **Show the full trip** and **Show road battles** open the full panels. Road battles open by themselves while a challenge or an unpaid prize is waiting.
- **Quick edits on the party cards.**
  - Each Pokémon has an HP box: type −9 or +5 to change it, or a plain number to set it.
  - Each daily move is a button showing its uses: press to spend one, and pressing past the limit resets it.
  - Statuses have a × to clear them, and loyalty is a menu.
  - **More** holds the evolution switch, Move to the box or party, and Open its page.
- **The box** opens under each card with the same controls.

## Road battles by tier, and quick Gym battles (Update 61)

- **Best-ever tier.** Road battles now measure both sides the same way: their best-ever tier on the Gym circuit (Unranked rookie +1, Ranked +2, Top 150 +3, Top 50 +4, Top 10 +5), plus 1 per 2 badges. Trainer level no longer counts. The rankings engine and rows now report each trainer's best-ever points (`peak`). Rank from badges still sets the challenge size and team strength.
- **Gym battle**, in the Road battles panel: pick a Gym, then a Leader rematch, an exhibition with the Leader, or a Gym trainer, and choose 1 to 6 Pokémon a side.
  - A Leader is at full strength (d20 + 9, moved −1 to +2 by the Gym's reputation) with their strongest saved team.
  - A Gym trainer matches whoever answers.
  - Prize money only, never ranking points; a Leader who loses pays 2,700 P.
  - Badge battles are never settled this way.
  - Unfinished Gym battles stay on the list when you roll for road trainers.

## Battle styles are the GM's (Update 62)

- On the Gym circuit rankings, players no longer see the Style column, cannot search by style, and are not shown the note about style labels.
- The GM still sees, sets and searches styles, with a reminder that players don't see them. Road battles and team growth still use them behind the scenes. (Update 122 took them off the GM's rankings too.)
- Contest circuit specialties are unchanged and still visible.
- This hides styles on screen only; the labels stay in the shared rankings record. `tests/t_styles.js` checks it.

## Badge battles are double battles (Update 63)

- A Gym Leader's NPC sheet has a GM-only **Badge battle** box (`js/09e-badge.js`). Choose **Solo** (one challenger commands two Pokémon on the field) or **Tag** (two challengers, one Pokémon each, against the Leader and the Gym's Head Gym Trainer), then the challenger.
- **Tier** comes from the challenger's badges; in a tag battle, from the partner with more: 0–1 tier 1, 2–4 tier 2, 5–6 tier 3, 7 tier 4. Solo is 2 / 3 / 4 / 6 Pokémon a side; in tag each trainer brings 1 / 2 / 2 / 3.
- The Leader uses the team saved for that badge count at the tier's rank. The Head Gym Trainer is the NPC whose sheet names the Gym (**Head Gym Trainer at**, in Edit details, or `gym` in an NPC pack row) and is one Quick NPC rank below the Leader.
- **Partners:** another player, a circuit trainer training around that Gym's town for its badge, or a tracked rival who still needs it. Choosing a field trainer saves their circuit team.
- **Load these teams** puts the tier's saved teams on both sheets; **Send to the battle** adds the picked Pokémon as foes, hidden until shown.
- Rankings: a new event, **Won a Gym badge solo** (+30). A badge logged for a circuit trainer or rival now counts toward their badges.
- `tests/t_badgebat.js` checks it (the pack part runs with `PACKS=folder`).

## Battle formats: the field, the bench and allies (Update 64)

- **Format** (GM, at the top of the Battle page): **Open** (everyone in the turn order at once, as before, and what **End battle** goes back to), **Singles** (one Pokémon on the field per trainer), **Doubles** (two) or **Tag** (one per trainer, partners side by side). `js/04c-format.js`.
- Pokémon past a trainer's field slots wait on the **bench**: out of the turn order and off the map. The page shows **Your side** and **Opponents** with each trainer's slots, then the turn order, then the bench. Players see the field and their side's bench; a foe's bench is only a count.
- **Recall** puts a Pokémon on the bench (the turn passes on if it was acting). **Send out** brings one back: with a full field you choose who it replaces. It rolls initiative the way the battle does (its Speed, or d20 + Speed with the d20 typed or rolled), slots in where it lands, and takes the replaced Pokémon's square on the map. Changing the format rebalances everyone. Only the GM recalls and sends out.
- **Allies:** **Add a foe** and **NPC trainers** have a **Joins as: Foe / Ally** switch. An ally is a foe sheet on the players' side: only the GM changes or rolls for it, the table sees all of it, its row and token are blue, and it is on the table's map as soon as it is placed.
- A Leader's **Send to the battle** (badge battles) now sets Doubles or Tag and adds an NPC tag partner's first Pokémon as allies.
- `tests/t_format.js` checks it.

## Typed dice (Update 65)

- Roll forms have a **Dice: The site rolls / I rolled real dice** switch, for players' move rolls (**Roll attack** and **Damage only**), the GM's foe and ally rolls, and the stat and skill checks on the Trainer sheet. The switch is not saved: flip it when you roll for real.
- On a move, the form says what to roll, worked out the same way as a site roll (for example "Roll 1d20 for accuracy and 3d6 for damage (Bite's 2d6, +1 die super effective)"). Type the d20 face and the damage dice's total; the site adds the stat modifier, same-type bonus, bonuses, passives and field, and checks the total is possible for those dice.
- A typed natural 20 is still a critical hit: every damage die counts at its top face, so no damage total is needed. With advantage or disadvantage, type the d20 you kept. Technician asks you to count 1s and 2s as 3s yourself.
- Checks: type the d20 (on a 20, roll again and type the sum, up to 40), then tap the check. The modifier and talent are added.
- Typed rolls show "typed" in their working and a **real dice** tag in the table's roll log. `tests/t_dice.js` checks it.

## The live contest stage (Update 66)

- **Contests → Live stage** (`js/05b-stage.js`) runs a contest like a battle. The menu shows **LIVE** next to Contests while one runs.
- **Setting up (GM):** the hall (the ribbon list), the contest type, and the variations **Double Performance**, **Super Contest**, **Festival** and **High Voltage**; three judges, each with three hidden goals (pick from the list, or **Roll goals**: the announced type decides one Star Point, so only the first judge gets that goal); the players with their Pokémon, and NPC coordinators from an NPC sheet or a name and species.
- **Introductions:** reveal a goal for a successful Insight check (it reaches the table), and give 1d4 Heart Points for an introduction.
- **Appeals:** five rounds. Contestants appeal in any order as they step up (see Update 113), or in a random order after a Scrambler. The appeal form works out the dice from the Appeal helper's sums with the round filled in for you (first or last, the final round, fewest Heart Points, Voltage raised on the last two appeals, a judge at the maximum, appeals before you, nobody else at this judge, the last move's dice, Get Ready!, a repeated move), the contest stat you spend, and the judge's Voltage, Electrified, and the Hold That Thought and Excitement locks. The site rolls, or the appealer types the total of real dice.
- **Option B judging:** each appeal goes to one judge, and its Heart Points count only toward that judge's goals; moves used, contest stats and the goals you judge count across everyone.
- **Players appeal from their own screen** when it is their turn: the appeal is saved on their trainer sheet (`ctap`) and the GM's page scores it, so keep it open. The GM picks moves and judges for NPC coordinators and can appeal for anyone. **+1d4 creativity** (up to twice per appeal) and **Undo last** are there for the GM.
- **Everyone sees** the judges' Voltage, every contestant's Heart Points and the round's appeals. The hidden goals stay in `gm/contest` until revealed.
- **Awards:** after round 5 the GM sees who has earned each goal (and can overrule a count, or choose the winner of a goal they judge), then **Reveal the awards** for everyone: each judge's goals and winners, Star Points, and the winner (ties share first place). **Record ribbon and rankings** ticks the hall's ribbon in each winning player's case with a Contest Ribbon honor, and logs Won a contest ribbon and Placed second on the contest circuit rankings (for NPCs on the board too).
- `tests/t_stage.js` checks it.

## More for the contest stage (Update 67)

- **Hall presets:** picking a hall at setup fills in its contest type, variations, stages, theme and twist (`js/05c-shows.js`, `CS_PRESETS`, one for each of the 16 halls; Majolica takes this month's category). **Save as this hall's preset** keeps your own version in `gm/contest`, and it is used before the built-in one.
- **Trainer Appeal** (once per contest): tick it on one appeal and pick a skill. The check is the trainer's skill (stat modifier and talent; an NPC uses the check bonus set at setup) against the **Trainer Appeal target** (15 by default). A success adds 2d4 Heart Points to that appeal; beating the target by 5 or more adds 4d4. An Electrified judge doesn't double these.
- **Rival Showcase:** pair contestants at setup. When a round ends, whoever in each pair earned more Heart Points that round gets 2d4 more, counted for the judge they appealed to (a tie gets nothing). The bonus is its own line in the log and is not an appeal for the judges' goals.
- **Audience Participation:** a crowd meter everyone sees, 0 to 10, with a favourite contest type. An appeal of that type fills it by 2, a raised Voltage by 1, Electrifying a judge by 2, a Trainer Appeal that lands by 1 and creativity by 1; a repeated move only takes 1 away. The appeal that fills it earns 3d4 and the meter empties.
- **Before the appeals,** in this order: the Poffin Cook-Off (Chocovine), the Super Contest's **Visual** and **Dance** stages, then any extra stages. The GM rolls each stage, typing a player's d20 when they roll one.
  - **Visual:** a check (Perform unless you pick another skill) + the Pokémon's contest stat in the contest type + 2 for fitting the theme; every 5 points is 1d4 Heart Points.
  - **Dance:** four beats, the lead turning through the contestants. Each beat everyone rolls: a dancer who matches or beats the lead gets 1d4, and the lead gets 1d4 for each dancer who misses.
  - Cook-Off, Visual and Dance Heart Points count toward every judge's Heart Point goals.
  - **Extra stages** (Fashion Show, Pokéathlon, PokéStar Heroes, Talent Show, Dummy round, Tasting round): one roll each, and the top contestant earns a Star Point. The Dummy round is one damaging move each at a stage dummy.
- **Hall twists:** Celestic (composure: a move whose contest type clashes with the judge's favourite loses 1d4), Chocovine (the Cook-Off the night before), Daybreak (final-round appeals get +1d4).
- `tests/t_shows.js` checks it.

## NPC coordinators in contests (Update 68)

- **Contest stats on NPC Pokémon.** Every Pokémon on an NPC sheet has a **Contest stats** box (Cool, Beauty, Cute, Clever, Tough, "N of 10") under Edit, and the closed row shows them (for example ●6 ★2). NPC packs can carry them: `cs: {cool, beauty, cute, clever, tough}` on a team or stage Pokémon, or five numbers in that order. Importing a pack again fills in stats for any of an NPC's Pokémon that have none yet.
- **Picking an NPC's Pokémon for a contest.** In the Live stage setup, choosing an NPC sheet shows **Pokémon** (and **Second Pokémon** for Double Performance) from their team, with each one's stats. After adding them, the row lets you swap Pokémon and change each one's five stats. Changed stats are saved on the NPC's sheet when the contest opens.
- **Check bonus from the Quick NPC rank:** Novice +2, Skilled or Specialist +3, Experienced +4, Ace +5 (+3 for an NPC who isn't a Quick NPC). You can still change it.
- **In the contest:** an NPC's appeal form offers **Spend <type> stat**, the Visual stage adds their stat, and "Highest <type> contest stat" counts them. Their stats are kept in the GM's own copy (`gm/contest.ncs`), not the table's.
- **Saved teams in ribbons.** A coordinator on the Contest rankings only (or in the Coordinator category and on neither board) has their saved teams marked in ribbons under Team growth ("At ribbons"). Pack stages count `gain` in ribbons for them.
- **Packs and the rankings.** An NPC already on the site whose pack row has a board is now linked to a rankings entry of the same name. No new entry is added for them, so a rival you took off the board stays off.
- **The contest coordinators pack** (`sinnoh-contest-rivals.json`, kept out of this repo): 30 coordinators, a headliner, a ranked rival, a low-ranked rival and two rookies for each Specialty (Cool, Beauty, Cute, Clever, Tough, All-rounder). It includes the five sample rivals already on the board (Celeste Arnaud, Rory Pendleton, Lena Okabe, Mai Takeda, Jules Ferro), who link to their entries and keep their points. All are Quick NPC Performers, with contest moves checked against the handbook's Contest Moves table and what each species can learn, contest stats, and a later team "After N more ribbons" for all but the headliners.
- `tests/t_ncs.js` checks it (the pack part runs with `PACKS=<folder with the pack>`).

## Six moves for the coordinators (Update 69)

- **The contest coordinators pack has six moves per Pokémon** (later teams too). Each Pokémon keeps the four moves of the first release and gains two, with six different keywords, all from the handbook's Contest Moves table and moves the species can learn.
- **Importing a pack again tops up moves.** If an NPC is already on the site, each Pokémon (matched by species, in order) takes the pack's longer move list only when every move it knows is in that list. Saved teams with the pack stage's label, and the saved Starting team, are topped up the same way. A Pokémon whose moves you changed is left alone. So importing `sinnoh-contest-rivals.json` again gives the 28 coordinators you imported earlier their six moves.
- `tests/t_ncs.js` checks it.

## Six moves for every NPC (Update 70)

- **Fill to six moves.** On NPC trainers there are three new buttons: **Fill to six moves** on a Pokémon (under its moves, in Edit), **Fill all to six moves** on an NPC (their team and saved teams, in Edit details), and **Fill every NPC to six moves** at the top of the page (tap twice). Every move a Pokémon already has is kept, uses included. Its empty slots take its natural moves from the handbook first. Any slots still empty take moves it can be taught (the Who-can-learn rules), leaning to its own types and a type it doesn't cover yet. It also gets one effect move if it has none, never a second Style move, nothing much stronger than what it already hits with, and moves from its own proficiencies before ones every Pokémon can learn. It needs the handbook data and `pta-extra.json` imported.
- **The packs have six moves each.** In `sinnoh-circuit-rivals-quick.json`, every Pokémon keeps its four moves and gains two suited to the rival's style (Aggressor, Defender, Generalist, Trickster, Specialist or Showman); later teams get the same treatment. In `sinnoh-head-trainers.json`, each Pokémon lists its natural moves (what it had before) and fills to six with support moves and moves of the Gym's type. Team Vesper and the Lost Tower packs already had six. Importing a pack again tops up NPCs already on the site (Update 69 rule).
- `tests/t_six.js` checks it (the pack part runs with `PACKS=<folder with the packs>`).

## The GM decides what is seen and caught (Update 71)

- **Only your marks count.** A Pokémon in a party or box no longer counts as caught by itself, and a foe you show no longer counts as seen by itself. Players cannot change their marks; they see them.
- **To confirm.** What used to count by itself now waits at the top of the Pokédex as a suggestion: **Mark caught** or **Mark seen**, **Not now**, and **Approve all** / **Dismiss all**. The Pokédex tab shows how many wait. Nothing counts until you approve it.
- **A row per trainer on every entry**, with **Not met / Seen / Caught**, so you can set anyone's mark without switching trainers. **Mark seen for every trainer** is still there.
- **Nothing you see now disappears.** The first time your page loads a trainer after this update (once their Pokémon have loaded), whatever the old rules showed (their Pokémon as caught, anything you were showing as seen) is saved as your marks. That happens once per trainer.
- **Record … owned species as caught** is gone (the suggestions replace it). **Set “Pokédex owned” …** stays.
- Like the lock, this is a page rule, not database security: no new database rules are needed.
- `tests/t_dexgm.js` checks it.

## Contest judges (Update 72)

- **A judge pack gives every hall its own panel.** On the Contests page, Live stage → Set up a contest → **Judge roster → Import a judge pack**, and choose `sinnoh-contest-judges.json` (a GM file: **do not upload it to GitHub**). It holds 30 judges: a head judge for each hall, five Contest Committee judges, the festival judges (Mr. Contesta, Mr. Sukizo, Tobias Renaud and Wallace) and guest judges (Nurse Joy, Fantina, Candice, Dawn, Kess Ferreira and Simone Terano).
- **Each contest starts with its hall's panel:** the hall's head judge; a Contest Committee judge, who rotates by the in-game month (the picker marks this month's); and the hall's first guest. The Wallace Cup and the Grand Festival have fixed panels. **Load the panel for** loads any hall's panel, or the Grand Festival's.
- **Swap any judge** with the picker on each seat: this panel first, then the Committee, festival judges, guests and the other halls' head judges. **Type a name…** is for someone not in the roster.
- **Leanings.** Each judge leans toward two or three hidden goals (Mireille Voss: best introduction, the final round, one contest type). **Roll goals** takes about three goals in four from those, and the rest at random. A leaning can be a goal you judge, with its own words ("Best woven costume", "Most composed performance").
- **Tells.** Each judge has a tell you can read out when a player passes an Insight check on them. It shows on the judge's card on the live stage, for you only. Players see each judge's name and role ("Director and head judge, Super Contest Hall").
- **Show the roster** lists every judge by seat, with their role, leanings, tell and notes.
- The roster is kept in `gm/contest`, which only you can read, so no new database rules are needed. Without a judge pack, contests start with Mr. Contesta, Mr. Sukizo and Nurse Joy as before. Importing a pack again replaces the roster; a contest already open keeps its judges.
- `tests/t_judges.js` checks it (with the real pack if `JUDGES=<folder with the pack>` is set).

## People: one list (Update 73)

- **One card per person.** The People page no longer has a separate "Trainers you have met" section. An NPC you show from **NPC trainers** and the party's entry for the same person are one card: what you revealed on top (picture, role, level and class, your shown note under **Shown by the GM**), the party's notes below (attitude, where and when they met, what they know, pin).
- **Linking.** An entry with the same name as an NPC you show joins that NPC's card by itself. To join two that don't share a name (a nickname, a disguise), open the entry with **Edit** and choose the NPC in **Same person as** (GM only). **Unlink** on a card, or "No one: keep it separate" in that menu, splits them again, and they stay split. If you rename or hide an NPC, the entry simply stands on its own again.
- **Party notes on shown NPCs.** A shown NPC no one has written about yet has its own card with **Add party notes**, which anyone at the table can use; it makes a People entry linked to that NPC. What you revealed stays read-only.
- **The team folds away.** A shown trainer's Pokémon, stats and items are under **Team (3)** (or **Stats and items**) on the card.
- **One set of filters.** Search, the category chips, attitude, sort and group-by-category cover everyone, and **Trainers only** shows just the NPCs you have shown. The People count in the menu counts cards.
- **For you:** the secret field and the **Same person as** menu are on each entry's Edit, and a card linked to an NPC has **Open NPC sheet**.
- Nothing is moved or deleted in the database: the NPC's shown copy stays in `meta/npcs`, and the party's entry in `people`, with two new fields (`nt`, the NPC it is linked to, and `nolink`, NPCs it must not join by name). No new database rules.
- `tests/t_people.js` checks it.

## The timeline (Update 74)

- **A line by session.** Events sit on a vertical line, grouped by session, with **Before the campaign** first and a **Today** marker (from the calendar) at the end. Each kind has its own colour: Story, Gym, Contest, Battle, Catch, Travel, Discovery and History. A session links to its journal entry. **Titles only** gives a compact list.
- **In-world dates.** An event takes a date from the campaign calendar (new events start on today's date; **Today** sets it again) and sorts by it within its session. **Or a rough time** keeps free text like "Late autumn" (older events keep theirs), and **Years before the campaign** puts an event under Before the campaign ("17 years before the campaign").
- **Kinds and trainers.** Tag an event with its kind and the trainers in it (none ticked means the whole party). Filter by kind with the chips, by **Whose story** (that trainer's events plus the whole party's), or search.
- **Your hidden events.** **Add hidden event** keeps an event in `gm/dash`, which only you can read, marked Hidden and dashed. **Reveal to the players** moves it onto the shared timeline; **Hide from the players** moves a shared one back. **Hide my hidden events** takes them off your own view.
- **Milestones to add.** The site suggests what it has already recorded: awards (badges, ribbons and other honours), badges ticked without an award, rankings entries for the players (placings, upsets, tier changes and so on; badges, ribbons and minor entries are left out), road battles won or lost, and, from now on, eggs hatched and trips finished. Each waits for you: **Add**, **Add hidden** or **Not now** (which hides it for good), or **Add all** / **Dismiss all**. A milestone goes into the session of the latest event dated on or before it (or the current session); you can change it afterwards. The Timeline tab shows how many wait. Awards now also record the in-world date.
- No new database rules: events stay in `timeline`, with new fields `date`, `ago`, `kind`, `who` and `ms` (the milestone it came from).
- `tests/t_timeline.js` checks it.

## Battle map rules: movement, riders, hazards and undo (Update 75)

- **Skills change movement.** Water and rough ground cost two squares a step; Swimmer, Flight, Hover, Flopper and Sinker change that, read from each Pokémon's skills. Swift Swim counts in water.
- **Movement per turn.** On a token's own turn its moves are counted against its movement ("moved 4 of 8 squares"), in the details, the turn bar and the drag tag, and the blue squares show what is left. Going over turns red. **Reset the count** (GM).
- **Riders and mounts.** Trainers climb onto a Large or bigger Pokémon next to them and go where it goes; **Get off** puts them beside it.
- **Hazards from moves.** A **Hazards** tool for Spikes, Toxic Spikes, Sticky Web and Stealth Rock, set by either side; shapes can become hazards or rough ground. They go off on the enemy's own turn, Sticky Web stops movement, and each comes with quick buttons.
- **Undo** for the GM, with Ctrl+Z.
- No new database rules. Where things live: a token's position (`bpos` on a sheet, `f.<cid>` and `tn.<id>` in `gm/bmap`) gains `tm` (this turn's count: which turn, squares used, the movement it started with, hazards set off) and, for a trainer, `ride`; `gm/bmap` gains `hz` and `hzs`; `meta/bmap` gains `hz` and an NPC rider's `r`. The new code is in `js/08b-battlemap-more.js`.
- `tests/t_bmap75.js` checks it.

## Battle map atmosphere: light, terrain stages and themed grids (Update 76)

- **Light.** Bright, Dim, Dark or Follow the time of day; Glow and Firestarter Pokémon, Lamp markers and (if you like) trainers give light. It works through fog of war.
- **Terrain stages.** Save versions of the terrain and switch between them mid-fight, with a quick Next stage button.
- **Themed blank grids.** Ten looks for a blank grid, drawn by the page, including a gym floor with battle lines.
- Saved maps keep the light, the stages and the look.
- No new database rules: `gm/bmap` gains `lt`, `ltt`, `st`, `stc` and `th`; `meta/bmap` gains `lt` and `th`; a lamp marker has `r`.
- `tests/t_bmap76.js` checks it.

## Placing a token with a tool left on (Update 77)

- Picking a token from **Not on the map yet** now switches off any map tool that would take the next tap (Range shapes, Paint terrain, Hazards, Add markers, Fog of war, the Ruler, lining up the grid), and the status line says which one went off. Before, a tool left on (for example Paint terrain after switching a terrain stage, or Add markers after dropping a lamp) painted, laid a hazard or dropped a marker where the foe should have gone.
- `tests/t_bmap76.js` checks it.

## Eggs the players can see (Update 78)

The GM's egg list (GM Dashboard → Eggs) now reaches the players.

- **Giving an egg.** On the GM Desk, **Give a Pokémon** has a **Give it as an egg** switch. Pick the trainer, what it hatches into, and optionally its gender, the hatch time (blank takes it from the Pokédex), who it is from (for example *Gardenia, Eterna Gym*) and what it looks like. The GM Dashboard's Eggs form takes the same species, days, gender and giver. The calendar no longer has to have a date: without one the egg keeps a count of days that **−1 day** and **+1 day** change.
- **What the player sees.** Their Pokémon page gets an **Eggs** list between the party and the box: a picture of the egg, who it is from, what it looks like, a bar and the days left (it counts down with the calendar), and *Ready to hatch!* when it is due. The Overview feed says they received an egg.
- **Mystery eggs.** Unless you tick **Tell them what's inside**, the player sees a *Mystery egg*: the species and gender stay in `gm/dash`, which players never receive. You can tell them, or hide it again, from the egg on their page.
- **Hatching** stays with the GM: **Hatch** (on their page, or the Dashboard) gives them the Pokémon, filled in from the Pokédex, with the gender you set and *Hatched from an egg from …* as how they got it. **Take it back** (tap twice) removes an egg.
- Data: the table's copy is `meta/eggs` (everyone at the table can read it, only the GM can write it, as with the rest of `meta/`), so `firestore.rules` does not change. New file: `js/09g-eggs.js`; tests: `tests/t_eggs.js`.

## Nature and moves for an egg (Update 79)

On an egg's card (on the player's Pokémon page, or **Nature and moves** on the GM Dashboard), the GM can use **Set nature and moves** to choose what it hatches with.

- **Nature.** Type a name. The 25 game natures are suggested, and one of them fills in what it raises and lowers. You can also pick the raised and lowered stats yourself.
- **Moves.** Up to six. Type a name from the move list. When the egg hatches, each move is filled in from the handbook. With **Fill any free slots with its usual moves** on (the default), the species' handbook moves fill the slots that are left, up to six, without repeats. With it off, the Pokémon hatches knowing only the moves you chose.
- All of this is GM only. It stays in `gm/dash` and never reaches the players, even on a revealed egg. The card shows the GM what the egg will hatch with.

## An egg that looks like what is inside (Update 80)

Every species now has its own egg design, worked out from its data. The shell is its first type's colour, softened toward cream. The pattern colour is its second type's colour, or a deeper shade of the first. The pattern comes from its first egg group: Field spots, Monster scales, Water waves, Bug stripes, Flying feathers, Fairy stars, Grass leaves, Human-Like a zigzag band, Mineral facets, Amorphous swirls, Dragon spines and scales. The species name decides where the spots, leaves and stars fall, so no two eggs are quite alike. About thirty eggs are hand-tuned (`EGG_OVR` in `js/09h-egg-art.js`), including the campaign's starting eggs and the Sinnoh starters.

- The GM always sees the real design, on the egg cards and as a small egg in the GM Dashboard's list.
- A player sees the design once the GM reveals the egg. A Mystery egg has a plain shell unless the GM uses **Let the shell hint at it** (on the egg, or when giving it). The shell's colours and pattern then go to the player, but the name still doesn't.
- The egg groups come from pta-extra.json. Without that file, eggs still get their type colours and a speckled pattern.

## Faction clocks on the GM Desk (Update 81)

The GM Desk has a **Faction clocks** panel, just under Table settings. Each faction has a die that shrinks toward its goal: d20, d12, d10, d8, d6, d4, goal. It starts with the campaign's seven factions (Purple Rockets, Lavender Line Freight, The Fixer, Greenhouse Collective, Highscale Management, International Police and the Pokémon League) at their starting dice, with each step's beat and sign.

- **Roll all after session** rolls every die once and counts the session. The die's top number steps it down, and the card shows that step's beat and the sign to show the players. A 1 is a setback. Under **A 1 on the die** choose the rule: confirm the 1 (a second 1 steps it up; the default), every 1 steps it up, or a 1 does nothing. A confirmed 1 at d20 tells you to run the faction's Trouble.
- On each card: **Bonus roll** (an ignored sign or accidental help), **Helped: roll twice**, **Foiled: up one**, and **Advance** / **Rewind** to move the die by hand. A faction at its goal offers **New goal (back to d20)**.
- **Edit** changes the name, side, goal, Trouble, the die it is at, and the beat and sign for every step. **Add a faction** puts a new one on at the die you pick; **Remove** asks for a second press. **Undo** takes back the last changes (on that device, until a reload).
- Every roll and change goes in the log under the clocks.
- Data: `gm/dash` (`fc` and `fclog`), GM only, so players never receive the dice, beats or signs, and `firestore.rules` does not change. New file: `js/09i-clocks.js`; tests: `tests/t_clocks.js`.

## Calendar descriptions, holy days and the new factions (Update 82)

- **Event descriptions.** When the GM adds a calendar event there are two new boxes: a **Description** everyone at the table reads, and a **GM note** only the GM sees. Existing events get a **Describe** button in the Events list that opens both. The description shows under the event in the list and on the selected day; search looks through it too. Descriptions are kept on the event in `meta/conditions`; GM notes are kept in `gm/dash` (`evn`, by event key), so they are never sent to players. Removing an event removes its note.
- **Holy days.** **Add Sinnoh's yearly calendar** now also adds Distortion Day (November 9), the twelve shrine days (Hearthome's Lantern Night on July 12 through Sunyshore's Long Light on June 27), Ascent Eve and the Coronet Ascent (May 1 to 7), each with its description and, where there is one, a GM note. Events already on the calendar are skipped, so a table that added the yearly calendar before can press it again to get just these.
- **New factions.** The GM Desk's faction clocks now start with the post-Session-Zero factions: Poketch Co. (d20), the Purple Rockets (d10), the Bottle Cap Circuit (d12), the League (d12; its goal is the bad end) and the Lake trio stirring (d20; its goal is the good end). A table that already saved the old seven sees **Switch to the new factions**: it writes the old dice to the log, swaps in the five, keeps the session count, and **Undo** brings the old ones back.

## The GM's contest panel (Update 84)

More control while a contest runs on **Contests → Live stage** (`js/05e-panel.js`). It works for 2 to 8 contestants (or more).

- **Scoreboard.** Every contestant's Heart Points **before the appeals** (introduction, Cook-Off, Visual, Dance), in **each of the five rounds**, and the **total**. The best score in each round is highlighted, and the current appealer is marked. Everyone sees it.
- **Star Points while it runs (GM).** The **★ now** column gives the Star Points each contestant would get if the contest ended now: each judge's hidden goals counted as the appeals stand (Option B), with your overrides and any extra-stage wins. **Leading** lists the goals each one is ahead on ("(tied)" when shared). The table is sorted by ★ now, then Heart Points. The goal-by-goal list with the override menus is still under **Star Points so far, by judge and goal**.
- **Showing Star Points to the table.** **Show Star Points to the table** sends a snapshot of the tally (never the goals) and players see a **★ after round N** column. Press **Update** to refresh it later, or **Hide them**.
- **Turn order.** Who has appealed this round (✓ done, gold for the appealer) and who is still to go (see Update 113). After a Scrambler it says next round is random.
- **Round controls at the top.** The start, next, skip, next round, creativity and awards buttons now sit just under the round bar. **Undo** names what it will undo and now covers every step, not only appeals: a round start (with its Rival Showcase bonus), a skip, Goes now, an introduction bonus, creativity, revealing the awards, and the nudges below. It keeps the last 20 steps on this page; recording the results clears it.
- **GM panel / Player view.** The switch shows you exactly what the players see (no hidden goals, no ★ now, no controls), and back.
- **Nudges.** The GM gets − and + on each judge's Voltage (on the judge's card) and, with **Audience Participation**, on the crowd meter, for rulings the sums don't cover; each nudge can be undone. (An overall excitement bar was tried and taken out: the crowd meter is the one that matters.)
- **The judges' goals stay in sight.** During the appeals, **Star Points so far, by judge and goal** is an open panel right under the scoreboard (it used to be folded away at the bottom), with who earns each goal and the override menus. If a judge's card says **This judge has no goals saved**, **Roll goals** gives them three, kept only in `gm/contest`.
- *Where it is kept:* `meta/contest` as before; the only new field is `sst` (the Star Points you chose to show). The goals stay in `gm/contest`. No rules change.
- `tests/t_panel.js` checks it.

## Picking contest coordinators (Update 85)

- **Pick coordinators** in **Contests → Live stage → Set up a contest** (`js/05f-entrants.js`) lists your NPC sheets with a team. Filter by **Coordinators** (the Coordinator category, or anyone on the Contest rankings), **On the Contest rankings**, or **Every NPC**, and search by name. Each row shows their place, points and ribbons on the Contest rankings, their Specialty, their Quick NPC rank, and the team they would bring.
- **Tick and Add selected**, or **Add [N] ranked coordinators [near a player's place]** to fill the field with the ranked coordinators closest to that player on the Contest rankings (or from the top of the board).
- **What adding does:**
  - loads the **saved team that fits their ribbons** (the highest "At ribbons" mark they have reached under Team growth) onto their NPC sheet, as **Load now** would;
  - enters their **best Pokémon for the contest type** (highest contest stat in it, then the highest total; two for Double Performance);
  - gives a Pokémon **with no contest stats** some: 4 for a Novice, 6 for Skilled or Specialist, 8 for Experienced, 10 for an Ace (Quick NPC rank), or otherwise 4 plus their ribbons (at most 10), leaning to their Specialty and the contest type. They are saved on the sheet when the contest opens;
  - takes their check bonus from their Quick NPC rank, as before.
- You can still swap their Pokémon and change the stats in the list below, and **Add one by hand** is still there for anyone else.
- **Typed introduction Heart Points.** During the introductions each contestant has an **Intro ♥** box next to **+1d4 intro**. Type everyone's points (real dice or your ruling) and press **Set the typed intro Heart Points**: a typed number replaces what they had for the introduction, and **Undo** takes it back.
- `tests/t_pick.js` and `tests/t_panel.js` check it.

## NPC sheets from the rankings (Update 86)

- **Make an NPC sheet** (GM) on anyone's card on the Gym or Contest rankings who has no sheet yet, and on each rival without one in the **Rivals** panel. A trainer from the field first becomes a tracked rival (as **Make a rival** does, keeping their results). The new sheet is linked to the rival, so **Pick coordinators**, Team growth and the road battles use it. Once made, the button becomes **NPC sheet**.
- **Make NPC sheets for the top [N] on this board without one** (Rivals panel) does the same for the highest-placed people who have no sheet.
- **What goes on the sheet** (`js/09j-rkmake.js`):
  - name and hometown from the board; category **Coordinator** (Contest rankings) or **Rival** (Gym rankings);
  - a **Quick NPC rank** from where they stand: on the Contest rankings 300+ CP Ace, 200+ Experienced, 50+ Skilled, under 50 Novice; on the Gym rankings their badges, as the road battles rank them. A coordinator is a **Performer**; a Gym rival is a **Type Ace** in their favourite type;
  - a **team** of 2 (Novice), 3 (Skilled), 4 (Experienced) or 6 (Ace) Pokémon: the species the field already gave them (their saved field team), topped up from Sinnoh's wild tables in their type. Natural moves come from the handbook, filled to six when the handbook data is imported;
  - for a coordinator, **contest stats** on every Pokémon: 4 (Novice) to 10 (Ace), leaning to their Specialty;
  - a note saying where they stood when it was made.
- `tests/t_rkmake.js` checks it.

## Phone menu scrolls again (Update 87)

- On phones the **Menu** drawer is now exactly as tall as the screen and scrolls inside itself, so every item (GM Dashboard, GM Desk, NPC Trainers at the bottom) can be reached. Before, an older desktop rule (`align-self:start`) made the drawer as tall as its whole list, so a swipe scrolled the page behind it instead.
- While the drawer is open the page behind it is locked (no scrolling through the dark backdrop), and a swipe that reaches the end of the menu doesn't spill over to the page. Picking an item, tapping the backdrop or Escape closes it and unlocks the page. The drawer uses the real visible height (`100dvh`) so Safari's address bar doesn't hide the last item, and leaves room for the iPhone home bar.
- `tests/t_menu.js` checks it at 390 and 360 px wide.

## Battle tournaments (Update 88)

- **Add Sinnoh's yearly calendar** now also adds twelve battle tournaments, in a new **Tournaments** category on the Calendar. Eight are in the gym towns, each with the town's own twist (Hearthome Charity Doubles, Great Marsh Mud Cup, Lighthouse Open, Dojo Ironman, Eterna Forest Cup, Canalave Harbour Doubles, Snowpoint Hail Cup, Oreburgh Pit Cup). Four are bigger events elsewhere (Halfway Cup at the Fight Area, Lake Verity Summer Open, JTV Rookie Cup, Solaceon Rental Cup).
- Every tournament has a fixed yearly date, a description with its **rules, heats and prizes** that everyone sees, and a GM note with a hook. Edit either with Describe, like any other event.
- Older events are sorted by name: the Ladder Finals now show under Tournaments; the Conference stays under League and the Lily Cup under Contests.
- The Gym board has four new results: **Won a League tournament** (+20), **Won a town tournament** (+10), **Reached a tournament final** (+8) and **Reached a tournament's top four** (+4).
- `tests/t_calev.js` checks it.

## Custom Poké Balls and seals (Update 90)

Famous trainers and coordinators in Sinnoh carry custom pieces from two rival houses: **Wrenworks** (Tobias Wren, Majolica Town, with a Sandgem counter; the best balls) and **Atelier Amaranth** (Lux Amaranth, Hearthome City; the best seals). Poketch sells perk-less knockoffs, the **Signature Series**. A trainer gets a piece from a fame invite, a prize or a favour.

- **Balls & seals** (GM menu, GM only; players have no gallery page): the two houses, what the perks do, the table's own pieces, and a gallery of famous trainers' signature balls and seals (Cynthia, Fantina, Simone Terano, the Elite Four and more to start), each drawn with its own pattern. Search filters it. The GM can **Add a famous trainer**, **Edit** (name, who, Pokémon, ball maker, perk, pattern, shell and pattern colours, bottom half, designs) and **Remove**, or **Reset to the starting list**. Saved in `gm/dash.sig`, which players never receive; until the GM changes it the starting list in `js/09k-sig.js` shows.
- **GM Desk > Custom balls and seals:** pick a trainer and Pokémon, a ball, a seal or both, the maker, the perk, the designs and how they got it (fame invite, prize, favour). It shows on the Pokémon's card, with the perk's effect; the GM can take it back there. Saved on the Pokémon as `cball` {h, d, perk, how, from, at} and `cseal` {h, d, how, from, at}.
- **Saved designs:** the GM Desk's **Start from a saved design** loads a finished design into the fields: Tessa's Atelier Amaranth tusk-crescent ball (sage now, black and gold once she evolves; Showpiece), Zazu's Amaranth Midnight Luxury ball (navy Luxury Ball look with a red stripe round the top, lined in silver; Crowd Favourite) and Iris's Growlithe ball from Wrenworks (orange with cream farm plaid; Quick Hinge). Patterns that need a third colour (tusk tips, plaid threads, wing tips, the Luxury stripe) use **Second colour**. **Middle band** colours the band round the ball (black by default) **Button** colours the button (silver by default) and **Button ring** the ring round it, in the GM Desk and in the gallery's Edit. The list is `SIG_PRESETS` in `js/09k-sig.js`.
- **On the Pokémon tab:** the little ball beside each Pokémon's ball name is drawn in the same style: its custom ball if it has one, otherwise the shop ball named in its Poké Ball field (Poké, Great, Ultra, Luxury, Premier, Dive, Net, Timer and the rest; `SIG_STOCK` in `js/09k-sig.js`). A name the app doesn't know keeps the item icon.
- **Perks:** Wrenworks balls can carry any of Homecoming, Steady Shell, Quick Hinge, Settled In, Crowd Favourite or Showpiece; Atelier Amaranth balls only the last two; folk, self-made and Poketch pieces none. A Wrenworks or Amaranth seal gives +1 Heart Point on the contest entrance, once per contest; an Amaranth seal also fills 1 box of the crowd meter.
- **Contests:** in the introduction, a player's entrant whose Pokémon wears such a seal has a **+1 ♥ seal** button (GM). It can be used once per contest and Undo takes it back.
- No change to the database rules. `tests/t_sig.js` checks it.

## Chatter: Sinnoh's social feed (Update 91)

An in-world social network the GM runs. It is called **Chatter** to start (rename it on the page). Famous trainers, the news, Poketch, the rivals and the town gossip accounts post; clips go viral; players read, react and join in.

- **Hidden until you say so.** Players have no feed in their menu until you press **Show the feed to players**. While it is hidden, nothing of it is sent to their devices. **Hide the feed from players** takes it away again.
- **Drafts and publishing (GM).** Write a post as any account (**Write a post**, or **Post as** on an account). Save it as a draft (only you see it) or publish it. Each post can reply to or quote another post, carry a **clip** (length, a written description of what it shows, and an optional still picture) and a GM note only you see. **Publish today** dates a post from the Calendar; set the in-game date yourself to backdate one. **Hide** takes a live post off the feed without deleting it.
- **Heat.** Give each post a heat: Quiet, Mild, Hot or Viral. Its likes, reposts, views and reply count climb by themselves over the in-game days after it went up (half on the first day, nearly all by day three). The table's own likes and reposts are added on top. To fix a number, type it under **Set the numbers by hand**.
- **Players.** They like and repost (saved on their own trainer sheet), open threads, reply, and write their own posts, with an optional clip. What they write goes to **Waiting for you** (the menu shows how many) until you press **Post it**, **Edit first** (it becomes your draft) or **Don't post**. Their own page lists what they sent and whether it was posted. Each trainer has an account by default; edit it under **Accounts** to change the handle or bio.
- **Trending** lists the hashtags of live posts, weighted by heat. Search finds posts, #tags and @handles; tapping a name opens that account's posts and bio.
- **Starter pack.** 20 accounts and 28 draft posts for opening week (season opening, the Solaceon send-off and raid, #FindWobble, Lantern Night, Hearthome), each with a GM note saying when to post it. Two Poketch statements cover both outcomes at the Ruins: post one and delete the other. They stay drafts until you publish them.
- *Where it is kept:* your feed (accounts, every post, drafts, notes, heat) is in `gm/feed`, which only you can read; clip stills in `gm/sni_…`. The table's copy is `meta/feed`, which only you can write: while the feed is shown it holds the live posts without your notes, and while hidden only the platform's name. A shown clip's still is copied to `mapimg/sn_…`. A player's likes, reposts and sent posts are a field (`sn`) on their own trainer sheet. **No change to the database rules.** `tests/t_feed.js` checks it.

## Shared saves can't wipe the calendar or the rankings (Update 92)

- Shared records such as `meta/conditions` (the calendar's events, the Today bar, the trip and both rankings boards) are saved whole from the page's own copy. If a save happened before that copy had arrived from the database, the empty copy replaced everything: the GM's own calendar events, the field trainers and the rivals were lost.
- Now a page remembers which records it has received. Until a record has arrived, a save **merges** into what is stored instead of replacing it, so nothing already saved is lost. Once it has arrived, saves work as before.
- **Add Sinnoh's yearly calendar** waits ("The calendar is still loading") until the calendar has arrived.
- `tests/t_guard.js` checks it (and fails on the old code).

## Egg −1 day / +1 day always moves the count and the bar (Update 93)

- On an egg card (the trainer's Pokémon page), **−1 day** and **+1 day** now always start from the days the card shows, so the number and the bar change every time.
- Before, they could do nothing visible: an egg with a due day kept counting from its hatch time when the calendar had no date (the buttons moved the hidden due day), an overdue egg stayed "Ready to hatch!" however often +1 was pressed, and the bar of an egg given with no calendar date never filled.
- With a calendar date, the due day is set from today. Without one, the count is kept on the egg (`left`, also in the players' copy) and any due day moves with it. The bar's full length only grows, so pressing −1 fills it.
- `tests/t_eggday.js` checks it.

## No more endless "Saving…" (Update 94)

- With an egg given and the GM page open in two windows (or on two devices), the page kept saving and redrawing every second or so, which shut any open dropdown.
- Cause: the GM's page republishes the players' copy of the eggs (`meta/eggs`) whenever it looks different. The database hands a record back with its keys in sorted order, so a plain text compare always saw a difference: each window answered the other's save with one of its own, back and forth.
- The eggs and the Chatter feed's table copies are now compared with the keys sorted (`shCanon`, as the shops already were), so a copy that only differs in key order is left alone.
- The test database (`tests/fake.js`) now returns keys sorted, like Firestore. `tests/t_publoop.js` checks it.

## The Valor Circuit rule on the calendar (Update 95)

- The four Valor Circuit qualifiers (Millhall, Greenhouse Hall, Crossroads, Sunrise Hall) now say what they are worth: a win earns that hall's normal ribbon, and anyone who wins two gets a Grand Festival spot even if they are short on ribbons.
- It shows on calendars that already had the qualifiers, with nothing to press. A description the GM has written stays, and Describe can change or clear it.
- `tests/t_calev.js` checks it.

## Winter boats to the Halfway Cup (Update 96)

- Nothing sailed to the Battle Resort in winter, so nobody could reach the Halfway Cup (January 2 to 4). Two boats now run every day from December 28 to January 8, both ways: the icebreaker *Winter Bell* from Snowpoint (16 hours) and the *Amaranth Queen* from Sunyshore (20 hours).
- Both dock at the Fight Area itself, because the road there from Battle Resort Port takes weeks.
- They show under "Sailing" on those days of the calendar, and trips can use them.
- The travel planner now counts the days until a part-year boat sails, says when it next leaves, and picks another way if that is quicker.
- `tests/t_cupboats.js` checks it.

## A Boats panel on the calendar page (Update 97)

- The boats were only named in a small line under a picked day. The Calendar page now has a Boats panel, just below the calendar, that everyone sees: every boat, the two harbors, the hours, when it runs and when it next sails. The winter boats to the Halfway Cup come first.
- `tests/t_cupboats.js` checks it.

## The Boats panel follows the day you pick (Update 98)

- The panel always described today, so clicking through the calendar made the alternate-day Badge Ferry look as if it sailed daily. It now shows the picked day (named at the top of the panel), or today if none is picked. The schedules themselves did not change.
- `tests/t_cupboats.js` checks it.

## Poké Balls in Marquise's pixel art, and template balls (Update 99)

- `js/09k0-ballart.js` holds Marquise's Poké Ball pixel art (two sheets, 2026-12-25), each ball on a 56 x 56 grid (`SIG_SPR`), plus Tessa's and Zazu's balls drawn in the same style.
- Shop balls (all 28 in the art) are drawn straight from it on the Pokémon tab (`sigStock` adds `spr`).
- **Template balls** (Marquise, 2026-12-25): on the GM Desk and in the gallery editor, a custom ball starts from a **Template ball**, any ball in the art or Tessa's or Zazu's. Each of its parts (`SIG_FACET`: the top's colours, band, bottom, button) has its own colour picker. A part keeps the art's light and shade in its new colour, and **Back to the art's colours** undoes the changes. A ball saves `tpl` and `fc` (one colour per part, blank = as drawn). This replaces the old pattern and colour fields. Balls made before keep their look until the GM picks a template for them.
- Saved designs: Tessa = her dragon-scales ball (sage, red edges, cream bottom; after she evolves: black scales edged in gold). Zazu = Midnight Luxury (navy, red stripe lined in silver, white bottom). Both were approved by Marquise.
- `tests/t_sig.js` checks it.

## Famous balls on template balls (Update 100)

- Every famous ball in the gallery is now a template ball from Marquise's art, in its old colours: Cynthia = Ultra (black, gold), Fantina = Master (plum), Simone = Premier (white, gold band), Aaron = Heavy (amber), Volkner = Fast (storm grey, yellow bolt), Flint = Lure (red, orange), Lucian = Moon (grey, parchment), Klevin = Love (pink, gold), Marina = Net (sky blue, white), Gardenia = Friend (greens), Ilya = Ultra (black, silver: a replica of Cynthia's), Saffi = Sport (orange, yellow), Cap = Safari (khaki, red). Madame Delphine has only a seal.
- A table that saved its gallery before this gets the new looks too (`sigRestyle`), unless the GM had changed that ball's colours.
- Band fix (Marquise, 2026-12-25): on balls with a black band, the template's **Band** part now runs on past the right of the button, so a new band colour changes both sides (it used to change only the left).
- Saved design (Marquise chose 2026-12-25): Impala's Golett = "the ancient seal", a Wrenworks Moon Ball in pale weathered clay with an amber crescent, perk Steady Shell.
- Saved design (Marquise chose 2026-12-25): Impala's Elekid = "plug and socket", a Wrenworks Net Ball, yellow wiring and band on a black shell, perk Quick Hinge.
- Saved design (Marquise chose 2026-12-25): Iris's Buneary = "ear tufts", a Wrenworks Great Ball in brown with cream sweeps, perk Settled In.
- Fix: on black-band balls, coloured pixels of the top next to the button now belong to the top's part, not the button, so they take the new colour.

## Enamel pin badges (Update 101)

- The eight Gym badges are now gold-rimmed enamel pins (Marquise chose this style, 2026-12-25), each with its own shape: Coal = split coal with a glowing fossil spiral, Forest = oak leaves and an acorn, Cobble = stacked stones with a red belt, Relic = a theatre mask with ghost flame, Ring = a toadstool circle, Mine = an anchor with pick arms and a gear, Icicle = icicles under a snowbank, Gull = a gull crossing the sun.
- The badge case shows the eight pins in a tray, replacing the round puzzle medal of Update 47. A badge not won yet is its dark shape. Tapping a pin marks it won or takes it back, as before.
- The badge band on the League Card and the badge row on the trainer card use small versions of the same pins.
- Nothing saved changed: the badges and their dates stay under the same internal names.
- The art is in `js/09a0-badgeart.js`; `tests/t_badge.js` checks it.

## The contest cruise, and your own boats (Update 102)

- **Contest cruise.** "Contest Cruise aboard the Amaranth Queen", 9 to 12 October, from Sunyshore and back. A table that already has the yearly calendar gets it with one button in the Boats panel, which adds only that event. Any event with "cruise" in its name shows in the panel on its dates.
- **Your own boats.** The GM can add, edit and remove boats at the bottom of the Boats panel: name, harbors, hours, how often it sails (every day, every other day, certain weekdays), an optional season, and one way or both. Players see them. The travel planner, trips and the calendar's "Sailing" line use them. They are kept in `meta/conditions` as `boats`; rivals' travel does not use them.
- The planner now says so when a boat has no sailing in the next year, instead of counting a year's wait.
- `tests/t_ownboats.js` checks it.

## Opposing trainers in the turn order (Update 103)

- **NPC trainers can join a battle themselves**, as the players' trainers do. On the Battle page, under **NPC trainers**, tap the trainer's own button, or **Add trainer and team** for everyone at once (**Pokémon only** works as before). An NPC's sheet has **Add the trainer to the battle**.
- They act on their own Speed and have their own HP, status and stats, copied from the NPC's sheet (20 HP and Speed 2 if the sheet was never filled in, as on most Quick NPCs; **Edit HP and stats** in their row changes it for this battle). Damage is not written back to the sheet.
- An NPC the table has not met shows as "Trainer A" until you tick **Name**. One already shown to the table keeps their name and picture. Health is hidden until you choose the bar or the numbers.
- **Abilities** (GM only): their features sit on their row in the turn order, in full and with use dots for a Quick NPC's limited ones, without opening it. **Hide** folds them to their names. On the map they show when it is the trainer's turn or their token is selected.
- They take no slot in Singles, Doubles or Tag, are never benched, and are left out of the catch calculator. On the map their existing trainer token shows their HP to the GM and lights up on their turn.
- **Allies** works for them too.
- Data: a foe sheet with `tr: true` in `gm/battle`, and `tr: 1` on the public row in `meta/battle`. No new database rules.
- `tests/t_npctrainer.js` checks it.

## Players attack from the battle screen (Update 104)

- A player's Pokémon has its **moves on the Battle page**: use dots, dice, effect text, and a **Use** button with the same roll form as its card (target, type advantage, bonuses, advantage, typed dice). Its passives fold away underneath, and its Mega panel is there too.
- On that Pokémon's turn its player sees the moves straight away; at other times they are under **Details**. On the **Map** they show on its turn, or when its token is selected.
- Only the Pokémon's own player and the GM see and use them. Hits go to the GM to apply, as before.
- `tests/t_btmoves.js` checks it.

## NPC pictures on the battle map (Update 105)

- An NPC trainer's token, riding or not, shows their picture in the frame set on their sheet (it always drew a letter before). The GM always sees it. The table sees it only when the NPC is shown and **Picture** is ticked.
- `tests/t_nttoken.js` checks it.

## Battle map zoom, and a tracker in the map window (Update 106)

- **Zoom** on the battle map and in the map window: **−** and **+** from Fit to 600%, a two-finger pinch, or Ctrl/⌘ with the wheel. The spot under the pointer stays put. Tap the number to fit the whole map again. Drag the ground with a mouse to slide a zoomed map. Each window keeps its own zoom.
- **Map window:** a **tracker** down the side (underneath on a narrow window) with the round, the turn order, who is acting, health bars, status and stages. The player view hides foes' health and names until the GM shows them, as on the Battle page. In the GM view it has **Next turn**. **Hide tracker** gives the map the whole window; the choice is remembered on that device.
- The tracker also lists the **field conditions**: what each does, where it is and how many rounds are left.
- **Damage and healing** float over a token on the map and in the window when its health changes ("−12", "+8"). A foe whose health is shown as a bar only gets "Hit" or "Healed"; one whose health is hidden shows nothing.
- An opposing trainer's token shows the players a health bar once the GM shows their health.
- Fix: a field condition centred on a hidden foe is now named by what the players call it ("around Foe A"); it used to give the foe's real name away.
- `tests/t_mapwin.js` and `tests/t_mapfx.js` check it.

## Field guide in the Pokédex (Update 107)

- Every Pokédex entry has a **Field guide** panel with the overview and habitat text from The World of Pokémon, a fan site, credited with a link.
- The text comes from the author's site each time, so no copy is kept here and the author's edits show up. If the site moves or renames its files, the panel says it could not load and the rest of the entry still works.
- The site's files run in a sandboxed frame that cannot reach the page, the sign-in or the database. Only plain text comes back. Test: `tests/t_dexguide.js`.

## Fuller field guide (Update 108)

- Pokédex entries now show **height and weight** beside the types, and the Field guide panel adds **Diet**, **Care**, **Caution** and **Behavior**. Most legendaries have no such notes on the site, and the panel says so.
- The **Game entry** panel is gone, and the Pokédex no longer reads descriptions from PokeAPI. The "Penguin Pokémon" line under the name now comes from the field guide.

## Monster die in the Pokédex (Update 109)

- Each handbook entry in the Pokédex shows the species' **Monster die** (d4 to d12) beside its size and weight, and each form shows its own. Players see it wherever they can already see the entry's stats. Legendaries have no die in the handbook, so theirs is left out. Test: `tests/t_dexdie.js`.

## Limits on a proficiency (Update 110)

- When the Pokédex limits a proficiency ("Punches, no Electric or Ice moves", "Poison, Melee Attacks Only"), the entry spells it out, with type chips for left-out types. The moves it keeps out are named under that list and no longer count as teachable anywhere: the Pokédex, TMs, breeding, the Moves page and NPC move filling. A move another of its proficiencies allows is still fine.
- A TM and the Moves page say why a move is refused.
- With `pta-extra.json` version 2 or newer, Martial opens only its own list, because that Pokédex prints Punches and Kicks as separate proficiencies.
- The left-out types come from `pta-extra.json` version 3 (GM Desk, Handbook data). Test: `tests/t_proflimit.js`.

## Normal Block follows the Pokédex (Update 111)

- With `pta-extra.json` version 2 or newer, only Pokémon whose entry lists Normal Block can be taught from it. The older file still gives it to every Normal type. Test: `tests/t_proflimit.js`.

## Clearer Pokémon pictures in battle (Update 112)

- On the battle map a Pokémon stands on a colored base instead of inside a circle: blue for the party, red for foes, gold on its turn. It is drawn a little taller than its square, and whoever stands lower on the map is drawn in front. Health bars are always on top.
- Trainers, uploaded pictures and foes whose picture is hidden keep the round frame.
- The map, turn order, field slots and map-window tracker use sharp artwork (PokeAPI's HOME set) with the empty edges trimmed off in the browser (`monFig` in `js/01-core.js`). Until it loads, or if it can't, the old sprite shows. Test: `tests/t_figs.js`.

## Contest turn order follows the handbook (Update 113)

- There is no fixed order in a round (Player's Handbook p. 154). Contestants appeal as they step up. If several want to go at once, the fastest Pokémon goes first. If nobody does, the judges ask whoever has the most Heart Points, with Speed breaking ties. Before this, rounds 2 to 5 always ran from most Heart Points to fewest, and round 1 in entry order.
- **Stepping up:** under **Turn order**, a player presses **I want to go next** on their own screen, and the GM presses **Wants to go** for an NPC (or a player). **Take back** undoes it. Anyone who isn't picked stays stepped up for the rest of the round.
- **Calling:** stepping up only marks who wants to go; the appeal starts when the GM presses **Call**. That button names who the rule picks and why, and sits both at the top of the stage and under the list in **Turn order** (Update 114). **Goes now** still calls anyone.
- **Scrambler:** the next round's order is random and everyone must follow it, so stepping up and **Goes now** are off for that round.
- *Where it is kept:* `trainers/<uid>.ctgo` for players, `meta/contest.vol` for NPCs, `meta/contest.so` for a scrambled round. No rules change. Tests: `tests/t_stage.js`, `tests/t_panel.js`.

## Clicks that land while the page updates (Update 114)

- When new data arrives while a button is held down, the page now waits for the button to come up (1.5 seconds at most) before it redraws. Before this, the redraw replaced the button mid-press and the click was lost, on any page. `scheduleRender` in `js/01-core.js`; test: `tests/t_stage.js`.

## The contest stage view (Update 115)

- **Contests > Live stage** opens with a picture of the contest: the hall's own stage, every contestant's Pokémon, the judges' table and the crowd. It follows the contest by itself. Whoever is appealing gets the spotlight and keeps it, with the Heart Points they won, until the next contestant is called.
- **Judges:** each face follows that judge's Voltage, from bored at 0 to electrified at 5. Every judge in the judge pack has their own drawing, matched by their key in the pack, and a typed name gets a plain one.
- **Crowd:** it reacts to the last appeal, or follows the crowd meter in a contest with Audience Participation. At the awards the winner stands under confetti.
- **GM controls:** **Close the curtain** and **Backdrop** (any of the 17 stages, for a hall you added or a Grand Festival). Undo leaves both alone.
- **Stage window** opens only the picture and the scores in a window of its own, for a second screen or a TV. **Hide the stage view** hides it on that device only.
- It shows only what the table may already see: no hidden goals and no Star Points.
- A map window or stage window left open on the GM's sign-in no longer scores players' appeals as well, so an appeal can't be counted twice.
- *Where it is kept:* `meta/contest.vcur` (curtain) and `meta/contest.vstg` (backdrop). No rules change. Files: `js/05g-view.js`, `js/05g0-viewart.js`, `art/contest/`. Test: `tests/t_view.js`.

## Favorite berries, and a treat calculator (Update 116)

- **Nature is a list now.** Picking one on a Pokémon's sheet also sets the stats it raises and lowers. A nature the table made up stays in the list and leaves the stats alone.
- **Likes and dislikes:** the sheet shows the flavor the nature likes and the one it dislikes (Player's Handbook p. 111), with the matching berries. Common berries come first; a button shows the rarer ones. A berry with both flavors is left out. A Mint changes stats, not taste, so the flavors follow the nature's name.
- **Held berries and the Shop:** a note beside a held berry says if the Pokémon likes it, and each berry in the Shop names who in the buyer's party likes or dislikes it.
- **Contests > Treats:** pick up to four berries, roll or type a Perform, Medicine or Sleight of Hand check, and see the treat's flavor and value and what each party Pokémon would gain (p. 170). **Feed** writes the contest points and takes the berries out of the bag; **Undo** puts the last one back. *Palette Pleaser* and *Contest Coating* on the trainer's sheet are picked up.
- Table rulings, where the handbook is silent: a treat with a liked and a disliked flavor gets no change; when three or more flavors tie, the maker picks two; near the limit, a two-flavor treat splits the points that are left.
- The Pokémon page uses the same sharp artwork as the battle map. Uploaded pictures stay as they are.
- *Where it is kept:* nothing new is stored and no rules change. Code: `js/09m-berries.js`; test: `tests/t_berries.js`.

## Latin names and research notes (Update 118)

- Each Pokédex entry shows the species' **Latin name** under its name, and the Field guide panel ends with **Research notes**. Both come from The World of Pokémon, like the rest of the field guide, and are not stored.
- Both are given once per evolution family, so Piplup, Prinplup and Empoleon share them. About 120 species, mostly legendaries, have neither on the site, and their entries leave them out.

## Battle map packs (Update 119)

- **Battle > Map settings > Saved maps > Import a map pack** adds a file of ready-made maps to the library, each with its picture, grid, walls, rough ground and GM-only markers. A map with the same name is replaced, so a newer pack can be imported over an old one.
- The library now holds **30 maps** (it was 6, then 12 in Update 119; 30 since Update 120), so several packs fit at once. Pictures are only loaded when a map is used.
- **The picture already shows the terrain:** a new map setting for drawn maps. Painted walls, water and rough ground keep working (movement, attack shapes, line of sight) but are not drawn over the picture. They appear while the GM paints terrain.
- Packs are kept out of the repository, because they can hold spoilers.
- *Where it is kept:* `config/bsc_<id>` and `config/bsi_<id>_<n>`, like any saved map, plus `tq` on the map. No rules change. Code: `bmPackImport` in `js/08-battlemap.js`; test: `tests/t_mappack.js`.

## Pictures that come back (Update 121)

- A Pokémon or item picture that failed to load once, such as during a short connection drop, used to stay blank until the page was reloaded. Now the app tries a **second source** (jsDelivr's copy of the same PokeAPI pictures) straight away.
- If both fail, it tries again by itself after 20 seconds, then less often, and at once when the device is back online.
- *Where it is kept:* nothing new is stored and no rules change. Code: `SPR_BAD` and `sprOk` in `js/01-core.js`; test: `tests/t_sprites.js`.

## No battle styles on the rankings (Update 122)

- The **Gym circuit** rankings no longer show battle styles (Aggressor, Defender, Generalist, Trickster, Specialist, Showman) to anyone, the GM included: no Style column, no style search, no Style choice when adding a rival or on an NPC sheet's Rankings box, and no "Won against their label" result.
- **Contest circuit** specialties (Cool, Beauty, Cute, Clever, Tough) are unchanged.
- *Where it is kept:* styles already saved, and the ones the generated field has, stay as hidden data, because team growth uses them to pick Pokémon and moves; everyone's team stays as it was. Nothing is deleted and no rules change. Code: `rkShowLab` in `js/10-calendar-main.js`; test: `tests/t_styles.js`.

## Ribbons that match the points (Update 123)

- On the **Contest circuit** rankings, the field and tracked rivals started with last season's points but showed 0 ribbons. They now show the **ribbons and contests behind those points** (up to 8 ribbons from last season), plus everything from this season.
- Tapping a name splits it: *This season* and *Last season*.
- **Pick coordinators** and saved teams marked "At ribbons" use the same number, so a coordinator who wins ribbons now reaches their later saved teams.
- Players are not changed: their ribbons are still only the ones they have won. Points and places stay as they were.
- *Where it is kept:* nothing new is stored; it is worked out from the starting points each time. No rules change. Code: `rkPast` and `rkConTot` in `js/10-calendar-main.js`; test: `tests/t_conrib.js`.

## Big moments (Update 124)

A full-screen reveal plays when an egg hatches, a Pokémon evolves, or a trainer wins a Gym badge or a contest ribbon. The GM records these exactly as before: Hatch, the badge and ribbon cases, Awards and the contest stage all set it off, and so does a player's own Evolve button.

- **Its player** sees it by itself, at once or the next time they open the app, one after another if several are waiting. They tap the egg open and can name the hatchling there. It never interrupts typing, and Skip or Escape closes it for good. Closing the browser halfway plays it again next time.
- **Everyone else** gets a Watch button in the Big moments panel on the Overview. Players see what it is only after its owner has watched it; the GM can watch any time. Watching changes nothing.
- Taking a badge or ribbon back, or undoing an evolution, takes its reveal back too. Awarding something the trainer already has plays nothing. With reduced motion turned on, the animations are left out.
- The GM can Remove any moment from the panel (Update 125). An unwatched one then never plays for its player. Undo puts back the last one removed, until the page is reloaded. Only the reveal goes: the badge, ribbon or Pokémon stays.

*Where it is kept:* `trainers/<uid>.mm` (the last 12 moments) and `trainers/<uid>.mmsn` (the ones its player has seen). No rules change. Nothing from before this update plays.

*Code:* `js/09n-moments.js`; styles under "Update 124" in `index.html`. *Test:* `t_moments.js`.

## Chatter accounts for players without a trainer sheet (Update 126)

Anyone at the table can now post on Chatter, even without a trainer sheet, once you give them an account.

- **Chatter > Accounts:** add an account (or edit one) and pick the player under **Played by**. The list shows every trainer and every member who has joined the table, marked "(no trainer sheet)" where that applies. One account per player: picking a player for one account takes them off any other. Their card says who plays it.
- **The player** then sees the composer, likes, reposts and replies exactly like a player with a sheet, posting as that account. Without an account they are told to ask you for one. Their posts still wait under **Waiting for you**.
- A player with a sheet can be given a different account the same way; their old posts keep their old name.
- *Where it is kept:* a sheetless player's likes, reposts and sent posts go in a new small document, `chatter/<their account ID>`; players with a sheet still use the `sn` field on it. **This update changes the database rules** (one new block, `chatter`): publish the new `firestore.rules` in the Firebase console (Firestore → Rules → paste → Publish). Until you do, players with a sheet work as before, and a sheetless player's likes and posts are refused. `tests/t_feed.js` checks it.
