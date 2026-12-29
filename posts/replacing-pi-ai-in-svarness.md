---
date: 2026-12-27
title: 'Removing the Pi dependencies from Svarness'
tags: ['pi', 'coding-agents', 'developer-experience']
is_private: false
---

<!-- cspell:ignore svarness codemode earendil paoloricciuti -->

When I started working on [Svarness] on the 5th of December, I just
wanted to have a play around with Svelte in the terminal. Shout-out to
[Paolo Ricciuti] for his work on custom renderers in Svelte!

I'd already been using Pi for [my-pi] (essentially a Pi wrapper), so I
used it here as well.

A week or so later, I was asking for an audit of all the
`@earendil-works` packages I was using in the project. 😅

> this is essentially just pi with a skin on at this point lol!

I [took the Pi coding agent, agent core and TUI out] on the 13th. At
that point, I was using `pi-ai` directly. I could make a request to a
model and get a response back without having to implement that for
each of the providers myself.

## Why am I changing the whole project for an extension?

One of the things I wanted to be able to do in Svarness was something
I was already doing in Pi. Looking back through my Claude Code
sessions, this is how I described it on the 7th of December:

> hey, this doesn't do X, can you make me an extension to do it?

The idea was that the agent could read the docs that came with
Svarness and make the extension. Then I could just `/reload` and use
it.

So if I could do that, why was I building features into Svarness when
I could write them as extensions myself?

On the 15th, I got [the bundled extensions using the same public API].
By the 17th, I'd [stopped bundling eight extensions] with Svarness.
One of those was Collaboration. I could get the agents in different
sessions into a room together, and I wanted a Slack-style interface
where I could chat with them.

So I asked Claude what it'd change to do that. It came back with a
list of suggestions, mostly in the collaboration extension. I say
_mostly_ because this was my next message:

> what folders, list them

Claude:

> Six folders would change, plus docs:

Me:

> if I'm adding to an extension why change the whole project?

There was a bit of a problem with the API I had at the time. I could
open [the room history] and follow the conversation in a panel. If I
wanted to join in, I had to close the thing I was reading to type a
reply. 😅

On one attempt at implementing the chat room, I ended up with bits of
it dotted around the project. I was looking at a `timeline.svelte`
component in the terminal app and asking why it was in there if the
only thing using it was the collaboration extension.

I got the agent to revert the changes.

Now, say you'd installed Svarness and asked it to make you that
extension. You're hardly going to want it editing the source code for
Svarness as well, are you?

## What did I actually need from the harness?

At one point, I asked the agent if I could delete the `extensions/`
folder and still have a working coding harness.

I'd [renamed `ExtensionApi` to `HarnessApi`] on the 18th. So, going
back to the chat room, what did I need to add to `HarnessApi` that
_anyone_ writing an extension could use?

In this instance, I needed a way to open a full-screen view I could
interact with. What a room looked like, who was in it and how I
replied to a message could all live in the extension.

So I [added `ctx.ui.view()`] first, then [built the chat interface]
using it. A couple of days later, I was using the same thing to look
at a Git diff and browse a SQLite database.

Throughout all of this, I was still using `pi-ai` to make requests to
the model. I didn't need to replace it to make a chat room. But I was
asking much the same question about the Pi packages I had left. What
was I actually getting from each of them?

## What would it take to build my own?

I asked the agent what it would take to write my own replacements.
These were its estimates for one developer:

- `pi-codemode`: one to two weeks.
- `pi-mcp`: two to four weeks.
- `pi-ai`: two to four months.

So, let's have a go at Code Mode then. 😅

After going through Pi's implementation in a bit more detail, the
agent upped its estimate to two to four weeks. I got it to go off and
do an experiment in `/tmp` so I could have a look at it.

How long did it take? The agent reckoned about 17 minutes for the
working prototype, including the integration, benchmarks and tests. I
still had work to do before I could ship it, but I could already get
it into my editor and go through the diff.

I've [gone through the Code Mode changes] separately. I swapped that
one out on Christmas Eve.

On Christmas Day, I [replaced `pi-mcp`]. This is where having the
extensions separate came in handy. The MCP extension was already
[registering tools with Svarness] through `HarnessApi`. How it
connected to an MCP server was up to the extension. I could change the
client it used without changing how the harness got those tools.

Then on Boxing Day, I [took `pi-ai` out]. That one was very much part
of the harness. I'd gone from wanting to have a play with Svelte in
the terminal to looking after the whole thing, right down to logging
in with a provider and making the requests to the model.

## Whose job is it when a provider changes something?

Well, it's my job now!

Earlier in December, when I wanted to use GPT-6.3 Astra, I [updated
the Pi packages] to get it. Now I'm the one checking upstream for
changes to the providers and keeping the model catalogue up to date.

The good thing about that is I can do it when I want to. Say a new
model drops for a provider Svarness already supports. If it's on
[models.dev], I can [compare it with the catalogue] in Svarness and
add it as soon as I want to use it.

What's quite funny, looking back through those sessions, is that one
of the first things I wanted to do with my own coding harness was to
be able to ask it to make me an extension, much like I could with Pi.

I've managed to get rid of all the Pi packages and keep that bit. 😅

[Svarness]: https://github.com/svarness/svarness
[Paolo Ricciuti]: https://github.com/paoloricciuti
[my-pi]: /posts/building-my-pi-claude-code-alternative-with-pi
[took the Pi coding agent, agent core and TUI out]:
	https://github.com/svarness/svarness/commit/359106d02ff86d04df035ea0e3f0c84ddaa67e5d
[the bundled extensions using the same public API]:
	https://github.com/svarness/svarness/commit/045c5bbf8bd42e8885a0bfc4f53289fbb68772e2
[the room history]:
	https://github.com/svarness/svarness/blob/38548f86a853f80c349b05a73eeffe28cb725d3c/docs/agents.md#L50-L54
[stopped bundling eight extensions]:
	https://github.com/svarness/svarness/commit/8c6cb0beb348849f5451142620885ad9da7db861
[renamed `ExtensionApi` to `HarnessApi`]:
	https://github.com/svarness/svarness/commit/38548f86a853f80c349b05a73eeffe28cb725d3c
[added `ctx.ui.view()`]:
	https://github.com/svarness/svarness/commit/af7c083745caa5c6ec1efbe283e7e17981a9223f
[built the chat interface]:
	https://github.com/svarness/svarness/pull/792
[gone through the Code Mode changes]:
	/posts/making-my-own-code-mode-in-svarness
[replaced `pi-mcp`]:
	https://github.com/svarness/svarness/commit/d1ad30bc255b6a0b76b019fdde70f8392bc36b62
[registering tools with Svarness]:
	https://github.com/svarness/svarness/blob/d1ad30bc255b6a0b76b019fdde70f8392bc36b62/extensions/mcp/src/registration.ts#L60-L68
[took `pi-ai` out]:
	https://github.com/svarness/svarness/commit/ac7b043ff844711887781d32d5998245a58eed5c
[updated the Pi packages]:
	https://github.com/svarness/svarness/commit/89b885cbc40fd4b620fcdd7ca80bedfc856aff13
[models.dev]: https://models.dev
[compare it with the catalogue]:
	https://github.com/svarness/svarness/tree/main/packages/ai/catalog
