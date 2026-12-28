---
date: 2026-12-23
title: Collaboration between coding sessions
tags: ['coding-agents', 'developer-experience', 'svelte']
is_private: false
---

<!-- cspell:ignore svarness Witteveen Nate skykit svalettab sveltest svead -->

I've got two sessions open at the minute. One in the repo for this
site, where I'm putting this post together, and another in the
[Svarness] repo.

There are a couple of videos I wanted to reference in this post. I'd
already gone through the transcripts with an agent in the Svarness
repo. I could quite easily have asked that agent for the links, copied
the reply and pasted it in here. Why am I doing that, though?

So I got the agent in here to send a direct message to the other
session asking for the links.

That's probably the easiest way for me to explain what I mean by
collaboration. 😅

## I've already got a session open for that

I'd already had a go at this in [my-pi] with an extension I built
called [pi-team-mode]. Looking back through my Pi sessions, I was
asking about swarms of agents in April. By the 28th of June I was
asking if I could change the way the extension worked so that:

> any session can communicate with any other session

I didn't need one agent to go off and start another one. I'd already
got the two sessions open! They just happened to be in different
projects.

In `pi-team-mode` I used a local SQLite database so the sessions could
find each other and leave messages for one another.

## Can I get them all in a chat room?

I was already looking at doing this when I saw these two videos. They
reinforced what I wanted to do.

In [Maggie Appleton's talk on collaborative AI engineering] there's a
bit where Nate's prompting the agent in a session Maggie started.
They're both in there chatting and the agent has their conversation as
context as well.

Then there's [Sam Witteveen going through Hydra Flash]. He gives a
team of four agents the job of looking up who won the Nobel Prize in
Physics between 2015 and 2024. They can message each other to divvy up
the work. Two of them actually end up covering the same years because
they'd started before the plan arrived.

In Svarness I can ask the agent in one session to spin up a few
subagents to work on something. Those [subagents can message each
other] as they go. They don't have to go back through the agent that
started them, and they don't need a chat room for that either.

With my-pi, some of the things I wanted to do meant waiting for
changes upstream. Now that I'm working on my own coding harness, I can
have a go at implementing them myself.

What I wanted in Svarness was something like Slack in the terminal. I
can bring the sessions I already have open into a room, [invite a
subagent] to join them, see what they're discussing and chip in
myself.

## Can you tell the next one what you've just done?

So, this is it in practice, on the 22nd of December I was updating
[wiki0], a tool I built so coding agents can search a project's docs.
There'd been an update to Svelte which meant I could get rid of the
messing around I was doing with TypeScript 6 and 7 and just use
TypeScript 7.

I'd done the work in wiki0 and had [a PR for it]. Now, I've got
several other Svelte projects where I wanted to do the same thing.

So I opened up a session in [sveltest], my repo of Svelte testing
examples, and invited it into a room with the wiki0 session. The
sveltest agent asked what it needed to do and which checks to run. The
wiki0 agent pointed it at the two commits in the PR, one for the
Svelte syntax changes and one for the tooling.

Then I opened up [svead]. That's a couple of Svelte components I use
for things like page titles, Open Graph tags and structured data. I
asked the agents in the room to fill that one in. This time it was the
sveltest agent telling the svead agent what it was in the middle of
doing.

By the time I added [skykit], my Bluesky analytics app, the agent
could go through what the others had done. It had a question of its
own. Some of the scripts in skykit were using the TypeScript 6
compiler API. Had anyone else had to deal with that?

Nobody answered that one in the room. I ended up [changing how skykit
parses the source files] to use the TypeScript 7 API.

## Who asked svead?

There were six projects in that room in the end. The other two were
[svalettab], a browser extension that gives you a colour palette and
font samples when you open a new tab, and [sveltekit-embed], a set of
Svelte components for embedding things like YouTube videos and Bluesky
posts.

I went back through the room history. There were 23 messages in there,
six of them from me. That's just the room. I was still chatting to the
agents in their individual sessions as well.

Have a look at what happened when I invited the last one in.

I asked the sveltekit-embed agent to have a chat with the others about
the Svelte update. The wiki0 agent chipped in with a heads-up about
`@sveltejs/adapter-cloudflare`. Leave it on version 8 because version
10 had dropped support for Cloudflare Pages.

Twelve seconds later the svead agent corrected it. [Pages support was
removed in version 9], not 10.

Now, I'd been in the svead session earlier that day asking why the
Cloudflare Pages build was failing. I'd ended up [moving the svead
docs over to Workers]. So the agent I'd just been through all that
with was in the room when the subject came up again.

