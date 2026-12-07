# Closed questions

These are decisions that came out of `DESIGN-QUESTIONS.md`, kept with their
reasoning so that somebody who runs into one next year knows it was considered
and does not reopen it from scratch.

A decision here may not be in the code yet. Each entry says what it is waiting
on, so if the contract still has the old shape, that is expected. If you think a
decision is wrong, say so and bring the reasoning. Building against one
without raising it causes trouble.

---

## Why `disputeEdge` and `extensionEdge` are gone

Done in contract 2.6.0. The contract used to describe a reply several times:
`claim.target` said where it pointed, a dispute edge or an extension edge said it again, and
`parentClaimId` and `disputedClaimId` said it a third way. Every claim has one target, so
every edge matched one claim, and nothing kept the two in agreement. So a reply's
`target` and `relation` are now its edge, and nothing stores it again. Anything that wants
a list of edges reads them off the claims. Older entries below name the edge objects as
they were then, and `claim.details` for a claim's own details, a field that no longer
exists.

A target is `{ claimId | recordId, details }`. A transcript or a translation is a record, so
a claim about one has `recordId`. `details` lists where a claim points inside its target,
and no details means all of it. An extension's details are `{ at }`, and a dispute's are
`{ at, to }` with `to` required. A dispute can point at several details, so "Sally bought a pink hat" disputed as
"Brandon bought a blue hat" is one claim with one set of evidence. Each entry has `at`,
the words or the window in the target, and `to`, the words in the dispute's own text
that replace them. A dispute can also cover a whole claim, because sometimes all of it
is wrong. Each detail stands alone. Details can overlap, and a reply to one isn't a reply to
another, so a dispute of the whole claim isn't listed on the details other claims made, and a
reply to "opened in 1948" adds nothing to the score of "1948" (both decided in 2.8.0). The relation belongs to the claim, so a reply
that corrects one thing and adds to another is two claims.

## A claim's text doesn't change once it's saved

Done in contract 2.6.0. A correction is a new claim. Editing in place would change what
other people already responded to, and an excerpt's positions would no longer land on its
words. The one exception is a claim awaiting translation, whose first rendering supplies
its text. A correction from the same person still isn't independent support, because it
comes from one telling.

## An excerpt is an object with positions

Done in contract 2.6.0. An excerpt is `{ start, end, text }`. Words repeat, so a plain
string couldn't tell the two "1950"s in "built in 1950, rebuilt after the 1950 fire"
apart. It also meant searching text to find which references sit inside a detail, which
is now a comparison of positions. `to`, a reference, a detail, and `at` when it's words all
use this one shape.

## A detail is an excerpt that another claim points at

Done in contract 2.6.0, and started in 2.5.0. Nobody lists a claim's details in advance,
because asking someone to break what they said into assertions is too hard an ask, in
the sponsor's view. `detailsOf` works out a claim's details from what other claims point
at in it. Older entries below name `targetDetailId` as it was then.

A date, a place or a person inside a claim's text is a different thing: a reference,
in `claim.references`. Evidence is a record on the claim, and it backs what the claim
targets. Contract 2.5.0 let evidence name an excerpt of its own claim, and 2.6.0
removed that, because marking your own words would make a detail nobody else pointed
at. A claim nothing points at has no details, so it has nothing for the scorer to check
across threads yet.

## A transcript and a translation are the same kind of thing

Done in contract 2.5.0. Evidence records, transcripts and translations are all
records. A transcript or a translation is a record with `parent` set, which says
what it supports and, for a recording, which window. An evidence record has no
parent, because the claim citing it says what it supports. `transcript` and
`translation` are gone as separate shapes.

The two shapes had the same job. Each was one person's interpretation, attributed,
with more than one allowed and no slot for the correct one. They'd been added at
different times for different layers. A recording describing a photograph needed
the same link, and that's a record with files, which ruled out a separate
text-only shape. `parent.method` covers the transcript that starts as machine
output and gets corrected by a person.

