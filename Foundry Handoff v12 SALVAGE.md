FOUNDRY — HANDOFF v12 SALVAGE ANNEX (written 2026-12-17)
=========================================================
STATUS: Reference annex to Handoff v13. NOT a handoff. Every state claim in
v12 (commit counts, c-11 "staged", deployment bundles) is SUPERSEDED by v13
plus whatever git log says today. This file exists to preserve (1) v12's
forward-looking plans, reslotted onto v13's runway, (2) pour doctrine v13
omits, (3) structures v13 doesn't restate. Future threads: treat v13 as the
living handoff; grep-disk before trusting ANYTHING here. Full verbatim v12
remains retrievable via knowledge search of the v12-emitting thread.

SECTION 1 — V12 PLANS, RESLOTTED ONTO THE V13 RUNWAY
----------------------------------------------------
P1. Pour doctrine + landmine ledger (Sections 2-3 below): ACTIVE NOW. Load
    before any pour session. v13 carries neither.
P2. SITE ORGANIZATION OVERHAUL. v12 said "next after c-12." v13 reslots:
    AFTER R6 (legacy schema cleanup), BEFORE the MVP wave — the nine MVPs
    consume nav + schema, so reorg once, first. Fold into the same session:
    v13's parked "today's mission" homepage idea (D3) and the 3-tier labs
    revamp. Full v12 fix list: 5-school hierarchy nav, placeholder tiles for
    the whole roster, integrations layer, foundations alphabetization,
    unified drill/gym button styling, Ben Eter CATEGORY_VIDEO.foundations
    inheritance fix, EDU_VIDEO.serial malformed V() call, Drill/Ladder
    unauth state copy. Paul kickoff required; laptop session.
P3. PROGRAMMING + EE CORE POURS. Python outline first (Paul approves), then
    batches via Recipe v4; then C++/Assembly/Rust outlines; then EE CORE
    FIRST (Circuit Analysis I -> Logic -> CompArch) alongside cli-04..10.
    Slot: content lane resumes as laptop work AFTER R2 (deploy finished).
    January belongs to D7's "one flagship hands-on lab" ruling — it outranks
    pour acceleration through January. Mobile pockets NOW: outlines and
    drill-bank drafting only; never displaces R1-R4.
P4. REGISTER MAP STUDIO (compendium STAR, anchor c-08, feeds c-08..c-12).
    Promote as the leading candidate for D7's flagship hands-on lab and R5's
    "one flagship demo": it is the compendium tool most tied to now-finished
    C content. Scope when Paul picks the flagship; do not build early.
P5. TLV FRAME LAB. Stays parked at v13 R7 (compendium attach point). c-12 is
    committed content now; the lab follows the tool, not the lesson.
P6. ACCURACY AUDITS. Next batch: widget-math spot checks, URL liveness,
    citation-key existence vs SOURCES registry. Batch with the first
    post-c-12 pour ritual, or convert to overnight jobs. pour-validate runs
    in EVERY ritual (now lockstep-fixed — v13 L2: it is the FOURTH directive
    consumer).
P7. OVERNIGHT AUTOMATION EXTENSIONS: hygiene cron, multi-mission draining
    (Paul idea-dropped), accuracy jobs — batch post-pours. Sherlock queue:
    8 datasheets, NONE drained as of Dec 17; keep locks clear at night;
    stm32f4 still deferred pending Paul.
P8. INTERVIEW-PREP + CAREER STRATEGY scoping: after R5 announcement
    mechanics. Apps open ~Aug-Oct; lateral-entry validated; EE+portfolio
    over CS-switch. Automation/compendium work doubles as portfolio.
P9. Items v13 already carries (kept here only for detail v13 lacks): custom
    domain = registrar-hostage, ~6-mo Wix lock believed, Base44 account KEPT
    ALIVE, DO NOT CLOSE; old Base44 app OFF-LIMITS for Sneak-Thief; quill
    pair + 2-lows = Pass 2 decisions.

SECTION 2 — POUR DOCTRINE v13 OMITS (load before every pour)
-------------------------------------------------------------
LESSON-POUR RECIPE v4 (condensed, authoritative):
1. FIXTURE LAW FIRST: author teach + solutions + starters as PLAIN C under
   /tmp; gcc -std=c11 -Wall -Wextra; run EVERY fixture stdin. Hand math is
   WRONG until gcc agrees. No prose numbers before this step.
2. Stage lesson body /tmp/<lesson>-body.txt via heredoc: escaped backticks
   (\`), C escapes typed as they read (\n, \0 — single form), real newlines
   real. Grep for stumble-phrases before splicing.
3. MECHANICAL CONVERTER for judge code: author C plainly, then cv():
   backslash -> double backslash, ' -> \', real newline -> \n. NEVER
   hand-assemble JS-string escapes from C (failed twice before becoming
   law). Lesson bodies are TEMPLATE LITERALS: double the single-backslash
   DISPLAY escapes (\n, \0) ONLY; escaped backticks SURVIVE the splice
   UNTOUCHED; use plain " never \" (eslint no-useless-escape).
4. SPLICES: module — anchor on FULL '    {\n      id: "<module>",' opener,
   count==1 assert, insert BEFORE (C modules insert before c-parse). Lesson
   — tail anchor '    },\n  ],\n};' count==1; payload BEGINS with re-emitted
   consumed closer '    },\n    {' and does NOT end with its own closer
   (v13 L1: closer-first, closer-not-last). Node import-parity check
   IMMEDIATELY after EVERY splice — cheapest safety net we own.
5. DISK-ARTIFACT ROUND-TRIP: extract the spliced strings with escape
   EVALUATION (\n -> newline, \\ -> backslash, \' -> quote) — copying disk
   bytes verbatim is a harness bug, not a code bug. Wrap lesson fragments
   with stdio/stdint/stddef includes before gcc (fragments are intentionally
   include-less; -Wunused in starters = legitimate TODO).
6. GATES (separate commands, never chained after heredocs): pour-validate
   -> eslint --quiet -> vite build -> git add -> staged-diff secrets scan
   piped through | cat (pinpoint exact substrings; manual line-by-line audit
   of prose hits) -> Paul-hands commit -> push. Failed gate HALTS.

JUDGE MODULE ORDER, src/content/judge/c.js (early -> late): c-toolchain,
c-pointers-intro, c-arith, c-arrays, c-types, c-pointers, c-structs,
c-strings, c-bits, c-heap, c-parse. Insertion anchor for new C modules: full
c-parse opener, insert before it. Ladder directives: ::widget
ladder-<trackId>:<id,id,id>:: — all FOUR consumers of the directive grammar
(LessonBody, Reader, searchIndex, pour-validate) patch in LOCKSTEP.