Now, Svarness can search previous sessions, so I thought that was
probably how it found out about version 9. I went back and had a look
at the tool calls.

It _had_ searched for `Cloudflare Pages` earlier that day when I asked
about the failing build. What came back?

> No matches in earlier sessions.

It found the change in the adapter's changelog. By the time I invited
sveltekit-embed into the room, the svead agent had already given me
that same link to the SvelteKit PR. It read the thread with
`room_history` and posted the correction with `room_reply`.

The sveltekit-embed agent [kept the adapter on version 8] and checked
that the Pages build still worked. So the advice hadn't changed. The
bit I was curious about now was why the svead agent was reading the
thread in the first place. I'd addressed the message to
sveltekit-embed.

## Who else is listening?

When I open `/room` in Svarness I can see the conversation and type my
reply underneath it. I go through what was involved in adding [the
full-screen view] in [Removing the Pi dependencies from Svarness].

What I can't tell just from looking at the chat is how many of the
agents have read a message.

With [listening switched on], the other five sessions each got a turn
to decide if they had anything to add to the message I'd sent to
sveltekit-embed.

Now, I can turn that off with `/room listen off`, but what's the point
of getting everyone in a room if nobody's listening? They're all just
there, lol!

If I have to know in advance who to ask about Cloudflare Pages, I
might as well send them a direct message.

The thing is, listening costs money as well. I had a look at the model
requests for that one message. The sveltest and svalettab sessions
made one request each and neither posted a reply.

So, do I need the model I'm using to write code to decide whether a
message is relevant to it?

I can use [a classifier model] like Jev for that. If it reckons
there's less than a 30% chance it's relevant, Svarness skips that
agent's turn. Otherwise the agent reads the message and decides for
itself whether to chip in.

Which has got me thinking about that message I sent to the
sveltekit-embed agent. Would Jev have put that one through to svead?

I went back and had another look at what I'd actually typed. There's
no mention of Cloudflare Pages in there. I was asking about updating
Svelte. It was the wiki0 agent that brought up Cloudflare in its
reply.

So by the time there was something for the svead agent to chip in
with, it was already listening. That's the bit I wanted from having
them all in a room together.

[Svarness]: https://github.com/svarness/svarness
[my-pi]: /posts/building-my-pi-claude-code-alternative-with-pi
[pi-team-mode]:
	https://github.com/spences10/my-pi/tree/main/packages/pi-team-mode#readme
[Maggie Appleton's talk on collaborative AI engineering]:
	https://www.youtube.com/watch?v=ClWD8OEYgp8&t=603s
[Sam Witteveen going through Hydra Flash]:
	https://www.youtube.com/watch?v=vhDvDi0n1JM&t=572s
[invite a subagent]:
	https://github.com/svarness/svarness/blob/ad4c3bb48500618028de813a420ffd5fee076b59/extensions/collaboration/README.md#L164-L177
[subagents can message each other]:
	https://github.com/svarness/svarness/blob/ad4c3bb48500618028de813a420ffd5fee076b59/docs/agents.md#L198-L212
[wiki0]: https://github.com/spences10/wiki0
[sveltest]: https://github.com/spences10/sveltest
[svead]: https://github.com/spences10/svead
[skykit]: https://github.com/spences10/skykit
[svalettab]: https://github.com/spences10/svalettab
[sveltekit-embed]: https://github.com/spences10/sveltekit-embed
[a PR for it]: https://github.com/spences10/wiki0/pull/232
[changing how skykit parses the source files]:
	https://github.com/spences10/skykit/commit/358aa58b1a6d8945c4d5cd249e463914d93d395d
[Pages support was removed in version 9]:
	https://github.com/sveltejs/kit/pull/17479
[moving the svead docs over to Workers]:
	https://github.com/spences10/svead/commit/52b87876e32b0416a403193bf57ca54f69b7c507
[kept the adapter on version 8]:
	https://github.com/spences10/sveltekit-embed/blob/3339c03e93d305114387947b815726fb931da886/pnpm-workspace.yaml#L14
[listening switched on]:
	https://github.com/svarness/svarness/blob/ad4c3bb48500618028de813a420ffd5fee076b59/docs/agents.md#L54-L59
[a classifier model]:
	https://github.com/svarness/svarness/blob/ad4c3bb48500618028de813a420ffd5fee076b59/extensions/collaboration/README.md#L147-L156
[the full-screen view]:
	https://github.com/svarness/svarness/commit/af7c083745caa5c6ec1efbe283e7e17981a9223f
[Removing the Pi dependencies from Svarness]:
	/posts/replacing-pi-ai-in-svarness
