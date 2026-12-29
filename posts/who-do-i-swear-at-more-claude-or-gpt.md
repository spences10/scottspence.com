---
date: 2026-12-05
title: 'Who do I swear at more, Claude or GPT?'
tags: ['claude-code', 'pi', 'my-pi', 'developer-experience']
is_private: false
---

<script lang="ts">
	import SeriesBars from '#lib/components/charts/series-bars.svelte';
	import LabelledBars from '#lib/components/charts/labelled-bars.svelte';
	import SeriesLines from '#lib/components/charts/series-lines.svelte';
	import PairedDots from '#lib/components/charts/paired-dots.svelte';
	import DivergingDots from '#lib/components/charts/diverging-dots.svelte';
	import ProviderTone from './provider-tone.svelte';
	import MonthlySessionSentiment from './monthly-session-sentiment.svelte';

	const primary = 'var(--color-primary)';
	const secondary = 'var(--color-secondary)';
	const providers = [
		{ key: 'anthropic' as const, label: 'Anthropic', color: primary },
		{ key: 'openai' as const, label: 'OpenAI', color: secondary },
	];
	const harnesses = [
		{ key: 'claude', label: 'Claude Code', color: primary },
		{ key: 'pi', label: 'Pi', color: secondary },
	];

	const measures = [
		'Praise',
		'Frustrated, swearing',
		'Frustrated, no swearing',
		'Sarcasm',
		'Indirect dig',
		'Berating',
	];
	// Total follow-ups, then message counts in the order of the measures above.
	const periods = [
		{
			label: '13 Nov–31 Dec 2025 · Claude archive',
			anthropic: [1218, 11, 39, 7, 3, 5, 24],
			openai: [0, 0, 0, 0, 0, 0, 0],
		},
		{
			label: '1 Jan–23 Feb 2026 · Claude archive',
			anthropic: [1010, 3, 14, 9, 0, 1, 7],
			openai: [0, 0, 0, 0, 0, 0, 0],
		},
		{
			label: '11 Apr–24 Sep 2026 · Mostly OpenAI',
			anthropic: [51, 0, 0, 0, 0, 0, 0],
			openai: [16243, 215, 120, 121, 1, 13, 34],
		},
		{
			label: '25 Sep–4 Dec 2026 · Mixed use',
			anthropic: [4813, 79, 106, 80, 3, 6, 53],
			openai: [2210, 20, 28, 23, 3, 5, 17],
		},
	];
	const metrics = [
		'Sessions',
		'Praise',
		'Frustration without swearing',
		'Frustration with swearing',
		'Swear words, any target',
	];
	const months = [
		{
			month: 'Nov 2025',
			anthropic: [156, 10, 5, 27, 68],
			openai: null,
		},
		{
			month: 'Dec 2025',
			anthropic: [49, 1, 2, 12, 32],
			openai: null,
		},
		{
			month: 'Jan 2026',
			anthropic: [96, 3, 8, 11, 18],
			openai: null,
		},
		{ month: 'Feb', anthropic: [45, 0, 1, 3, 7], openai: null },
		{ month: 'Mar', anthropic: null, openai: null },
		{
			month: 'Apr',
			anthropic: [6, 0, 0, 0, 1],
			openai: [176, 26, 9, 2, 22],
		},
		{ month: 'May', anthropic: null, openai: [530, 98, 20, 7, 35] },
		{
			month: 'Jun',
			anthropic: [1, 0, 0, 0, 0],
			openai: [358, 64, 37, 7, 21],
		},
		{ month: 'Jul', anthropic: null, openai: [395, 22, 28, 46, 93] },
		{
			month: 'Aug',
			anthropic: [3, 0, 0, 0, 0],
			openai: [128, 3, 18, 41, 73],
		},
		{
			month: 'Sep',
			anthropic: [15, 3, 3, 11, 25],
			openai: [79, 2, 9, 17, 42],
		},
		{
			month: 'Oct',
			anthropic: [202, 47, 39, 24, 70],
			openai: [74, 10, 8, 13, 30],
		},
		{
			month: 'Nov',
			anthropic: [104, 23, 27, 45, 111],
			openai: [160, 9, 13, 15, 33],
		},
		{
			month: 'Dec 2026',
			anthropic: [29, 6, 11, 26, 80],
			openai: [19, 1, 2, 0, 0],
		},
	];

	const harnessCounts = [
		["Nov '25–Feb '26", 2228, 0, 0],
		['March', null, null, null],
		['April–July', 0, 14038, 0],
		['August', 20, 1615, 2],
		['September', 298, 507, 336],
		['October', 2432, 545, 300],
		['November', 1698, 1089, 27],
		['Dec 1–4', 420, 151, 3],
	] as const;
	const harnessMix = harnessCounts.map(([period, claude, pi, other]) => {
		if (claude === null) return { label: period + ' · no data' };
		const total = claude + pi + other;
		return { label: period + ' · ' + Math.round(100 * claude / total) + '%',
			claude: 100 * claude / total, pi: 100 * pi / total, other: 100 * other / total };
	});

	const percentageRows = (anthropic: number, openai: number) => providers.map((p,i) => ({
		label:p.label, color:p.color, value:[anthropic,openai][i],
	}));

	const medianGroups = [
		{label: 'All recorded dates', rows: [
			{label:'Anthropic',left:4,right:5,color:primary},
			{label:'OpenAI',left:4,right:2,color:secondary},
		]},
		{label: '25 September to 4 December', rows: [
			{label:'Anthropic',left:4,right:6,color:primary},
			{label:'OpenAI',left:1,right:0,color:secondary},
		]},
	];

	const commitCounts = {
		before: [
			[201, 177, 147, 120, 100, 83, 73, 58, 48, 38, 30],
			[997, 920, 787, 647, 519, 438, 359, 299, 242, 197, 164],
		],
		after: [
			[161, 142, 126, 113, 106, 100, 90, 80, 80, 71, 69],
			[677, 603, 538, 477, 423, 369, 322, 291, 261, 234, 210],
		],
	};
	const commitSeries = [providers[0], {...providers[1], dash: '5 4'}];
	const commitRows = ([anthropic, openai]: number[][]) => anthropic.map((count,i) => ({
		x:i+1, anthropic:100*count/208, openai:100*openai[i]/1122,
	}));

	const scopeRates = [
		{label:'All recorded dates', a:2.12, b:0.54},
		{label:'25 September to 4 December', a:2.70, b:0.90},
	];
	const instructionRates = [
		{label:'All qualifying checks', a:4.33, b:0.53},
		{label:'Excluding checks mentioning CLAUDE.md', a:1.24, b:0.53},
	];
	const checks = [
		{label:'All checks',claude:24,pi:5},
		{label:'Skills only',claude:9,pi:5},
	];
	const checkRates = checks.map(({label,claude,pi}) => ({
		label, claude:+(1000*claude/7096).toFixed(2), pi:+(1000*pi/17945).toFixed(2),
	}));
