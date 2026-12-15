> **Sample content.** Placeholder copy so the Writing templates can be previewed with a realistic length. It is not indexed and should be replaced or deleted before launch.

There's a version of the AI-in-design conversation that's all about replacement: will it draw the screens, write the copy, run the research. I find that framing less useful than a narrower question. Where in the loop of *understand, make, test, learn* does a model actually save me time without making the work worse?

After a year of using these tools daily, my answer is: mostly at the edges of the loop, rarely in the middle.

## The loop, briefly

Every design project I work on cycles through the same four moves:

1. **Understand** the problem, the people and the constraints.
2. **Make** something concrete enough to react to.
3. **Test** it against real use or real data.
4. **Learn** what changed and feed it back into the next turn.

The middle two are where taste and judgment live. The outer two are where a lot of the hours go, and where most of those hours are reading, sorting and summarizing.

![A four-part loop where the top and bottom segments glow and the side segments are drawn as calm outlines.](/assets/img/posts/sample-ai-in-the-design-loop/loop-edges.png "The loop, with the stages where a model helps most lit up.")

## Where it helps

**Synthesis at the start.** Give a model forty support tickets and ask it to cluster them, and you'll get a decent first pass in seconds. It won't be right, but correcting a draft is faster than starting from a blank wall of sticky notes. The key is treating the output as a hypothesis, then checking three or four clusters against the raw tickets yourself.

![A pile of notes sorted by a small glowing assistant into four colored groups, with a hand picking one group to check.](/assets/img/posts/sample-ai-in-the-design-loop/synthesis.png "A first-pass clustering is a hypothesis. Pick a cluster and check it against the raw notes.")

**Variations in the middle.** Once I've made a decision, generating ten versions of an empty state, an error message or a table header is a good use of a model. I still choose, and I usually rewrite, but the breadth helps me see options I'd have skipped.

**Plumbing at the end.** Turning design decisions into tokens, writing the first version of a component's documentation, or converting a spreadsheet of findings into a readable summary: tedious, well-defined work where a model is fast and mistakes are easy to spot.

## Where it doesn't

> If I can't tell whether the output is good, I shouldn't be the one asking a model to make it.

That's the rule I keep coming back to. Models are confident, and in design the cost of a confident wrong answer is high, because it looks finished. A few places I've stopped using them:

- **Deciding what to build.** Prioritization depends on context a model doesn't have: politics, history, what the team can actually ship.
- **Usability judgments.** A model can tell you a flow "follows best practices." It can't tell you that your users read the second button as the primary one.
- **Final copy for sensitive moments.** Error messages about money or health need a human who has thought about the person reading them.

## A working setup

What this looks like day to day:

| Stage | What I hand to a model | What I keep |
| --- | --- | --- |
| Understand | Raw notes, tickets, transcripts | Choosing which patterns matter |
| Make | A decided direction, asking for variations | The decision itself |
| Test | Writing test scripts and tasks | Watching sessions, reading faces |
| Learn | First-draft summaries and docs | The conclusions and the next bet |

The pattern is consistent: the model gets the volume, I keep the verdict.

---

None of this is settled. The tools change every few months, and some of the "doesn't help" list may move. But the question stays the same, and it's a useful one to ask of any new tool: which part of the loop does this make faster, and does it make that part worse?