## `affirmation` duplicates a passover tier

Done in contract 2.3.0. The `affirmation` object is gone, and agreement is a
`sounds_right` passover. A profile's count of them is `soundsRightGiven`.

An affirmation and a passover were the same thing. An affirmation had an id, a
claim id, a contributor id and a timestamp. A passover has all of that plus a
`kind`, and one of the kinds is `sounds_right`. So an affirmation was a passover
with that kind set, stored in a table of its own.

The trouble was that only one of them counted. Affirmations reached the scorer
and passovers reached nothing, so whether a reader nodding at a claim counted
for anything depended on which button the interface happened to show them.

The fix was to drop `affirmation` and keep one reaction object with a kind on it.
`affirmationCount` in `ScoringInput` is now a count of the passovers where
the kind is `sounds_right`. All three kinds feed the same thing, which is how much a claim
gets surfaced rather than how true it is. Sounds right adds a little weight.
Don't care adds none, though it still records that somebody saw the claim, which
tells you something about reach. Don't know adds none either, and it says the
claim has not reached anybody able to judge it. None of the three create edges
and none of them are votes.

There should not be a fourth value for disagreeing. A cheap negative is a
downvote, and disputes carry reasoning on purpose. What is missing is a way to
say that somebody who knows should look at this, carrying no weight at all, and
`flag` may already be that mechanism sitting in the wrong place.

This was not a Part 1 change, the kind you can settle in a pull request on your
own, because deleting the object moved the fixture counts and therefore the
derived states.

## A dispute should be a claim

Done in contract 2.3.0. A dispute has its own claim, in the same conversation
as the claim it disputes, and the dispute edge points from that claim
(`fromClaimId`) to the detail it targets. The claim carries `disputedClaimId`.

Before 2.3.0 the two ways of responding to a claim were shaped differently.
`claim_disputed` produced an edge that carried reasoning and an optional
proposed value, and the reducer wrote it into `disputes`. An extension produced
a claim with a `parentClaimId`. So one of them created a node and the other did
not.

Part of a dispute already worked. `competingValues` lists each proposed value
with the distinct contributors who asserted it, so two people independently
saying 1914 both appear under 1914.

The reasoning was the part that did not work. Somebody citing a hotel register
and somebody citing what their aunt said both appeared under the same value, and
there was no way to back one and not the other. So the reasoning was an
assertion that could not be corroborated, extended or disputed. This archive
should be able to record an independent confirmation of a dispute's reasoning,
and with an edge alone it could not.

The fix was to make a dispute a claim carrying a dispute edge, with the
assertion in the claim and what it targets in the edge. `disputeCount` did not
change in value, because a dispute still produces one edge against its target,
so the ten scoring rules keep reading the same number. Later, it allows
a dispute with its own weight, which would be a new field in
`ScoringInput` rather than a changed one.

A dispute-claim has a source record like every other claim (the record its
conversation started from, `claim.sourceRecordId`), and it can carry evidence
records. So a dispute has provenance. Without it a dispute would be the only
assertion in the system with none, and it is the assertion type most likely to
be casual or hostile. The cost is that disputing means
typing what you know rather than clicking, which fits with disputes already
requiring reasoning.

Still open: whether `translationDispute` collapses into the same shape at the
same time. It is the same idea applied to a different target, and Part 1 of
`DESIGN-QUESTIONS.md` already logs it as a duplicate.

---

## Extensions target a detail

Decided on 27 September and done in contract 2.3.0 (`extensionEdge.targetDetailId`,
and each detail lists its extensions). An extension points at a detail of the claim
it adds to, the same way a dispute does, with a fallback to the whole claim for
an extension that is about all of it ("my family ran it until the war"). The new
information an extension brings lives in its own record, which is attached as
evidence.

The whole-claim fallback is an empty `targetDetailId`. Whether an extension
needs reasoning the way a dispute does is still open.

## `reference` is not an edge type

