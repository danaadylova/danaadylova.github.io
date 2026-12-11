---
title: looking for a job after a break
date: 2026-12-11
topics: [tech]
extraCss: /css/job-search.css
---
I will soon be starting a new position, and I thought it'd be fun to take a look back at the job search process and the way interviews are changing in the AI era. I have taken a substantial break after having a baby, and although I do not regret the time I spent with him, I did feel apprehensive to look for a new position. The field is changing at a breakneck pace, and even without the recent introduction of agentic coding, it wouldn't have been easy to find a software engineering role after a break. Therefore, I gave myself plenty of time to sharpen my skills and create a couple of projects to stay on top of the changes, so in the end it took me at least six months to land a job I felt good about.

The short version of the process:

* I committed to one month of coding prep before applying (June), and kept going during the whole process to stay sharp during coding interviews.
* About 4 months of applying (July to mid-November): ~63 roles at ~38 companies.
* Two channels worked: cold applications got me most of my interviews, and reconnecting with a recruiter got me the offer.
* The hardest part is getting the first interview. A sharp, targeted resume is what gets you through that door.
* I used AI (Claude and ChatGPT) throughout, and I recommend everyone familiarizes themselves with both agentic coding and just using it in workflows - companies are looking for "AI native" developers. You will be expected to stay on top of the industry practices.

<figure class="chart timeline" aria-label="Timeline of my 2026 job search">
<p class="chart-title">five months from first prep to a signed offer</p>
<p class="chart-sub">my 2026 job search, by month</p>
<div class="tl-row tl-axis" aria-hidden="true"><span></span><div class="tl-track"><span class="tl-month" style="left:7.1%">jun</span><span class="tl-month" style="left:21.4%">jul</span><span class="tl-month" style="left:35.7%">aug</span><span class="tl-month" style="left:50%">sep</span><span class="tl-month" style="left:64.3%">oct</span><span class="tl-month" style="left:78.6%">nov</span><span class="tl-month" style="left:92.9%">dec</span></div></div>
<div class="tl-row"><span class="tl-label">interview prep<small>june</small></span><div class="tl-track"><span class="tl-bar" style="left:0;width:14%"></span></div></div>
<div class="tl-row"><span class="tl-label">cold applications<small>jul 8 – nov 11</small></span><div class="tl-track"><span class="tl-bar" style="left:17.3%;width:58.9%"></span></div></div>
<div class="tl-row"><span class="tl-label">emailed old recruiters<small>aug 19</small></span><div class="tl-track"><span class="tl-dot" style="left:36.9%"></span></div></div>
<div class="tl-row"><span class="tl-label">google process<small>aug 19 – nov 11</small></span><div class="tl-track"><span class="tl-bar" style="left:36.9%;width:39.3%"></span></div></div>
<div class="tl-row tl-win"><span class="tl-label">offer signed<small>nov 12</small></span><div class="tl-track"><span class="tl-dot" style="left:76.6%"></span></div></div>
<div class="tl-row"><span class="tl-label">first day<small>dec 14</small></span><div class="tl-track"><span class="tl-dot" style="left:91.6%"></span></div></div>
</figure>

## prepare, and keep preparing

I spent all of June on coding prep before applying anywhere, and honestly the prep never stopped. Give coding at least a month before your first interview. Behavioral and system design rounds come later in the process, so you can work on those once applications are out (at least a week each).

**Coding interviews come in three flavors now.** Most companies still ask classic algorithm questions in a bare online editor, no AI allowed. Some give you something close to a real IDE and a practical task: find a bug, or add a small feature across a few files. And a few already run **AI-assisted interviews**, where you solve the problem with their AI tool. I expect a lot more companies to move to this, so get comfortable with it now. It sounds easier than it is:

