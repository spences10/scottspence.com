---
date: 2026-12-04
title: 'Werker: Open Source Self-Hosted AI Agents'
tags: ['ai', 'orchestration', 'pi', 'sveltekit']
is_private: false
---

<!-- cspell:ignore Werker Svortie Daytona gVisor Jev Kagi Firecrawl Linkup -->

Ok, so, the thing with AI these days is that everyone's got an idea
and everyone _now_ has the tools to build it. The cost of execution is
zero. Well, apart from your time and the cost of your AI provider
subscription, but you get the idea!

I've built [Werker](https://werker.cloud). It's the successor to
[Svortie](https://svortie.com), it's open source, over on
[GitHub](https://github.com/werker-ai/werker). Open source was the
first reason I made it, but there were some things with Svortie I
wanted to make good.

It's something I've wanted to get out there for a while, and I'm quite
happy with it.

## What it does

Instead of cobbling together a workflow of things you want to do, you
tell it what you want. Type it out, or speak to it (the dictation is
OpenAI key at the moment I've not tried out other providers yet).

You can be vague. A model with the reasoning turned up works out what
it needs to know, asks you follow-up questions, then shows you a
brief. Once you agree on that it builds the agent, workflow, or
creates a factory, saves it and runs it in a sandbox. If you'd rather
not answer follow-up questions there's a "just do it now" button.

It's saved in Werker, so you can run it again, edit it, or put it on a
schedule.

## What Svortie did

Svortie did that too. I started it in February, and it was Anthropic
only. A higher reasoning model would map out the workflow from the
schema that was available. I did it that way so it was structured, and
it could build out either an agent or a workflow and save it.

Then Haiku would run it. The bigger model had already worked out all
the steps, so it was essentially passing off a prompt to Haiku, which
was cheaper.

I liked that. Do the thinking once, then run it on something cheap.

## Not everyone wants to use Anthropic

That's the main reason for Werker. I did add other providers
(Fireworks) to Svortie later on, but I was still the one picking the
models. If you were using Svortie you got what I'd chosen.

In Werker you bring your own API keys. I've currently got OpenAI,
Fireworks, OpenRouter and TypeSafe configured, along with Firecrawl,
Exa and Kagi for search, and probably some others I can't think of
right now. You can have as many or as few as you want.

## Three places to run your agents

Svortie was Daytona only. I wanted Werker to be something you could
self-host, so there are three options at the moment:

- **Docker with gVisor**, on your own server
- **Daytona**, hosted
- **Docker Cloud Sandboxes**, hosted

Each run gets its own sandbox, which is thrown away afterwards.

## Keys and secrets

I didn't want setting it up to be `.env` config hell. If you're
self-hosting, your provider keys don't go in a `.env` file. You add
them in the app, under Admin > Connections, and the internal secrets
are generated for you when you run the install script.

When you save a key, the web app encrypts it and can't read it back.
Only the worker can open it, and it's never shown again. Same goes for
any other secret you add in there, like the key for Daytona.

The sandbox doesn't get the key either. Say you've added an OpenAI
key. The model calls are made by the worker, outside the sandbox. If
code in the sandbox needs to call one of your services, with Docker
and gVisor it's given a reference to the connection, and a gateway
outside the sandbox adds the real key on the way out. On Daytona and
Docker Cloud Sandboxes there's no gateway yet, so it doesn't get the
key or a reference.

There's also a GitHub App. You create it from the same Connections
page, then pick which repos it can use, and that's what the sandboxes
can get at. They only ever hold a stand-in for the token, which is
swapped for the real one on the way to GitHub.

## Factories

Factories are the new hotness! I knew I could take what I'd learnt
from making Svortie and adapt it.

A factory (in Werker) is a saved team of agents. There's a lead, and
up to four teams with a lead each. You talk to the lead in a room, it
hands the work out, the members can ask each other things, and they
ask you when you're the only one who'd know you can `@` any team
member or the whole team.

I'm quite happy with how teams work in it. It's also the part that's
still changing the most.

## Code Mode and Pi

The agents in Werker run on Pi. Not the terminal app, the libraries
underneath it, so you never see Pi, you see the runs in Werker.

That means Code Mode is in there too. I wrote about
[understanding Code Mode](/posts/understanding-code-mode-by-building-with-it)
in November. Instead of making one tool call at a time, the agent
writes a script that calls the tools it's been given and returns only
what it needs. Anything that runs commands still happens in the run's
sandbox.

## Equipment

This one's important, and I brought the idea over from Svortie.

Once an agent has worked out how to do a job, it can save the
procedure: the commands, the code and the checks that worked. That's
its equipment. The next time it runs it's given that, so it isn't
figuring out the same thing from scratch. If the procedure turns out
to be wrong, it corrects it and the new one gets saved.

There's still a model in the loop for now. Running the saved procedure
without one is where the real saving would be, and I haven't built
that yet.

## Decision models

Decision models like Jev are first-class citizens in Werker. A model
spends turns on small decisions, and a lot of them are just yes or no.
If you've got a decision model configured, Werker asks that instead.
If you haven't, it carries on without it.

So when you describe something new, it checks whether you've already
got a saved agent or workflow that does it. In a factory room it can
tell that a message isn't for a member, so that member doesn't spend a
model turn reading it. A workflow step can use it to decide what
happens next.

Then there's classification on larger sets of data. Say there's a
messy CSV that's been sent off to a sandbox. The agent can use Jev to
help define what's good and bad in there before letting the model
loose on it.

Models these days are fantastic at this sort of thing anyway, so a lot
of the time it might not be needed. I tested that one. On 300 short
messages, and then on 5,000 long support tickets, the agent got all
ten answers with or without it, and using it didn't save anything. On
the tickets the agent wrote code to filter the file first, and never
read the whole thing.

Where it should help is when what you're after isn't in words a script
can match. I haven't tested that yet. It's there if it's needed.

## Knowing what it did

There's observability in there, so you can see the trace for each run,
what it called, the tokens and an estimated cost. There's also an
audit log of who, or what, did something.

RBAC is in there for adding users too, with owner, admin, member and
viewer roles.

A few other bits:

- **Projects:** the files from a run are kept, with history
- **Versions:** changes to agents, workflows and factories are kept,
  and you can restore an earlier one
- **Durable runs:** if a worker falls over, the run carries on without
  redoing the steps it finished

## The landing page

I'm quite proud of the landing page on
[werker.cloud](https://werker.cloud).

It was a collection of MP4s made from the actual app. Six of them,
each in light and dark, and that gets heavy. I didn't want to be
sending a load of video to GitHub, or to anyone visiting the page.

The videos were already being made from the real components, by a
Reels app I have in the monorepo. So why record them at all? Now that
app plays the actual components, with made-up data, in an iframe on
the landing page. Each one is a script that clicks and types its way
through.

|                                    | Videos           | Live reels                                           |
| ---------------------------------- | ---------------- | ---------------------------------------------------- |
| In the build                       | about 14 MB      | about 3 MB, plus 0.5 MB of stills                    |
| First screen, hero played          | about 1 MB       | about 1 MB                                           |
| Scrolling every section, one theme | about 7 MB       | about 1.1 MB                                         |
| Re-recording adds to git           | about 14 MB a go | nothing for a UI change, up to 0.5 MB for new stills |

The live column for page loads is everything on the page, the video
column is just the video. I measured it on the built site, served
locally and compressed, counting each file once.

The first screen isn't much lighter than the hero video was. The
saving comes as you scroll, because all six reels share most of their
code, and in git. The whole built site is 5 MB, and that's every file
on it, not what you download.

The stills are what you see before a reel starts. They're lossless
WebP, so they match the first frame exactly and there's no colour
change when it plays.

There's also a check in CI that plays them all, so if I change the app
and break one I'll know about it.

## Why give it away?

I made Svortie live in February. One or two people used it and no one
paid for anything 😅, lol! (See opening statement about ideas are
cheap and execution is zero now!) It's a demo site for me now. I'll
click into it and show people, but signups are closed and I guess
it'll be decommissioned eventually.

So, you know, this is why I open sourced Werker. The world can have
it, and I'm going to have my own version.

What I'm hoping is that if there's any traction, and people find a use
for it, they'll be happy to support me by going through me to host it
for them. I don't know, I'm still working it out!

I'm going to be dogfooding it in the coming days and weeks to work out
costs. I'll either use the GitHub App, or add a way to pass the `gh`
CLI to the sandboxes, so I can make a job that assesses the issues on
the Werker repo (85 at the time of writing) and decides what to work
on next. It'll probably use Jev as the classifier there for that, and
I'll be keeping an eye on the traces and correcting if not.

Then I can have a team (a factory) work through the issues and submit
PRs back to the project. That needs the `gh` CLI bit, which isn't
finished. Whatever comes out of it gets fed back into Werker.

## Where it is now

The first commit was 8 November, and I lost most of a week of that to
being in Ljubljana, emceeing for Svelte Summit. I got back on the 22nd
and I've been working on it since. So it's about two weeks of actual
work.

I put my own version live on 30 November, on a server I run with
Coolify. I'm running stuff on there and working things out as I go
along at the moment.

It's MIT licensed, so you can self-host it, use it with your own team,
and white label it. Further down the line I'll be letting people come
and use my hosted one, once I've worked out pricing, and organisations
will be able to use it for themselves too.

It's early, and it isn't hardened for a public deployment yet. If you
want to have a go, start with the
[self-hosting guide](https://github.com/werker-ai/werker/blob/main/docs/self-hosting.md),
and [open an issue](https://github.com/werker-ai/werker/issues) when
something breaks.
