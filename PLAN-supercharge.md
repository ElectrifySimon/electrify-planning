# Supercharging the story page: plan for approval

Target: `https://electrifysimon.github.io/electrify-planning/` becomes the reference page a planner opens when they ask "why does the shape of demand change my plan, and what do I do about it".

Current page state: hero, TL;DR with the 23% to 35% share line, factors matrix, eleven profile views, four sector cards, five model asks, dashboard link, citation, about. Good bones, thin argument: it lists what exists rather than carrying a case from evidence to action.

## The narrative spine

**One claim: the plan is decided in the hour, not in the year.**

Every act answers the next question a sceptical planner would ask, in order. No act recaps the one before it.

| Act | Question it answers | Claim it lands | Main visual | Data |
|---|---|---|---|---|
| 1. The hour is the unit | Why does this matter now? | Electricity's share of final energy rises from 23% to 35% by 2035, so the timing of that new load enters every capacity decision. | Share-of-energy band with the 23 to 35 step, plus a 24 hour curve showing the same energy at two shapes | Report text, verified |
| 2. Where a shape comes from | What makes one country's curve differ from another's? | Four drivers set the shape: technology choice, behaviour, flexibility and climate, and they weigh differently in each sector. | Driver grid, four sectors by four drivers, each cell carrying the example question | Matrix already in page, Redesign |
| 3. The same country, seven curves | Why one curve is not enough? | A national year holds a winter average, a summer week, a duck curve day and a rare peak, and the plan has to survive all of them. | Scroll-linked sequence through the profile gallery, with a fixed side rail naming what changes | Figures 1 to 5, 13, 14, 19 |
| 4. What the shape does to the grid | Where does the difficulty actually sit? | Wind and solar cut residual demand to 1.7 GW at their best hour while 99% of the year stays above 10 GW, so the ramp and the residual set capacity. | Three panel build: demand, then generation, then residual, animated in sequence | Figures 3, 4, 5 |
| 5. What the models miss | Why do good models still get this wrong? | Long-term models often carry a handful of time slices and a flat shape, which hides the ramp the system is built for. | Resolution strip: 8,760 hours against 12 slices against 4 seasons, same year, same load | Chapter 2 text, figures 9 and 25 where they apply |
| 6. Five asks, one method | What does a planner do on Monday? | Build profiles up from end uses, split flexible from inflexible, proxy where data is thin and test a range. | Checklist that ticks as the reader scrolls, each ask carrying the sentence and a link to the chart that proves it | Report section 2.3 |
| 7. What changes | What does this buy? | Capacity, storage and network decisions move when the profile moves, and the page closes on the dashboard as the working tool. | Comparison strip: two systems sized on two profiles, then the dashboard hand-off | To verify against report before build |

## What gets added beyond the current page

1. A left-hand reading rail on desktop that names the act, replaces the current tab strip on long scroll, and keeps the dashboard one click away.
2. A short opening argument, 80 words, replacing the TL;DR block. The 23 to 35 line stays, carried inside act 1.
3. Three new infographics: the share-of-energy step, the resolution strip, and the flexibility ladder by timescale (seconds to seasons, technologies named).
4. The driver grid rebuilt from a table into an interactive 4 by 4 grid, hover reveals the example question, click filters the gallery.
5. Act 4 built as a three-step animation: demand, then generation by source, then residual. Same axis throughout, so the subtraction is visible.
6. The eleven shapes gallery converted to a scroll sequence with the side rail, plus a small index so a reader can jump to one curve.
7. A closing block that hands over the dashboard with two named starting points rather than a generic button.

## What stays

The five model asks, the sector evidence, the citation, the about block. Their wording gets the work-prose pass, not a rewrite from zero.

## Constraints I will hold

- Every number recomputed from the workbook at build time, never copied from the report caption.
- Claims only where the report makes them; where the report is silent, the panel carries a measurement line and no claim.
- The page keeps its 390px behaviour: no chart wider than its column, no legend pagination, no text under 12px on phones.
- No build notes in the page text.

## Two options

**A. Full seven-act page, three build passes.** Roughly 2,200 to 2,600 words of body copy, eight graphics, one new interaction model. Highest ceiling, most work.

**B. Five acts, two build passes.** Merge acts 2 and 3, drop the closing comparison, keep 1,600 words and five graphics. Faster, still a real argument.

Recommendation: A, because the gap the page has now is narrative, not decoration, and act 4 is the one a planner remembers. Option B leaves the strongest proof out.

## What I need from you

1. Pick A or B.
2. Confirm the closing act: does the report claim what changes in capacity and storage, or should act 7 stay a method and tool close? I will check the text either way, but I do not want to promise a claim the report does not make.
3. Say whether the page should name the eleven countries or cases in the gallery, or stay generic.