</script>

<!-- cSpell:ignore ranty omnirecall -->
<!-- cSpell:words tellings -->

Ok, ranty post incoming about how I feel about working with certain
models (with receipts). I wasn't sure if it was just how I felt at the
time about Anthropic vs OpenAI but the 'vibe' I get is Anthropic
generally think they're your dad (paternalistic) and deciding they
know what's best and ignoring what you asked them to do. Again it was
another Svelte Ambassadors chat where the inspiration for this came
from and me finding the general sentiment amongst the others was
pretty much the same.

So, who do I actually swear at more? I had a feeling but wanted it
backed up by numbers so I started having an agent work through my
session history with `pnpx omnirecall`, this post is a breakdown of
those results. Across the coding sessions I could recover, I swore at
*Claude or its work in about 12% of my Anthropic sessions, against
about 5% of my OpenAI sessions*. That isn't a count of every time I
typed a swear word.

I've got two archives for this. My `ccrecall` archive goes from 13
November 2025 to 23 February 2026 and only has Claude Code sessions.
There's a gap after that, then `omnirecall` picks up on 11 April. I
counted sessions through to 4 December 2026.

## How I talk to Claude versus GPT

The clearest difference wasn't how often I said something nice. I
praised the work in about 1.3% of my replies to either provider. It
was how often a correction turned into a telling-off. Across the two
archives, the agent identified *84 replies berating Claude (1.18% of
my replies to Anthropic), against 51 berating GPT (0.28% of my replies
to OpenAI)*. That's about four times the rate, not four times as many
messages.

