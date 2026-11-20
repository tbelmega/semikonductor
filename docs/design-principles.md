# Design principles

Fuse-Konductor is built around the principles below. We use them to decide what goes into the
skills, guides, workflows and fuse-flow, and what stays out, and we recommend them for the way
you work with agents on your own projects. They work like tenets: when two of them pull in
different directions, the one higher in the list wins. We will revise them as we learn, unless
you know better ones, in which case tell us.

## 1. Human attention is the bottleneck

An agent's time is cheap; the owner's attention is not. A workflow should not need someone to
watch the agent and answer a small question every few minutes. Instead, the owner and the agent
work out the task together in a dense back-and-forth until it is defined. Then the agent does all
of that work unattended. At the end, it hands the result back cleanly and points the owner to the
few places where their judgment matters most.

## 2. Agents check their own work

Agents produce better results when they can verify what they made, instead of delivering their
first attempt. Every step that produces an artifact should come with a way to check it: a test, a
checklist, a review by another agent, or a gate where the owner decides. A step is done when its
check passes, not when the agent says so.

## 3. Leave a written trail

Anything worth keeping goes into a file, not only into one session's context, where it is lost
when the session ends or its context is compacted. That covers specs, plans, progress logs and
review reports as well as documentation. You decide where the trail lives; the agents write it.
Put it where the next agent will look: in a `docs/` folder of the codebase it describes, or in a
central place outside the repository that your `AGENTS.md` links to.

## 4. Mechanical over probabilistic

When an agent does the same task again and again, have it write a tool for the task, such as a
script or a small program, and keep the tool and its documentation instead of prose instructions.
A tool can be tested, gives the same result every time and costs nothing to run. Prose has to be
reasoned through anew on every run, can be misread, gives different results each time and spends
inference budget.

## 5. Sensible defaults, open to customization

Fuse-Konductor serves two kinds of users. Some have no strong opinion about process and want one
that works out of the box; the pre-packaged workflows are for them. Others already have a process
that works for them and want to stay close to it; for them, every workflow, step and guide is a
module they can change, replace or leave out. Neither group should have to work against the
framework to get what it needs.

## 6. Evolve with the frontier

Models and agent harnesses change fast. Fuse-Konductor tracks what current agents can do instead
of being tuned to one model generation. When agents no longer need a tool, rule or guide, we
remove it from the defaults rather than keep it out of habit. Customization ranks higher: a user
who still relies on something we dropped can keep it in their own workflows.

Watch for the opposite pitfall: tuning your setup can turn into the work itself. Improve your
harness, steering and workflows in service of the work you deliver, and stop when the gains no
longer show up in that work.

## 7. Keep an eye on cost

What agentic development costs depends on several choices: the model, its reasoning effort, how
many subagents run, and how well prompts are cached. What counts as a good, cost-efficient setup
changes as fast as the models do (see "Evolve with the frontier"), and it is hard for one person
to keep track. Refresh your understanding of these costs a few times a year, and find people to
compare notes with.

## 8. Turn repeated instructions into steering and skills

When you find yourself typing the same thing to an agent again and again, whether a correction or
a prompt several sentences long, write it down once where the agent can reach it. A rule that
should hold in every session becomes steering: a Kiro steering file, an `AGENTS.md` entry, or
your harness's equivalent. A procedure the agent needs only for certain tasks becomes a skill,
which the agent loads when the task calls for it. Start with personal steering and skills that
stay out of version control. Move one into the project when it helps your team, and propose it
to Fuse-Konductor when it would help everyone. Review them from time to time, and delete what
newer models no longer need.
