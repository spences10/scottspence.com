---
date: 2026-12-25
title: Making my own Code Mode in Svarness
tags: ['pi', 'coding-agents', 'javascript', 'svarness']
is_private: false
---

<!-- cspell:ignore svarness codemode earendil QuickJS wasi Werker DeepSeek -->

When I [wrote about Code Mode in November] I was just getting my head
around it. I've since made my own coding harness and my own
implementation of Code Mode, lol!

So, I was going through the dependencies I had on Pi in [Svarness].
One of those was `@earendil-works/pi-codemode`. Now, I knew Pi was
using QuickJS, so what exactly was I getting from `pi-codemode` that I
couldn't do myself with [`quickjs-wasi`]?

More to the point, if I'm going to do my own implementation, what can
I improve on?

## What was I getting from Pi?

I asked the agent to go through the version of `pi-codemode` I had
installed. It had [one runtime dependency]. `quickjs-wasi`.

Have a guess what the one runtime dependency of `@svarness/codemode`
is. 😅

`quickjs-wasi` gives me a JavaScript engine I can run in WebAssembly.
What it doesn't know anything about is how to read a file in the
project I've got open in Svarness.

Say the model writes a script that calls `tools.read()`. I'd already
written the code to read the file. I gave Pi that function and a name
for it. Pi made it available to the script, passed the arguments back
out to Svarness and got the result back into the script.

[Pi was also starting a Node worker thread] for each script, creating
a fresh QuickJS instance in it and getting rid of the worker when the
script finished.

That last bit came up when I asked what I could improve on. The agent
suggested:

> I'd investigate a warm worker pool with disposable VMs.

My reply:

> ok, would a worker pool potentially take up more memory though?

## It does, yeah

I got the agent to go off and build it in `/tmp` so I could try it out
alongside Pi's implementation.

One of the [benchmarks] was filtering 500 rows. With Pi the median
time was about 26 ms. With my implementation it was about 25 ms.

So where's the improvement there?

Well, that's with a new worker for each script. With a worker that was
already up and running, the same filter took about 6 ms. The script
still got a fresh QuickJS instance each time.

<!-- PR #935: median filter times 26.16 / 24.77 / 5.81 ms. Median process RSS after a burst 107.8 / 137.6 MiB. -->

As for the memory, keeping two workers hanging around after a burst of
calls used about 30 MiB more than Pi. So in Svarness I [keep up to two
workers] and get rid of them after ten seconds of inactivity.

So if the model takes eleven seconds to come back with another script
and nothing else has used the worker, I'm starting a new one again.

## Why am I splitting a string to get an ID?

Once I'd [swapped out the package] I went back to the agent to ask if
I'd actually done all the things we'd discussed or if that was just
the first pass.

There's a bit in the November post about the [SQLite context sidecar]
I built for my-pi. I've got [one in Svarness] as well. If I run my
tests and get thousands of lines of output, the model gets a preview
and an ID it can use to get at the saved output.

Here's a bit of [a test I had before I took Pi's Code Mode out]. The
script's looking for a test run with the word `needle` in the output.

```js
const hits = await tools.context_search({ query: 'needle' });
const stored = await tools.context_get({ id: hits.split(' ')[0] });
```

That `hits.split(' ')[0]` is to get the ID of the first result.

I already had the ID! I'd put it at the start of a line of text and
then had the model write some JavaScript to split the text up to get
it back out again.

