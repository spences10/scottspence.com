---
date: 2026-12-19
title: Playing OpenTUI recordings on the web
tags: ['svelte', 'animation']
is_private: false
---

<!-- cspell:ignore svarness opentui ahhhgh Werker showreel -->

I've used variations of this prompt on quite a few projects now:

> make a dynamic 30-second motion graphics video that shows what an
> incredible motion designer you are, like it's your showreel for a
> résumé. go all out. this is for this project

I used it with Claude Opus 5.5 for the [my-pi] homepage back in
October. Looking back through the session, I'd asked for 15 seconds
for that one.

I was going to tell you that the video is still on the homepage. I've
just had a look at the git history. 😅

- 21:01 [Replace the logo with a video].
- 21:26 [Replace the video with a canvas].

That lasted all of 25 minutes, lol!

These days I can just ask the model to make me a showreel and off it
goes. You can go a bit overboard with this though, which is what I did
with [Werker] and then again with [Svarness].

## Why am I making videos of my own components?

By the time I'd got light and dark versions of the six demos for
Werker I had about 14 MB of video sitting in the reels folder. You
weren't downloading all 14 MB when you opened the page, but every time
I changed the UI I had the videos to redo as well.

Now, I was using the actual components from the project to make the
videos. Why don't I just use the components on the page?

That's [what I ended up doing with Werker]. I've got a little app in
the monorepo that runs through the examples using the components with
made-up data.

So when I came to do the [Svarness homepage] I did much the same
thing. Now, Svarness runs in the terminal, but at the time I also had
a browser version of it.

## "ahhhgh! the reels!!"

I was quite happy using Svarness in the terminal. I know a lot of
people prefer a GUI, so I'd built what I was calling the browser twin.
You'd start Svarness in the terminal and open that session in your
browser. I know, opening the terminal to use a web version of it, lol!

I was having a bit of a job keeping the two at feature parity. So I
was going through what would be involved in getting rid of the browser
twin when I remembered what I was using for the demos on the homepage.
😅

Looking back through the session, this was my next message:

> ahhhgh! the reels!! wait is playwright used for testing the terminal
> components?

I was thinking, could I use Playwright to put the terminal components
together for the reels? I opened up another session and asked for a
few different ways of doing it so I could have a look at what they'd
look like.

Once I'd seen the preview I was happy to go ahead with the Canvas
version and get rid of the browser twin.

## So what am I recording now?

With Werker I started off recording the components and ended up just
playing them on the page. With Svarness I've gone the other way.

The bit I was after when I asked about Playwright was actually in
`opentui-svelte`. I can use `testRender` to [run through the examples]
in the actual terminal app without opening a terminal window.

As the conversation plays out I save the rows of text that change,
along with where the cursor and mouse pointer are. That's the
recording. It's a JSON file.

In the browser I [draw those rows on a canvas]. So if all that's
changed is the line the agent's typing on, that's the only row I need
to put in the next frame of the recording.

## Who's moving the mouse?

If you [watch the showreel][Svarness homepage] there's a bit where the
mouse pointer moves over to `Edited total.mjs` and clicks it to show
the diff.

This is [how I recorded that bit]:

```ts
await tape.click('▸ Edited total.mjs', '@@');
```

There's no mouse position in there. I know what I want to click on, so
I [look for that text] in the terminal, find the row and column it's
on and move OpenTUI's mock mouse over to it. After the click I wait
for the `@@` in the diff to appear.

That comes in handy when I record the same demo for phones. I run it
again in a narrower terminal and `Edited total.mjs` ends up three rows
further down. Because I'm looking for the text, I can use the same
`tape.click()` for both recordings.

By the time you're watching it in the browser, the click's already
happened. I'm just using the positions I recorded to [draw the
pointer] on the canvas and put a little circle round it when it
clicks.

[my-pi]: https://my-pi.dev
[Replace the logo with a video]:
	https://github.com/spences10/my-pi/commit/fb8cf4a7f74d346019cc8c14ff762dea6d894432
[Replace the video with a canvas]:
	https://github.com/spences10/my-pi/commit/6b51e89f7d3a20446574289fbf8ef3c016abd400
[Werker]: https://werker.cloud
[Svarness]: https://github.com/svarness/svarness
[what I ended up doing with Werker]:
	/posts/werker-open-source-self-hosted-ai-agents#the-landing-page
[Svarness homepage]: https://svarness.com
[run through the examples]:
	https://github.com/svarness/svarness/blob/bb9086959cfd1868b12946bc85d1ca998903daa5/apps/terminal/capture.ts#L151-L204
[draw those rows on a canvas]:
	https://github.com/svarness/svarness/tree/main/apps/reels
[how I recorded that bit]:
	https://github.com/svarness/svarness/blob/bb9086959cfd1868b12946bc85d1ca998903daa5/apps/terminal/capture.ts#L198-L204
[look for that text]:
	https://github.com/svarness/svarness/blob/bb9086959cfd1868b12946bc85d1ca998903daa5/apps/terminal/capture-tape.ts#L87-L104
[draw the pointer]:
	https://github.com/svarness/svarness/blob/bb9086959cfd1868b12946bc85d1ca998903daa5/apps/reels/src/render.ts#L79-L110