<ProviderTone {measures} {periods} {providers} />

Here's what those labels mean. Asking for a shorter answer can be a
correction. Insulting the assistant or laying into it personally is
_berating_. _Sarcasm_ means mock praise, imitation or a mocking
comparison. An _indirect dig_ is the passive-aggressive bit: a pointed
thank-you or a question that delivers a rebuke without saying it
outright. A short answer, a swear word or a "thanks" isn't enough on
its own.

The agent did this in two passes. First it looked for replies where I
was frustrated with the assistant or its work, rather than, say, the
bug we were trying to fix. That left 547 replies. Then it shuffled
those replies and, without the provider column, judged which ones were
tellings-off, sarcasm or indirect digs. It checked nearby messages
when the tone wasn't clear. For the chart, each count is a percentage
of *all my follow-ups to that provider*. So Claude's 84 tellings-off
are out of 7,092 follow-ups (1.18%), not just the 255 frustrated ones.
A sarcastic telling-off can count in both rows. A bit of sarcasm in an
otherwise happy exchange won't show up here.

Only ten replies were tagged as clearly sarcastic: six with Claude,
four with GPT. I wouldn't make much of that split. The indirect digs
are a good illustration of why I wanted percentages: there were more
with GPT in raw numbers (18 versus 12). As a share of my replies it
was the other way round: 0.10% with GPT, 0.17% with Claude.

## September was a return, not a starting line

I went back to Claude Code in late September for Opus 5.5. My first
pass at this looked at
[my `omnirecall` archive](/posts/omnirecall-search-claude-code-codex-and-pi-sessions).
In there, spring and summer are almost entirely Pi. But I'd been using
Claude Code well before that. I still have the older `ccrecall`
database.

That archive runs from *13 November 2025 to 23 February 2026*. It
adds 345 Claude sessions with usable follow-ups, mostly with Opus 4.5
and Sonnet 4.5. There's a gap after that: `omnirecall` picks up on 11
April. Neither archive covers 2024 or tells me what I was doing in
March 2026. The early archive only recorded Claude Code, so it can't
tell me I wasn't using anything else either.

Here's where the _recorded conversation_ happened. Each bar is 100% of
my follow-ups in that period, not a measure of time spent or tokens
used.

<figure>
<SeriesBars title="Share of follow-ups by harness" note="Period labels show the Claude Code share." description="Share of replies by harness. Claude Code only in winter, March missing, Pi only in April to July. Claude Code shares in August to December: 1%, 26%, 74%, 60%, 73%." rows={harnessMix} series={[...harnesses, {key:'other',label:'Codex/OpenCode',color:'var(--color-neutral)'}]} layout="stack" legend={false} tooltipDecimals={2} max={100} ticks={[0,50,100]} suffix="%" height={255} left={160} />
<!-- prettier-ignore -->
<figcaption>Bar segments, left to right when present: <span class="inline-block size-3 rounded-sm bg-primary"></span> Claude Code, <span class="inline-block size-3 rounded-sm bg-secondary"></span> Pi (including my-pi), and <span class="inline-block size-3 rounded-sm bg-neutral"></span> Codex/OpenCode. These are harnesses; the provider comparison uses the model recorded in the exchange.</figcaption>
</figure>

September looks unremarkable until you know *all* those Claude Code
replies came in the last six days. By November I'd used more distinct
Pi sessions than Claude Code sessions, but written more replies in
Claude Code. I still prefer working in
[my-pi](/posts/building-my-pi-claude-code-alternative-with-pi). That
doesn't mean it's where I did most of the talking.

## One vote per session, then one per reply

Counting swear words alone rewards whichever provider I used most. I
had over twice as many recorded OpenAI sessions. In fact, *more
OpenAI sessions contained directed swearing in absolute numbers*: 89,
against 83 for Anthropic. It's the denominator that changes the
answer.