That was [how I'd wired the tools up in Svarness]. I was giving the
script the same text I'd put together for the model to read. I could
have fixed that without taking Pi out.

So I changed the search to return structured data to the script
instead of one long string. I also went from flat tool names like
`tools.context_search()` to `tools.context.search()`.

Here's [the same bit of the same test] now:

```js
const hits = await tools.context.search({ query: 'needle' });
const stored = await tools.context.get({ id: hits[0].id });
```

Now I can just use `hits[0].id`. The test output itself is still text,
which is what I want. In both versions the script does its checks on
over 6,000 lines of output and the model gets back
`[true, true, true]`.

## Did it make the cheaper models any better?

Going back through the session, this was the bit I picked up on in one
of the agent's replies:

> I think the biggest opportunity is making cheaper models
> substantially more capable through the harness itself.

So I got it to go off and do another experiment in `/tmp`. This time I
was comparing two versions of Svarness, both using my Code Mode
package.

Along with the changes to what the tools returned, I'd added
`gather()`. Say the model wants to read ten files. It can kick off all
ten reads together and if one fails it still gets the other nine back,
along with the error for the one it couldn't read.

In [one of the comparisons] I gave DeepSeek Flash six tasks, three
goes at each, with and without the changes. It used Code Mode in one
of the 18 attempts without the changes and in 12 of the 18 with them.

How many times did it pass the file checks? All 18, both times.

The estimated cost per pass actually went up a bit.

One of the six test tasks was to reconcile a set of invoices. Two of
the scripts DeepSeek wrote for that task couldn't `load()` the data
they'd saved with `store()` in a previous call.

That worked in Svarness. Guess where I [hadn't wired up the session
store]? In the evaluator I was using to see if I'd improved things. 😅

DeepSeek still got the job done, but those extra calls counted towards
the cost. I could replay the scripts without calling the model again.
Both failed before I fixed the evaluator and both passed afterwards. I
didn't rerun the whole comparison, so I don't know what difference
that made to the cost.

I gave GPT-6 Luna the same six tasks. It went from about 13 rounds of
calling tools and going back to the model to about 11 on average. The
estimated cost per pass came down by about 11%.

<!-- PR #938: Luna mean rounds 13.11 to 10.94; estimated cost per success $0.00590 to $0.00524. -->

It also passed one more time, 16 out of 18 rather than 15. Take out
one task, fixing a broken rollout, and it's level again. I'd changed
the instructions I gave the models as well as the tools they could
use, so I can't tell you how much of that was down to `gather()`.

## So, was it worth taking Pi's Code Mode out?

I could have saved myself a bit of work with that `hits.split(' ')`
example by looking at what I was passing into Pi's Code Mode in the
first place, couldn't I? 😅

I've published [@svarness/codemode] on npm as well. Much like Pi's
package, you can use it without installing the coding agent. I'm still
using Pi's Code Mode in [Werker], so that's somewhere else I could try
it.

But say I swap the package over in Werker and leave it at that. How
much of that improvement from 26 ms down to 6 ms am I going to get?

I'd be back at the 25 ms version of that benchmark. By default my
package gets rid of the worker as soon as the script finishes, much
like Pi's did.

In Svarness I've set `idleMs` to `10_000`. I can keep the worker
around for the next script and still give each script a fresh QuickJS
instance.

So before I go swapping anything out in Werker, there's one thing I
can check. How often does an agent finish running one script and come
back with another one within ten seconds?

[wrote about Code Mode in November]:
	/posts/understanding-code-mode-by-building-with-it
[Svarness]: https://github.com/svarness/svarness
[`quickjs-wasi`]: https://www.npmjs.com/package/quickjs-wasi
[one runtime dependency]:
	https://github.com/svarness/svarness/blob/fddffa18193c54e4f7a90cf1bf4b4b67dc88b8f4/pnpm-lock.yaml#L4126-L4128
[Pi was also starting a Node worker thread]:
	https://www.npmjs.com/package/@earendil-works/pi-codemode/v/1.10.0
[benchmarks]: https://github.com/svarness/svarness/pull/935
[keep up to two workers]:
	https://github.com/svarness/svarness/blob/c004501504a0e926c5826606c5e1b8652f81bd9c/packages/local/src/codemode.ts#L30-L100
[swapped out the package]:
	https://github.com/svarness/svarness/commit/c004501504a0e926c5826606c5e1b8652f81bd9c
[SQLite context sidecar]: /posts/sqlite-context-sidecar-my-pi
[one in Svarness]:
	https://github.com/svarness/svarness/blob/main/docs/context-sidecar.md
[a test I had before I took Pi's Code Mode out]:
	https://github.com/svarness/svarness/blob/93ad3fd0774c97cb7d52c036496371b766b721c3/packages/app/src/codemode-trace.test.ts#L233-L283
[how I'd wired the tools up in Svarness]:
	https://github.com/svarness/svarness/blob/fddffa18193c54e4f7a90cf1bf4b4b67dc88b8f4/packages/local/src/codemode.ts#L105-L133
[the same bit of the same test]:
	https://github.com/svarness/svarness/blob/bd5ec648174806d42734a48f625cff556f438db7/packages/app/src/codemode-trace.test.ts#L381-L431
[one of the comparisons]:
	https://github.com/svarness/svarness/pull/938#issuecomment-8047965948
[hadn't wired up the session store]:
	https://github.com/svarness/svarness/pull/937#issuecomment-8047644293
[Werker]:
	/posts/werker-open-source-self-hosted-ai-agents#code-mode-and-pi
[@svarness/codemode]: https://www.npmjs.com/package/@svarness/codemode
