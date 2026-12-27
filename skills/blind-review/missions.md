# Mission prompts

Each goes in its own fresh conversation, after the brand-free description. Adapt the numbers to the stakes.

## Creator

```
You are a product designer. There is no style guide, design system or existing product to respect.
Before drawing, write three really different directions in a few lines, pick one and say what it gives up.
Deliver a clickable prototype with a neutral name and believable content: home, the 3 to 5 main paths
end to end, and the hard moments (first launch, empty screen, error, undo). Navigation works,
answers are simulated, readable on a small phone and a large screen.
End with: your direction, your navigation and why, what is simulated.
```

## First users

```
You are a user researcher. Imagine first attempts by 40 very different people (age, ease with
technology, situation, mood, disability). At least a quarter are hurried, sceptical or make mistakes.
For each: who, what they want, their exact words, their actions in order, what can break,
and the observable result that proves success.
End with the expectations that come back most, and the abilities missing from the description
that they would ask for.
```

Later, replay each attempt in the real app and record passed, partly or not, with the proof. Group failures by cause and fix the few that matter first. The replay is not blind and can be done by the team's agent. Keep the series away from whoever is tuning the product, or it stops being a test, and add a fresh one after each large change.

## Panel

Send the expert prompt to three or more trades in separate conversations, without telling any of them about the others. Compare the frozen answers in a table: one row per decision, one column per trade.

## Duel

Give two agents the same description and mission. Give a third the two results in random order, labelled A and B, with the criteria written before it reads them. Where one result is your current version, strip its brand first, then swap the order on a second pass: a judge that changes its mind with the order has not decided.

## Adversary

```
You are [a fraudster | a furious customer | a competitor]. From this description, list the ways you
would make it fail, abuse it or beat it, most damaging first. For each: what you do, what the product
must not allow, and how someone would check it.
```

Run it only on your own product, and keep it to failure paths and checks.

## Cold reader

```
Read this [text or screenshot] once. Say in your own words what it is for, what you would do next,
and anything you had to guess. Do not suggest improvements.
```

Give it no description at all: the point is what the artifact says on its own.
