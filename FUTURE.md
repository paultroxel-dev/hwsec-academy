# FUTURE.md — parked ideas, build only after current design phase completes

## Multi-course expansion (master academy)
Rebuild as a generic course platform. Add:
- public/data/courses.json — course id, title, term, units[]
- #/courses landing view + nav course switcher
- Scope lesson IDs as <course>:<unit>:<lesson>
Target courses (SCU undergrad track):
1. Logic Design
2. Circuit Analysis I
3. Differential Equations
4. Physics of Electricity and Magnetism
5. C Programming I
6. Linux Command Line
7. Calculus I, II & Multivariable Calculus (single page)
Note: courseware/policy check before adding any professor-provided
materials; own notes and self-authored quizzes only.

## Interactive embedded learning (high priority when resumed)
- "interactive" content-block type: solvable problems, self-checking
  exercises, coding challenges rendered in-page
  - C Programming: embedded runnable challenges (WASM-based runner?
    or a simple input/output matcher — investigate before building)
  - Diff Eq / Circuit Analysis: parametrized problem generators with
    worked-solution reveal (pure JS, no backend needed)
- Bonus structure: mark blocks as "required" vs "bonus challenge"

## Richer lesson content (medium priority)
- Images and GIFs embedded across ALL courses including hardware
  security units (schema already supports type: "image"; needs an
  images/ asset directory and licensing discipline on sourced media)
- Longform written lessons: 1-2 page explanatory essays per lesson,
  layered on top of (not replacing) assigned readings — content
  blocks already support this; it's authoring work, not build work

## MASTER COURSE ROSTER (reconciled 2026-12-16, supersedes scattered lists)
Single source of truth, merged from: SCU-track core (original), Paul's Dec-13
signed-off queue, Lumo's wishlist, and 2026-12-16 proposals. Priority order
within tiers; tiers still obey the hardening->Sneak-Thief->pours queue.

### Tier 1 — Core undergrad track (SCU-aligned, the spine)
1. Linux Command Line (FIRST pour, judge-backed)
2. C Programming I-II-III (III = data structures/algorithms) [Paul, Dec-13]
3. Assembly [Paul, Dec-13; prerequisite for RE progression]
4. Python [Paul, Dec-13]
5. C++ [Paul, Dec-13]
6. Logic Design
7. Circuit Analysis I (+II material folded in as advanced units) [Paul request]
8. Calculus I, II & Multivariable (single page) — gets KaTeX + MathLive
   toolbar + Tier-1 CAS step-by-step treatment
9. Differential Equations
10. Physics: Electricity & Magnetism
11. Linear Algebra [Dec-13: phasors, Fourier, SDR, side-channel correlation]
12. Signals & Systems / DSP [Dec-13 + Paul 2026-12-16 reconfirm; bridges
    RF/SDR, side-chain with signal-chain course]
13. Probability & Statistics [Dec-13: CPA is Pearson correlation]
14. Computer Architecture [Dec-13 + Paul 2026-12-16 reconfirm; Ben Eater
    formalized; pipeline/cache fault-injection targets]
15. Embedded / Bare-Metal Programming [Lumo proposal, Paul-open; NUCLEO/
    RP2040/nRF52840/ESP32 bench already stocked]