- You use *their* AI, not yours, and it may be weaker than what you're used to. Practice with a small model too: [Ollama](https://ollama.com/) runs one on your own laptop.
- Prompting is part of the test. They watch whether you can steer the AI to a correct answer.
- You have to understand every line it writes, because they will ask.
- Readable code still wins. Don't let it dump hundreds of lines on you.

You also don't need a paid LeetCode plan if you already pay for a good AI. Ask it for the classic problems to brush up on; the set companies ask is mostly the same.

**Behavioral** is the easiest to prepare, if you do the groundwork. Write an *extended* resume with everything you've done, not just the highlights: mentoring, conflicts, hard calls, design choices. If you kept work notes, an AI can dig through them and find things you forgot (and if you don't keep notes, start now, outside your employer's tools). Then prepare about 20 core answers. Almost every question is a variation of one of them.

**System design** came in two kinds for me: "design a well-known system" (look up the company's reported questions, I used [Lodely](https://lodely.com/)), and "walk me through a system you built". For the second one, pick a feature with a big enough scope, and make sure you're actually allowed to talk about it.

After every interview, write down what went well and what didn't, and reread it before the next one.

## the first interview is the hardest part

Getting a company to talk to you at all is the real filter. About 1 in 5 of my applications got past the resume stage, and about half never got any answer. Once I was in a process, I usually moved forward.

<figure class="chart" aria-label="Funnel: 63 applications, 13 past the resume, 4 final rounds, 1 offer">
<p class="chart-title">about 1 in 63 applications became an offer</p>
<p class="chart-sub">roles applied to, jul to nov 2026, and how far they got</p>
<dl class="funnel">
<div><dt>applied</dt><dd><span class="bar" style="width:78%"></span><span class="n">63</span><span class="pct">roles</span></dd></div>
<div><dt>got past the resume</dt><dd><span class="bar" style="width:16.1%"></span><span class="n">13</span><span class="pct">21%</span></dd></div>
<div><dt>final-round onsite</dt><dd><span class="bar" style="width:5%"></span><span class="n">4</span><span class="pct">6%</span></dd></div>
<div class="win"><dt>offer</dt><dd><span class="bar" style="width:1.3%"></span><span class="n">1</span><span class="pct">1.6%</span></dd></div>
</dl>
<figcaption>26 roles sent a rejection (18 before any interview), and about 30 never answered.</figcaption>
</figure>

So most of the effort should go into the resume. Update it with your latest work and real numbers (scale, latency, cost, regions). Match it to each posting, in its words where they're true for you. Have a strong AI critique it against the job description, and then ask a person in tech to read it too, because they catch different things. And if nobody is getting back to you, treat that as a signal and revise before sending more.

## two channels at once

**Cold applications got me most of my interviews.** I checked LinkedIn Jobs about once a week and applied in batches of 5 to 11 roles. I filled in the forms by hand (recruiters are screening out applications that look AI-written) and, wherever there was a box for it, wrote a few sentences of my own about why I wanted the job.

**An old recruiter got me the offer.** In August I searched my Gmail for every recruiter who had ever reached out and emailed about 13 of them. Most didn't reply. One did, and that was the one that mattered. So always reply kindly to recruiters, even when you're not looking. Friends at tech companies are the other half: find the roles that fit you first, ask if they'd refer you, then send them the exact links so they don't have to search.

## say yes early, and build things

At the start, interview for jobs that aren't a perfect fit. You might like them, and every interview makes talking about your own work easier. After a few, I could hear the difference in my own answers, and so could the interviewers.

If you're still not hearing back, build proof. Make a project in the area you want to work in, put it on GitHub, and get a personal website on your own domain. Build it with AI tools, but use real engineering habits (a short design doc first), so you have a story to tell and not just a demo. This website and [[unraveled-makes|unraveled makes]] are mine.

The most important takeaway for me is to keep your mind open about new opportunities and keep investing in yourself. There is a lot of dread and excitement about the direction of the industry right now, but still plenty of opportunities to find your niche.