Decided on 27 September and done in contract 2.0.0. `edgeType` is dispute and
extension. The forms a claim takes are extension, dispute and resolution, and
`reference` was never one of them. `referenceEdge`, the `reference_marked`
event, and the fixture references are gone.

What a reference was trying to do, letting a claim point at another place, is
still a real need. How that works is open, under "What makes a place
significant?" in `DESIGN-QUESTIONS.md`.

## Lineage is dropped

Decided on 27 September and done in contract 2.0.0. `lineageId`,
`independentLineageCount`, `lineageDiversity` and `claimsCorroboratedByOtherLines`
are gone.

The rule stays: corroboration counts independent records. It never counts people. The idea that
a family is the unit of independence is gone. The system records
what people do rather than who they are, so it has no way to know who anybody's family is.
Nothing could ever fill the field outside the fixture data, so the fallback was
the only value it ever took. Family is also the wrong proxy. Two cousins
who heard one telling are one source, and two siblings who both saw the fire are
two.

In its place, a placeholder count stands in until the intelligence layer designs
the real one. `independentRecordCount` is the number of distinct records other
contributors have brought to back a claim. Agreement
never counts. How independence should really be worked out from the graph (the
same record cited twice, the same branch, descent from the same root claim) is
the intelligence layer's design work.

This also closes "Can vouching carry what lineage cannot?" and "Is family the
right unit?". Whether vouching says anything about independence is still open.

## "Element" is now "detail"

Decided on 27 September and done in contract 2.0.0. "Element" and "detail" were
two words for one idea, so "element" is gone. A detail is one piece of what a
claim asserts, and disputes and extensions both target one. `claimElement` is
`claimDetail`, `claim.elements` is `claim.details`, `elementStatuses` is
`detailStatuses`, and `targetElementId` is `targetDetailId`.

## A claim has a source record and evidence records

Decided on 27 September and done in contract 2.0.0. `claim.recordId` was doing
two jobs, being where a conversation starts and being evidence for one claim.
`sourceRecordId` is required and is the record the claim's conversation started
from. `evidenceRecordIds` is a list, often empty, of records attached to back the
claim up. An extension's new information lives in its own record, which is that
extension's evidence. Its source is still the conversation's source record.

Whether a conversation becomes a named object in the contract is still open,
and it may be dropped, because the source record already groups the claims read
from it.

## Agreement and corroboration are counted separately

Done in contract 2.0.0. `affirmationCount` in `ScoringInput` counts readers
agreeing, which since 2.3.0 means "sounds right" passovers.
`independentRecordCount` counts distinct records other contributors have brought
to back a claim, and agreement never counts toward it. The `corner-shop` fixture
has a claim with one independent record.

## A record's score is a citation count

Decided on 27 September, with no contract change: it's a scoring rule. A
record's only score is how many claims rely on it.
It never feeds back into claim weight, because a loop where a record's score
lifts the claims that cite it would reward itself.

## A passover is about the whole claim

Decided on 6 December, with no contract change. This closes "Can a passover
point at one detail?". A reader passes over a whole claim, never one detail of
it. A claim that disputes or extends part of another shows the words it points
at below it, for example Disputing "around 1950", so a reader reacting to a
reply has its context in front of them. A detail on its own makes no sense out
of context. Someone who disagrees with part of a claim disputes that part.

## Asking for a passover is honest, because leaving is free

Decided on 6 December, with no contract change. This closes "How to tell
silence from doubt". When somebody moves past a claim in explore mode, a
passover records which of three things it was: `sounds_right`, `dont_know` or
`dont_care`. The open part was whether asking is honest: a reader who skipped
because they were tired would have to pick one, and the answer would be partly
an artifact of asking. A tired reader can leave explore mode instead, and
leaving records nothing, so every passover is an answer somebody chose to give.

A claim nobody has engaged with still tells you about attention and nothing
about truth, and a claim covered in `dont_know` hasn't reached anyone able to
speak to it. The scoring rules still have a placeholder saying a scorer never
treats a claim nobody reacted to as a doubted claim.

