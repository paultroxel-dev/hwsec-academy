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