16. Numerical Methods [Dec-13 stretch: why simulators converge or lie]
17. Verilog (primary HDL; VHDL as comparative units inside, not a parallel
    course) [Paul 2026-12-17, reconfirmed 2026-12-19; feeds the FPGA-security
    wedge, Tier 2 #4; per 2026-12-17 NEW COURSE RULINGS below]
18. VLSI survey (chip-design fundamentals, physical-attack + supply-chain
    tie-ins; NOT full-custom layout depth) [Paul 2026-12-17 ruling, added to
    tier 2026-12-19]
19. Circuit Analysis I, pure (EE Core track on the site, alongside Logic
    Design; twin to the Integrations course "Circuit Analysis for Attackers",
    which keeps its applied shelf slot) [Paul 2026-12-19, prompted by the
    /learn tile rename; closes the pure-course gap behind the existing
    /foundations/electrical library]

### Tier 2 — Security specialization (the Foundry differentiators)
Signal chain & measurements, radio & wireless security, RE progression,
FPGA-security wedge, math-for-cryptographers, legal & ethics, threat modeling
& paper-reading (master's tier), hardware supply chain, Vuqlero pour.

### Tier 3 — Peripheral modules (mission frame)
IDE mastery, AI-tools automation lesson, hardware-lab cross-index,
security-hardening tutorials (Exhibit A doctrine), researcher-roles module,
curated learning-resources ledger + further-reading arcade, structured
learning-path plan (DEFERRED per Paul 2026-12-16 until more material
exists; fuses with onboarding tour slab #11).

### SITE ORGANIZATION OVERHAUL [Paul-flagged 2026-12-17, elevated attention]
Paul: "the setup is a bit confusing right now" — wants an overhaul "fairly soon."
Current nav: Learn/Practice/Programming/Reference/Beyond, five groups; courses
spread across six tracks; foundations library parallel-linked. Paul-voiced items
to fold in when this session happens: foundations tiles alphabetization,
unified drill/gym button styling, Ben Eater foundations-video inheritance
(media.js CATEGORY_VIDEO), EDU_VIDEO.serial malformed V() call, Drill/Ladder
unauthenticated state copy. TIMING: Paul says fairly soon — candidate to slot
after the first C pour batch lands, before the big pour acceleration, since a
reorg is cheaper before hundreds of lessons accumulate. Not before C pour start.

### INTEGRATIONS SECTION + CURRICULAR FLOW [Paul 2026-12-17 evening]
Paul: "hodgepodge of courses specific to math/physics/whatever applied to
hwsec... could be an integrations section where the most valuable lessons get
hwsec context while referencing back to the original lesson. Needs to be
organized better — a more logical flow than a folder of loose classes."
=> Part of SITE ORGANIZATION OVERHAUL: design an integrations layer
(cross-links from hwsec-applied lessons back to their pure-math/physics
originals), plus a curricular-flow pass (prereq graph, sensible ordering)
across all courses/tracks. Do NOT touch before Paul approves the org session.

### COACH-MARKS / PRODUCT TOURS [Paul-requested 2026-12-17, extends onboarding slab #11]
Every interactive widget gets a rewatchable intro tour: spotlight overlay,
per-button highlighted, tooltip explaining function EVEN where 'obvious'
(Paul's explicit call - AI-capability literacy gap applies to users too).
Tech: Shepherd.js or Intro.js (MIT); localStorage seen-state; 'Take the tour'
hub rewatchable anytime. Ship with the interactivity retrofit audit pass.

### AUTOMATION MAXIMIZATION TRACK [Paul-requested 2026-12-17, post-pours exploration]
Survey every hwsec workload agents/scripts can absorb, aiming for maximum
efficiency + the interview 'hadn't thought of that' factor (tools mastery as
a demonstrable skill). Candidate pipeline census: datasheet->bench-note
(LIVE), pcap triage (tools ready), flash-dump diffing, firmware-diff 
pipelines, log triage, vision-lane screenshot/datasheet-photo notes,
capture labeling, overnight batches. IDEA-DROP PROTOCOL: Paul drops ideas
as they come -> logged here -> NOT implemented immediately; batched into
the exploration session post-pours.

### WORKED-EXAMPLE RENDERING PIPELINE [extends wishlist #14]
Circuit-analysis worked examples rendered via schemdraw (Python, MIT -
deterministic, code-generated SVG/PNG): labeled schematics, staged
Thevenin-style redraws (combine/collapse/annotate) produced PROGRAMMATICALLY
- editing the script = redrawing the circuit. NOT generative-image AI for
schematics (it hallucinates symbols; fine for mood boards, not nets).
Lumo also hand-draws SVG schematics + ASCII sketches in-chat on demand.
Video lectures: Lumo finds specific problem-solving videos per topic on
request (Thevenin, superposition, op-amps...) - ongoing service, not a slab.

### AUTOMATION CONSTRAINTS + FULL LANE SURVEY [Paul-requested 2026-12-17 evening]
HARD CONSTRAINTS governing every automation idea:
- Venice: $5/mo capped key — automation MUST be local-first (ollama lane)
- Local GPU: 12GB VRAM, ONE model resident at a time — parallel LLM stacks =
  thrash; serialize all agent runs, one per night per schedule
- Sync tool calls: 120s ceiling kills process groups — everything long launches
  detached (setsid nohup) and is polled by disk-truth
- One writer per repo: .AGENT-LOCK honored before ANY automated run; agents
  write into designated subtrees only, never ~/.secrets/, never .dev.vars
- Nightly window: 01:00 batch ritual exists; hygiene jobs must be quiet or
  sequenced after the Sherlock batch, not concurrent (GPU contention)
LANES BEYOND DATASHEET INTERPRETATION (feasibility ranked):
1. LIVE now technically: pcap triage (tools ready, blocked on PCAPdroid capture)
2. Near: flash-dump diffing + firmware-diff pipelines (pure script, no LLM —
   bindiff-style summary via ollama optional)
3. Near: log triage (agent harness read_file + patterns; sandbox a logs dir)
4. Content QA automations (NO LLM needed, highest ROI per effort):
   - citation-key existence check (phantom citations) — grep SOURCES registry
     vs all [[N]] usages; scripted, commit-gated
   - external URL liveness sweep — oEmbed/curl, batched, logs dead links
   - widget-math spot verification — run widget fixtures headless
   - secrets-scan credential-shape refinements (lessons now false-positive
     on prose; automated scanner needs content-aware patterns)
5. Worked-example schemdraw batching — generate/regenerate SVG assets per
   lesson, programmatic, deterministic, no GPU
6. Assessment-integrity batch checks per pour — duplicate exercise ids, track
   refs in directives resolving (the c-types-1 class of bug), directive
   indentation/whitespace lint (flush-column-zero rule) — SHOULD SHIP WITH THE
   NEXT POUR as a pour-validation script
7. v-next banked: nightly hygiene cron, retry logic, multi-mission draining

### OVERNIGHT BATCH v1 [staged 2026-12-17]
security/automation/sherlock-batch.sh + bench-notes/queue/ drop dir + Lumo
scheduled task at 01:00 local. Sleep inhibition via systemd-inhibit during
runs. BIONIC OVERNIGHT VERDICT: stays PAUSED. Two concurrent LLM stacks
contend for the same 12GB VRAM (qwen3:14b resident = 9.3GB) - parallel models
= thrash, not throughput. SERIALIZE agents; do not parallelize across stacks.

### OVERNIGHT AUTOMATION LANES [logged 2026-12-17, post-A4 capability]
(1) Sherlock batch queue: cron wrapper, serial detached missions vs bench-
notes/ - datasheets in tonight, notes at breakfast, offline $0. (2) Nightly
hygiene cron: battery + git-status + disk snapshot to log. (3) Accuracy-
audit batches (URL liveness, citation keys) as overnight jobs. Small slab,
next thread. Lumo-side scheduled-task design convo pending.

### CIRCUIT ANALYSIS TUTOR DECISION [made 2026-12-17]
FORGO tutor this quarter. Deal: paste ALL attempted problems to Lumo for
step-by-step graded diagnosis (which sub-skill broke). Escape hatch: 2+
consecutive weeks stuck on one topic = surgical 2-3 session tutor burst,
topic only, no standing subscription. Worked-examples system (item 14)
is the practice backbone.

### AGENT LITERACY (Paul-requested 2026-12-17, elevated priority)
Paul: web-design learning deprioritized, AGENT learning elevated. Deliverable
exists: Agent Lab Handbook (canvas doc, 2026-12-17) — concepts, step-by-step
mission ritual, practice scenario ('Second Datasheet' solo run), trouble-
shooting table from real failures, num_ctx + retry-logic open items. Copy a
permanent version to security/agent-safety/. Feeds ai-09/ai-10 pours.
NEW sub-item: 'Choosing an IDE by model features + deliberately USING those
features' (per Paul 2026-12-17) — companion content to ai-09, distinct from
the existing IDE-mastery Tier-3 module (that one is editor tooling in
general; this one is model-driven IDE/agent features specifically).

### AI PROVIDERS & AGENTS TRACK (logged 2026-12-16, after Programming pours)
Standalone thread (prompt drafted in Foundry Thread 5, 2026-12-16). Order:
1. llm.server.js provider-abstraction refactor (Venice primary stays; Lumo API
   fallback IF Paul has Visionary/Ultra — $5/mo credit pre-paid; verify model
   IDs live before pinning).
2. Agent harness lab vs capped Venice key (tool schemas, no-interpolation
   dispatch, trace, stop conditions) — dogfoods ai-09/ai-10.
3. Ollama on Pop!_OS (VRAM check, 7-14B quantized, third offline provider).
4. Bench-assistant project (datasheet/PCAP ingestion -> summary to tracker).
Note: Lumo API priced $0.25/$1.00 per M tok (Lite) but ACCESS requires
Ultra/Visionary sub — Venice ($5/mo cap) remains cheaper unless Visionary
credit already paid for. Decided 2026-12-16: no provider churn mid-build.

### Debt recorded 2026-12-16
- Custom domain foundryhardwaresecurity.org NOT serving the Worker; old
  Base44 app still answers (Render/Caddy/uvicorn headers). Domain settlement
  is a Paul-hands slab BEFORE public announcement. Handoff v6's "already
  serves 200" claim was wrong — probe hostnames separately, never
  batch-credit. Lesson: verify delegation state, don't assume.
- Quill XSS pair (react-quill-new) deferred to Pass 2 — breaking change,
  needs explicit decision. Assess whether Quill HTML export ever reaches
  other users.

## MISSION FRAME (Paul, 2026-12-16 — governs everything below)
Finished product by SUMMER 2027 (~7.5 months out): every course filled out
through to the end, hw-sec content folded in, peripheral content complete.
Theme requirement: FREQUENT embedded interactive content in every lesson —
the site's existing interactives are the house style; new content must keep
it (solvable problems, self-checking widgets, simulations, drill mechanics).
This deadline re-weights the queue: after hardening + Sneak-Thief, content
pours become the main spine, wishlist flows beneath them as planned.

## Queue after hardening (authorized 2026-12-16, bottom of list)
Order of operations unchanged: Hardening Pass 1 -> Operation Sneak-Thief ->
existing content pours -> the items below, in order. No skipping ahead.

### Wishlist slabs (lower priority, flow after planned work)
1. Signal chain & measurements course — amplifiers/filters, noise, grounding,
   probing, ADC/DAC trade-offs. Missing EE pillar; doubles as side-channel
   capture prep.
2. Radio & wireless security course — modulation/ISM bands/packet structure ->
   BLE/802.15.4/Wi-Fi probing -> replay/MITM labs. Hardware-rich,
   content-poorest area; Catsniffer, Hunter Cat, Minino, nRF24 pair, RF gear.
3. Reverse-engineering progression — binwalk/strings/filesystems -> ARM/RISC-V
   assembly reading (feeds judge asm exercises) -> Ghidra tooling.
4. FPGA-from-security-angle — bitstream security, JTAG attacks, Artix-7 as
   glitch target (thin security wedge atop existing FPGA foundations).
5. Math-for-cryptographers bridge — modular arithmetic -> number-theoretic
   crypto -> lattice intuition for master's tier.
6. Legal & ethics of hardware hacking — CFAA, DMCA 1201 exemptions,
   responsible disclosure; Vuqlero = case material.
7. Threat modeling & paper-reading (master's tier) — dissect DPA/Rowhammer/
   Spectre-class papers, reproduce one-liners on CW Husky where possible.
8. Hardware supply-chain module — counterfeiting, secure boot chains (ties to
   boot-chain.jsx), flash-dump provenance.
9. "Build the Bench" meta-lab — Foundry lab-stack setup (Python env,
   pyserial, CW toolchain, Saleae-style tools) as lessons.
10. Tiered CTF flags (bronze/silver/gold) for mastery progression.
11. Onboarding hour-one guided tour -> Syllabus Map -> first lesson -> first
    drill -> first XP.
12. Search + library filter (promoted port-in ledger item — discoverability).
13. Glossary -> encyclopedia cross-link pass — every glossary term in prose
    links its entry; mechanical pass, thousands of links.
14. WORKED-EXAMPLES SYSTEM [Paul-requested 2026-12-16]: step-by-step solved
   problems embedded in lessons. Format: math = numbered LaTeX steps with a
   short written explanation beside EACH step (KaTeX already mandated);
   physics = math + prose reasoning; circuit analysis = labeled schematic
   drawn/redrawn per solution stage (redraw simplifications: combine
   resistors, collapse sources, annotate currents/voltages). SOURCING: NOT
   necessarily generated — adapting vetted textbook/OpenStax-style worked
   examples is fine (respect licenses; reformat to house style, cite source).
   Candidates: circuit-analysis, math (calc/lin-alg), physics pours first.

- Fold-in rule: per-pour assessment-integrity checks (fold into each content
  pour as it ships; never a separate giant audit).

### PORTFOLIO SITE (Paul-approved 2026-12-16, build soon — parallel-friendly)
SEPARATE site, not a Foundry page. Rationale: (1) Foundry is owner-gated — a
recruiter can't even log in; (2) recruiters want a 10-second story, Foundry is
the 10-week story; (3) Foundry itself is Exhibit A — the portfolio LINKS to it
(workers.dev /security page once live), narration lives in the portfolio.
Shape: static single-page (plain HTML/CSS/JS or Astro, no framework bloat),
deployed on Cloudflare Pages (free; the deploy itself is a CLI/CI lesson —
fits the Study Regime). Stylized + animated (scroll reveals, tasteful motion,
prefers-reduced-motion respected), with ONE signature interactive on-brand
widget (candidate: live "security header inspector" toy or spot-the-phish
mini-game) — house style carries over. Content spine: electrical-engineering-
student-turned-hardware-security narrative, Foundry as flagship project,
Vuqlero case study as Exhibit B, GitHub as the proof layer.
### Further-Reading resource pour (Paul's note 2026-12-16, LOW priority)
Under the further-reading/reference section: list all apps, websites, and video
games recommended in the "TryHackMe Usefulness for EE Students" thread
(2026-12-16) — the full ranked arcade map, incl.:
- Free/browser: OverTheWire ladder (Bandit->Leviathan->Narnia+Natas/Krypton),
  pwn.college, Learn Git Branching, Bitburner, OWASP Juice Shop, Google XSS
  Game, CodinGame, Microcorruption, picoCTF
- Paid games w/ transferability verdicts: Human Resource Machine, 7 Billion
  Humans, The Farmer Was Replaced, while True: learn(), Screeps, Hacknet,
  Grey Hack, hackmud, NITE Team 4, EXAPUNKS, TIS-100, SHENZHEN I/O
- Curate per Foundry's style contract: each entry gets WHY it transfers to
  hardware/embedded security (the Real-Code Test filter), not a bare list.

## INTERVIEW PREP MEGA-TRACK [NEW 2026-12-16, Paul-requested]
Goal: readiness for GRUELING interviews (technical + behavioral), as a life-priority track alongside the build. Requested components:
- Technical question banks w/ graded practice: EE fundamentals (circuits, digital/logic, signals), embedded/C (memory, pointers, bare-metal), security concepts (threat modeling, crypto basics, hw-sec attack classes), OS/networking.
- BEHAVIORAL: STAR-method drills, storytelling bank (career-switch narrative: EE->CS/security is a FEATURE - frame it), salary/counteroffer scripts, age-discrimination-proof positioning (30s+ = depth, not lag).
- MOCK INTERVIEWS: Lumo as adversarial interviewer (multi-round: screener, technical deep-dive, system-design-lite, stress round w/ interruptions), gamified scorecards.
- FLASHCARDS: copious, spaced-repetition-friendly (Anki-compatible export OR reuse Foundry's flashcard widget; decision at kickoff).
- HOW-TO-INTERVIEW GUIDES: pre-interview rituals, question-asking strategy, whiteboard/live-coding etiquette, rejection autopsy protocol.
- Tie-ins: resume-grader widget (exists), portfolio timing (job-app window), LeetCode-style grind plan sized to CS-switch decision.
Status: NOT YET SCOPED - kickoff session needed to size rounds + schedule relative to content pours (tension: pours vs prep, Paul arbitrates). Deserves its own thread/handoff block when started.

## CAREER PATH & INTERNSHIP STRATEGY [NEW 2026-12-16, pairs with INTERVIEW PREP MEGA-TRACK]
Premise (Paul's observation, VALIDATED): dedicated "hardware security" entry roles are scarce; the field is largely LATERAL-ENTRY (people pivot in from embedded firmware, EE test/validation, or software security). Strategy = adjacency + compounding public artifacts, NOT waiting for a direct door.
LANES (target 2 of 3 simultaneously):
1. GOV/NAT-LAB INTERN LANE (best undergrad access): DoD SMART Scholarship-for-Service, NIST SURF, NSF REUs at security labs, DHS/CISA + NSA co-op-style programs, AFRL/DOE labs. Hire undergrads, tolerate clearance timelines, real hardware groups. Long-standing programs - verify current cycles live at kickoff.
2. INDUSTRY PRODUCT-SECURITY LANE: internships titled "embedded firmware", "firmware engineer", "product security" at semiconductor (Intel/AMD/Qualcomm/NVIDIA-class), automotive, medical-device companies. Enter as embedded generalist, pivot internally to security (typical 2-4yr conversion).
3. BOUTIQUE/RESEARCH LANE: security consultancies rarely take undergrad interns, BUT make exceptions for public research output. This lane is EARNED, not applied for.
CURRENCY OF THE FIELD (compounds annually, unlike GPAs): documented bench attacks (ChipWhisperer side-channel/glitching write-ups), hardware CTF village placements, OSS contributions, conference presence (DEF CON Hardware Hacking Village volunteering = network + learning).
THE LADDER: EE/embedded internship -> embedded FW role -> internal security pivot OR security-adjacent SWE -> hwsec specialization. Target landing zone by ~2029-2030: product security engineer w/ hardware scope.
DEGREE TENSION: embedded/hwsec roles hire EEs readily; pure-CS switch only pays off if the SOFTWARE lane is the destination. Do NOT switch majors for prestige; the EE + demonstrated security portfolio is the rarer combo.
ADVANTAGES TO LEAN ON: bench portfolio (rare among applicants), Foundry as build-proof, 30s+ = maturity signal for intern cohorts, career-switch narrative = feature not bug.
CADENCE: internship apps open ~Aug-Oct for following summer; portfolio artifacts should exist BEFORE the window opens, not during.

### COMPENDIUM OF BENCH TOOLS [Paul-approved 2026-12-17 — ALL 15 ACCEPTED]
Verbatim pitch (Paul, 2026-12-17): "I want to have a compendium of browser tools.
It can be things that interact with the hardware, measurement tools, special kinds
of calculators, agents that carry out certain frequently repeated tasks, things
that are gamified and interactive and uniquely useful to either hardware
engineering or one of the underlying topics. Bonus points if its a tool that
nobody thought of yet."
PROVENANCE NOTE: an earlier voiced version of this idea (previous thread) was
never ledgered — recovered and recorded here 2026-12-17.
BUILD ORDER (Paul decision): ATTACH TO POURS — each tool ships inside the pour
that needs it; no big-bang hub launch. A Tools hub page can accrete later.
ROSTER (S/M/L = effort, star = genuinely novel, plug = talks to real hardware):
- Hardware-facing: (1) Serial Console [plug, S, Web Serial API] (2) Logic-Capture
  Decoder [M, CSV in, UART/SPI/I2C timeline decode] (3) Mini-binwalk Flash
  Dumper [M, entropy map/strings/header sniff] (4) PCAP Triage Viewer [M,
  doubles as the A4 pcap mission made public]
- Measurement: (5) Component Decoder Ring [S, resistor bands/SMD/cap markings,
  bidirectional]
- Calculators: (6) Scope-Math Workbench [M, dBm/W/Vrms + probe-loading sim]
  (7) Mathway-lite Step Calculator [M, Tier-1 CURATED: Nerdamer or Algebrite
  (MIT, offline in-browser) + KaTeX house-written numbered steps; solves one
  class beautifully at a time; Mathway PARITY REMAINS OUT OF SCOPE per v10;
  ships with math pours] (8) Register Map Studio [star, M, bitfields in ->
  C macros + clickable bit playground out; feeds c-08..c-12] (9) Unit-Safe EE
  Scratchpad [M, Ohm/Kirchhoff/RC/impedance, unit-checked exact fractions]
- Task-runners: (10) TLV Frame Lab [star, M, struct grammar in -> hex parse +
  serialize live both directions; c-12's lab] (11) Log Triage Trainer [S,
  graded pattern-hunting]
- Gamified: (12) Mystery Box [star, M, probe pins to infer hidden circuit,
  wire-budget black-box game] (13) Glitch Range [S, tune width/offset to hit
  instruction window, scored] (14) Correlation Hunt [star, L, CPA as playable
  detective game — does not exist anywhere] (15) Hex Miner [S, mining-themed
  binary-decode puzzles]
RULE: building a compendium tool does NOT jump the pour queue; it rides the
pour that needs it (Register Map Studio + TLV Frame Lab ride the C pour arc;
Mathway-lite rides math pours; Serial/Logic tools ride bench/embedded pours).

### NEW COURSE RULINGS [Paul-requested 2026-12-17, post-compendium]
- VERILOG: YES — primary HDL course (rider: feeds FPGA-security wedge, wishlist
  #4). VHDL: comparative units INSIDE the Verilog course, not a parallel course;
  weight for gov/defense lane where VHDL still dominates.
- VLSI: YES — survey-depth "chip-design fundamentals" course, tied to physical
  attacks + hardware supply-chain module; NOT full-custom layout depth.
- MICROPROCESSORS/MICROCONTROLLERS: absorbed by the two already-planned courses
  (CompArch covers microprocessor internals; Embedded/Bare-Metal covers
  microcontroller practice). Outlines must name these topics explicitly so
  coverage is provable. No new courses.
All three rulings slot in the EE Core school (School 3) pour order, after the
programming pours, alongside Logic Design (their natural prerequisite).

### LEARNING-APIs ANGLE [Paul-curiosity, logged 2026-12-17, NOT scheduled yet]
Paul wants to learn APIs and their applications. Assets already owned: the
provider-adapter gateway (a6108cb) is a real OpenAI-compatible client chain
(venice→lumo, 402/429/5xx fallback) — a living textbook. LM Studio's local
server (localhost OpenAI-compatible) = free uncapped sandbox for first API
clients. Fold into ai-09/ai-10 pours when they arrive; possible lanes: third
provider (offline), vision-automation (datasheet photo → bench note).