<figure>
<LabelledBars title="Sessions with a frustrated reply" rows={percentageRows(17.2, 9.1)} max={20} unit="%" />
<LabelledBars title="Sessions with a frustrated reply containing swearing" rows={percentageRows(11.8, 4.7)} max={20} unit="%" />
<figcaption>All recorded periods combined: 702 Anthropic sessions and 1,909 OpenAI sessions. The lower pair is a subset of the upper pair, not an extra category.</figcaption>
</figure>

The other problem with a session count is that a two-reply chat gets
the same vote as a long argument. So here's the same comparison with
*my follow-up messages* as the denominator:

| All recorded dates                                               | Anthropic |   OpenAI |
| ---------------------------------------------------------------- | --------: | -------: |
| My follow-ups                                                    |     7,092 |   18,453 |
| Swear words anywhere in my replies                               |       412 |      349 |
| Swear words in replies frustrated with the assistant or its work |       307 |      221 |
| *Those swear words per 100 follow-ups*                         |  *4.33* | *1.20* |
| Frustrated replies with swearing                                 |       159 |      148 |
| Frustrated replies without swearing                              |        96 |      144 |
| *All frustrated replies per 100 follow-ups*                    |  *3.60* | *1.58* |
| Praise per 100 follow-ups                                        |      1.31 |     1.27 |

The praise row surprised me more than the swear count. Across the
whole archive I explicitly praised the work at almost exactly the same
rate. The difference was how often I also had to ask why a question
had turned into an edit, or why I was reviewing something I hadn't
asked for. You don't need a swear word to recognise that conversation.

## Did the mix of work change the result?

Use the period selector in the first chart to compare like dates. The
older database only has Claude Code. From April to 24 September there
are over 16,000 OpenAI follow-ups against just 51 Anthropic ones, so
that stretch is useful as an OpenAI baseline, not a contest. *From 25
September*, when I was using both, berating shows up in *1.10% of my
Anthropic replies versus 0.77% of my OpenAI replies*. Same direction,
much narrower gap. And in that window the agent found three clearly
sarcastic replies to _each_ provider.

August is the month that stops me getting too pleased with my theory
about OpenAI. I swore in frustration in 23 of my 128 OpenAI sessions.
There were only three qualifying Anthropic sessions that month.

### Explore the underlying monthly counts

<MonthlySessionSentiment {metrics} {months} series={providers} />

## How many more times did I have to reply before a commit?

Across all recorded dates, *four follow-ups before the first visible
commit* was the median for both providers. It was _after_ that commit
that the conversations looked different: another *five replies with
Anthropic, two with OpenAI*.

<figure>
<DivergingDots title="Median follow-ups per session" description="Median follow-ups before and after the first detected commit. All dates: Anthropic 4 then 5, OpenAI 4 then 2. Shared period: Anthropic 4 then 6, OpenAI 1 then 0." headings={['Before','Commit','After']} groups={medianGroups} />
<figcaption>Each dot is one follow-up in the median count, not a step in a single conversation. All dates: 208 Anthropic and 1,122 OpenAI sessions. During the shared period: 183 and 177.</figcaption>
</figure>

Here a pass means one of my follow-up messages, not an assistant turn
or a tool call. If I ask for a change, then say "commit and push", and
it commits, that's one pass before the commit. If it commits off the
opening message, that's zero. I can locate the first commit in a
session; I can't reliably divide a long conversation into individual
jobs or tell whether the commit finished the opening one.

<figure>
<SeriesLines title="Follow-ups before the first commit" description="Sessions with at least eleven replies before the first commit: 14.4% Anthropic and 14.6% OpenAI." rows={commitRows(commitCounts.before)} series={commitSeries} xTicks={[1,3,6,11]} yTicks={[0,50,100]} yUnit="%" />
<figcaption><strong>Before the first commit.</strong> Read across for the number of follow-ups, up for the percentage of sessions with at least that many. Solid: Anthropic (208 sessions). Dashed: OpenAI (1,122). The lines nearly sit on top of each other from the third reply onwards.</figcaption>
</figure>

