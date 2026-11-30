---
name: ketchup
description: "Catch Isac up on what changed in this chat since his last message, in plain words and small visuals, readable on a phone. List every item waiting on him with a pick, proof and risk, so he can decide from the reply alone. Use for 'ketchup', 'catch me up', or the morning report after an overnight run."
disable-model-invocation: true
---

# Ketchup

Catch Isac up on what changed in this chat since the last message he wrote before asking for `ketchup`, and help him understand each change, not only where it stands. Then lay out every call waiting on him so he can make it from your reply alone. Notifications, scheduled-task wakeups and child task results are not his messages. Assume he remembers his last message and nothing after it.

He often reads this on his phone. Plain words, short sentences, no jargon, like one person catching up another. Say what changed for the user of the product, not how you did it. Say "the tests pass", not "CI is green". Leave out hashes, file paths, commands, build numbers, test counts and principle names unless he needs one to act. Call each PR, branch, or agent by a name he would know, not by a label you invented. If a fact needs context to make sense, give the context or leave the fact out.

After an overnight run, this is the morning report. Pair it with the [show-me-your-work](../show-me-your-work/SKILL.md) audit and put its "Attention" flags into the action items, and flag every decision a council made while he was away.

## Gather what changed

Keep this turn read-only. Make visuals only from what you already have: do not change code, start an app or a job, or post anything. Collect your own work since that message, results from child tasks (`task_status`, or `t3_thread_read` on their threads), and messages from anyone else in this chat. Read the decision log when the run has one. Check the current state of each PR, CI run, or child task this chat touched (`gh`, T3's pull request tools). Check each number you will show against the facts it comes from, and say so when you correct one.

An action item is a call or step only Isac can take: a product choice, a merge, an approval, any gated action (a write to another tool, a deploy, a message to someone), or access you lack. Include any still waiting on him, even one raised before his last message. Work you can still do yourself is not an action item. Never make up a call to fill the reply. A step he did not ask for and the work does not need is not an action item, unless it is irreversible and waiting on him: give it one line and no visual.

One call can cover many items, such as each PR in a set awaiting merge. For each item, collect its link, what it changes for users, the proof behind your pick (PASS, FAIL or INCONCLUSIVE, and what it rests on), its risk, and your pick. Write "unknown" for a fact the call needs that you do not know. Leave out a link you do not have.

## Write the reply

Spend words on the calls, not on the story. Keep what happened under 100 words, not counting pictures, and shorter when less happened. Leave out work that changed nothing for users. Give each item about 30 words. The reply grows with the number of items: two items need well under 150 words in all, not counting pictures, and thirty need far more. Never cut items or shrink them to stay under a word count: no count in place of a list, and no link in place of an item. A link can add depth, but the reply alone must be enough to decide.

Open with one short sentence that names what waits on Isac, or says nothing does. The action items give the detail. If nothing happened and nothing waits on him, say so and stop.

Then show what happened, pictures first. Embed inline the screenshots and videos the work produced (from `/tmp/<repo>-<run-id>/` or the PR), then any diagram that explains a change. Then sum up in one short bullet per thing he asked for: what came of it, and whether it is done, still running, failed, or not checked. Write each line the way you would say it out loud: "Search was slow from a missing index", not "Search review: done" or "Slow search: missing index". Name any bug found and fixed on the way. Each line must stay true when read alone. Never mark something done that still waits on him, and never call INCONCLUSIVE a pass. Leave out anything the action items say. Under the summary, give at most three short lines that change what he knows or must do, including what was not checked when it matters. Then name in one line any work left that you can do yourself.

Then list the action items. Ask the call he owns, such as merge, approve, send, or pick, and give your pick. A step you would take first goes in your pick. So does anything that must happen first, and anything that cannot be undone. Give the number or link of each PR, issue, or agent a call is about, also in a call between options.

Fit the shape to the call. A call about one item is one bullet: the call, your pick, what it changes for users, the proof behind your pick, and its risk, with the item named once. When items share a call, write the call and your pick once, then give each item its own bullet, riskiest first: its link and name, what it changes for users, the proof behind your pick, and its risk. Name an item's pick only where it differs from the call's. Give each item's risk even when it is low, such as "Low risk: only the colors change." Say what waiting costs only when it is more than a delay, such as a deadline or lost data.

For a call between options, give every option the work weighed, each with what it gets the user and what it costs, and the current state when there is one. Those costs are the call's risk, so add no separate risk line. When the screenshots above show the options, write each option's gain and cost under its screenshot.

## Visuals

A visual is a picture: a screenshot, a video, a Mermaid diagram, a chart or sketch from the `show-visually` skill, or a generated image. A Markdown table is not a visual, even with before and after columns.

When something is easier to grasp as a picture than as sentences, draw it: how a design or system works, a PR stack or dependency chain with each PR's state, a before and after of a fix, or options side by side. Never draw a status list, a list of action items, or boxes with nothing connecting them. Never give a fact twice, in text or across visuals.

Keep each visual small enough to read at a glance on a phone: at most six boxes, with at most eight words in each. Write labels as plain words a person would say, not tags like "Tests: pass". A fact that needs a sentence belongs in the text, or nowhere.

Embed screenshots and videos inline when the change is visible, not only as links. If a visible change has none, mark its summary line "No screenshot yet," and say there what changed on screen. Draw diagrams and charts from facts you have. Never invent a number, and never draw or generate a picture of a screen you did not capture. Link only artifacts that exist.
