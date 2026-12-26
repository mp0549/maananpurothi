# The map

The drawing behind `/map` (`src/pages/map.astro`). The previous version is still in
`src/components/marauder` (`MarauderMap.astro`, `MapCeremony.astro`), no longer used by
the live page.

- `pen.ts`: the ink pen and the plan-wall tracer
- `parts.ts`: reusable drawings (trees, towers, books, owls)
- `grounds.ts`: floor plan, forest, lakes
- `landmarks.ts`: one drawing per destination
- `places.ts`: destinations, positions, and who walks the map
- `Unfold.astro`, `unfold.ts`: the sealed packet that opens into the map
- `ink-in.ts`: draws the map stroke by stroke once it's open
- `sheet.css`: paper grain and fold lines, shared by the packet and the map

The unfold plays at `/map?ceremony=1`. Clear `archives-visited` from local storage to
see the longer first-visit version again. All timings
are in `FIRST` and `AGAIN` at the top of `unfold.ts`; in dev, `__unfold(3400)` in the
console freezes it at that millisecond.

## Later: friends' names on the map

Not built yet. The idea is to have friends' names wander the map, each linking to
their website, to go with the friends section planned for the home page.

- Use `src/data/explorers.json` for both, so names and links live in one place. It
  already has the list, and `"enabled": false` hides the home page section.
- On the map, a friend is another entry in `walkers` (`places.ts`): a name on a
  ribbon plus a route. The ribbon would need to become a real link, reachable by
  keyboard, and easy to click while moving (pause on hover and focus).
- Check with each person before their name goes up.
- Decide: everyone at once, or a few at random per visit?

## Rules we've agreed

- Every home page destination is on the map, and none dominates.
- Personal nods carry no words and are never pointed out. If you notice, you notice.
- New places, characters or labels get pitched before they're drawn.

<details>
<summary>The nods (spoilers)</summary>

Guitar and piano; a chess game left mid-move; a wok and a tin of Oreos in the
kitchens; a coffee pipe running to the Workshop; pots of bare soil at the
Greenhouses; a karate mat and half a basketball court; a trail through the woods;
two lakes with an isthmus (Madison); a room with far too many locks; a cat.

</details>