<figure>
<SeriesLines title="Follow-ups after the first commit" description="Sessions with at least eleven replies after the first commit: 33.2% Anthropic and 18.7% OpenAI." rows={commitRows(commitCounts.after)} series={commitSeries} xTicks={[1,3,6,11]} yTicks={[0,50,100]} yUnit="%" />
<figcaption><strong>After the first commit.</strong> Same sessions, same scale. In about a third of my Anthropic sessions I sent at least eleven more replies, compared with about a fifth of my OpenAI sessions. That could be another job, not eleven attempts to fix the first one.</figcaption>
</figure>

There _is_ a way to tell which of those later replies sounded
frustrated: use the same labels as the swear count. Of 2,174 replies
after an Anthropic commit, 75 expressed frustration with the agent or
its work (3.45%). With OpenAI it was 80 out of 6,186 (1.29%). So I
kept talking for longer with Claude, and a bigger share of that talk
was frustration. But most of it, with either provider, wasn't labelled
as a complaint.

<figure>
<LabelledBars title="Frustrated replies after the first commit" rows={percentageRows(3.45, 1.29)} max={4} unit="%" />
<figcaption>Share of my post-commit replies expressing frustration with the assistant or its work. OpenAI had five more complaints in raw numbers, but nearly three times as many replies.</figcaption>
</figure>

*What if I just said "commit"?* In this same sample I looked for the
first standalone instruction like "please commit" or "commit and push"
in each session. With Anthropic, 41 of 42 had a recorded commit before
I sent another message. With OpenAI it was 182 of 201. One Anthropic
request and three OpenAI requests had no later receipt at all. Getting
the agent to run Git once I'd asked wasn't usually the sticking point.

<figure>
<LabelledBars title="Commit recorded before my next message" rows={percentageRows(97.6, 90.5)} max={100} unit="%" />
<figcaption>Only sessions where I explicitly said to commit: 41 of 42 for Anthropic, 182 of 201 for OpenAI. This measures the Git step, not how long the preceding work took.</figcaption>
</figure>

### Compare the periods and see what counted as a commit

| Session opening date            | Provider  | Sessions | Median replies before | Median replies after |
| ------------------------------- | --------- | -------: | --------------------: | -------------------: |
| All dates                       | Anthropic |      208 |                     4 |                    5 |
| All dates                       | OpenAI    |    1,122 |                     4 |                    2 |
| 25 September to 4 December 2026 | Anthropic |      183 |                     4 |                    6 |
| 25 September to 4 December 2026 | OpenAI    |      177 |                     1 |                    0 |

Those last two rows cover the same dates but not necessarily the same
jobs. In that window, 50 OpenAI opening prompts already mentioned
"commit", against five Anthropic ones. Leave those sessions out and
the OpenAI medians become three replies before and one after; the
Anthropic medians stay at four and six.

This is a separate sample from the tone charts. I kept Pi and Claude
Code sessions with one identifiable opening prompt and a direct Bash
`git commit` call linked to a result. The receipt had to contain a Git
commit header with a hash, a hash beside a subject also present in the
command, or a commit SHA recorded by the tool. A plan to commit, a
failed attempt or the assistant saying "done" isn't a receipt. The
provider comes from the model on the call, not the name of the
harness. Sessions with conflicting providers in the retained replies
were left out. Of the Anthropic sessions, 24 came from the older
archive. Sessions with no qualifying follow-ups could still count.

These are *first detected commits*, not a success rate across every
request. A commit made outside the session, through a wrapper or
without recognisable output can be missed. The short-message filter
can miss a long correction too. And I can't use files changed as a
fair measure of sprawl: only 25 of the 208 first Anthropic receipts
had a file count, against 1,096 of 1,122 OpenAI receipts. Even a
complete file count wouldn't tell me which files I'd asked it to
touch.

## Did I actually say the change was outside the job?

A long conversation isn't necessarily sprawl. A more useful signal is
me naming the boundary: I asked for typos and got other edits, or I
asked for a change and got a feature branch I never wanted. I looked
for replies where I objected to a specific edit, addition or Git
action as outside the job. That's narrower than saying the agent was
making a meal of something.

<figure>
<PairedDots title="Objections to work outside the job" rows={scopeRates} first="Anthropic" second="OpenAI" unit="per 1,000 follow-ups" max={3} />
<figcaption>My explicit objections per 1,000 follow-ups. Each pair uses the same dates; the gap is not a count of unnecessary files.</figcaption>
</figure>

### See the scope objection counts

| Scope objections  | Anthropic: objections / follow-ups | Per 1,000 | OpenAI: objections / follow-ups | Per 1,000 |
| ----------------- | ---------------------------------: | --------: | ------------------------------: | --------: |
| All dates         |                         15 / 7,092 |      2.12 |                     10 / 18,453 |      0.54 |
| From 25 September |                         13 / 4,813 |      2.70 |                       2 / 2,210 |      0.90 |

These are examples we could identify, not an audit of every diff. From
the 547 replies already labelled as directed frustration, the agent
screened for wording about permission, scope or what I'd asked for,
then read the 136 candidates in shuffled order without provider
labels. A "why did you do that?" on its own didn't qualify. The 15
Anthropic objections came from 15 different sessions; the ten OpenAI
ones came from nine. I did call out unwanted changes with both. It
wasn't just one bad Claude afternoon driving the difference.

## Have you actually read the skill?

Over a year ago I
[wrote a hook to get Claude Code to use the skills I'd given it](/posts/how-to-make-claude-code-skills-activate-reliably).
I'm not using that hook any more. I'd have thought that by now,
between the newer models and the changes to Claude Code, I wouldn't
still be starting a session with "read `CLAUDE.md`, read `AGENTS.md`,
read the skill, _then_ do the work". But here we are.

My gut says it's the model. Trouble is, when I'm sat there asking "did
you actually read it?", I'm talking to Claude through Claude Code. I
can't tell which bit let me down, or even whether it read the
instructions and then did something else anyway. What I _can_ check is
how often I stopped to ask that question in Claude Code, and how often
I did the same in Pi.

I counted checks about a skill or an instruction file (`CLAUDE.md` or
`AGENTS.md`), not every mention of one. Asking an assistant to use a
skill is just giving it a job. Asking whether it used the skill for
the work it just did is the bit I'm interested in.

I found *24 checks in 19 Claude Code sessions*, against *five in
four Pi sessions*. I actually had more than twice as many follow-ups
in Pi. To make the comparison a bit fairer, here's how often I checked
per thousand follow-ups in each harness.

<figure class="not-prose my-6">
<SeriesBars title="Instruction checks per 1,000 follow-ups" description="Checks per 1,000 follow-ups. All checks: Claude Code 3.38, Pi 0.28. Skills only: Claude Code 1.27, Pi 0.28." rows={checkRates} series={harnesses} max={4} height={144} left={80} />
<h3 class="mt-4 font-semibold">Counts behind the chart</h3>

| Measure        |        Claude Code |             Pi |
| -------------- | -----------------: | -------------: |
| All checks     | {checks[0].claude} | {checks[0].pi} |
| Skills only    | {checks[1].claude} | {checks[1].pi} |
| All follow-ups |              7,096 |         17,945 |

</figure>

There's an obvious wrinkle: I don't expect Pi to follow my personal
`CLAUDE.md`. Fifteen of the Claude Code checks mentioned that file,
sometimes alongside a skill. Leave all fifteen out and it's nine
skill-only checks in Claude Code against five in Pi. Still more often
in Claude Code for the amount I used it, but much smaller numbers.

The difference wasn't just from that winter when I was only recording
Claude Code. From *25 September to 4 December*, I made 21 checks in
4,848 Claude Code follow-ups (4.33 per thousand) and one in 1,886 Pi
follow-ups (0.53 per thousand). Leave out every check that mentioned
`CLAUDE.md` and it's six versus one in that window. One more Pi check
would double its rate, so I wouldn't put much weight on an exact
multiple.

<figure>
<PairedDots title="How often I asked about instructions" rows={instructionRates} first="Claude Code" second="Pi / my-pi" unit="per 1,000 follow-ups" max={5} />
<figcaption>Same dates, same denominators: 4,848 Claude Code replies and 1,886 Pi replies. Removing checks about CLAUDE.md takes Claude Code from 21 checks to six. Pi stays at one.</figcaption>
</figure>

### What did Claude actually say back?

I went back to those 24 checks and looked at what Claude said before
my next message. *Six times, in six different sessions*, it said it
had read or knew the instruction _and_ told me what it had done
instead. That's a quarter of the times I asked, not a quarter of the
jobs I gave it. All six replies came from Opus 5.5 in Claude Code. Two
other times I asked for a yes or no and got a plain "Yes". Fair
enough, that's what I asked for. I didn't count either of those as an
admission. "I've now read it" doesn't count either.

One answer was about as clear as it gets: *"Yes, I read it, and I
didn't follow it."* In another session the skill set out who I was
writing for. Claude opened it before its first recorded edit, wrote
for a different audience, then told me: "I knew the instructions and
didn't apply them."

In my-pi I can change the top-level prompt. My `CLAUDE.md` in Claude
Code is an instruction file, not control over its system prompt. That
difference matters to me, but it isn't something this count tests. A
recorded file read isn't proof the model applied the instruction, and
an instruction already in context needn't produce a read at all.

This isn't a
[skill activation test](/posts/measuring-claude-code-skill-activation-with-sandboxed-evals).
It's a count of me asking. It doesn't capture a bare instruction to
reread a file, a question that never names the file or skill, or all
the times I said nothing. What I can say is that I felt the need to
check more often in Claude Code. I can't turn that into a percentage
of instructions either harness actually followed.

## What about the models I'm using now?

The all-time figures mix model generations. For a closer comparison,
take *September onwards*, when I was actively using both providers:
I expressed frustration in *3.86 of every hundred replies to
Anthropic and 2.61 to OpenAI*. A smaller gap than in the full
history, but still there. Take out 4 December altogether, including
the Claude session where I swore 56 times, and the rates are about 3.5
and 2.6.

Most of my recent Anthropic use was Opus 5.5 on default settings. I
tried Fable, went through about two allowance resets and decided Opus
was just as good for what I needed. On the other side I was using
GPT-6 Astra in September; the archive has me using GPT-6.2 Astra from
November. These days I use 6.2 in my-pi on high reasoning.

In about 4,250 follow-ups to Opus 5.5 I swore 262 times. In 328
follow-ups to GPT-6.2 Astra I swore once, and that wasn't directed at
the assistant. I did express frustration with 6.2 four times without
swearing. It's a smaller sample, and hardly a controlled test of the
models or their settings, but it's a fair description of how I've been
getting on with those two setups.

## What went into the count

An agent queried the two local SQLite archives with
`mcp-sqlite-tools`. Their date ranges don't overlap and no native
session IDs were shared between the datasets used. The unit is a short
user message following an assistant turn with an identifiable model. A
session counts once for each provider I actually exchanged messages
with; two sessions used both. Pi isn't an alias for OpenAI here.

The analysis filtered out recognisable workers, automated notices,
code blocks, long pastes, messages over 2,400 characters and obvious
duplicate messages. Older Claude exports don't distinguish every
branch or worker reliably. One Claude workflow journal in `omnirecall`
couldn't be indexed. These are estimates from the conversations I
kept, not a record of every AI interaction I've had.

For the word count the agent looked for common swear words and
variants, including the insults I actually use: nob, dickhead and
twat. Calling myself a nob still goes in the word count, but not
against the model. Telling an assistant it's fannying around counts as
frustration, not a swear in itself. For sentiment the agent also
checked abbreviations like FFS. Swearing about a third party isn't a
mark against the assistant; a bare thanks isn't necessarily praise.
Asking for a fifteen-word changeset description is a writing task.
Asking for fifteen words because I'm still waiting for an answer is
different. That judgement can miss things, especially when I just
close the session.

So yes, I swear at both. It happened in a bigger share of my Claude
sessions, and more often per reply. I also like what Opus can do: a
week after going back to it I was happy enough with a design to give
it the rest of the site. What the counts can't tell me is whether it's
the model, the harness or the work I chose to do there.
_Paternalistic_ is how it feels to me. The archive just puts a number
on how often that feeling, or some other frustration, made it as far
as the keyboard.
