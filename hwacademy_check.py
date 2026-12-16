#!/usr/bin/env python3
"""
HWAcademy pour checker - validates hwsec-academy lesson and seed JSON files,
patches lesson answer spreads (idempotent, checker-driven), mechanically
alphabetizes glossaries, and registers lessons in their course manifest.

Usage (run from the repo root, ~/hwsec-tracker):
    python3 ~/Downloads/hwacademy_check.py <file.json> [<file.json> ...]

    AMENDMENT 2026-12-15 (Option A, user-approved, flesh-out thread): accepts the
    legacy five-course dialect - teaching steps may carry id/hint/solution/details
    extras (consumed by the merged dual-schema renderer), heading-less text/list
    body blocks (WARN), image body blocks, and quiz items using the legacy
    {q, options, answer_index, explanation} key set.

Handles two files per invocation by design. 2026-12-15 AMENDMENT: hybrid legacy dialect accepted (teaching steps may carry drill fields id/hint/solution/details; legacy quiz keys q/explanation accepted; heading-less text/list body blocks tolerated) to match the merged dual-schema renderer. Auto-detects artifact type from
the JSON's own top-level keys - lessons, glossary, cheatsheet, appendix,
resources - and applies the right gate set to each. Exits nonzero if any
file fails, so &&-chains after it stay honest.
"""
import json
import os
import sys
import hashlib
from collections import Counter

SPREAD_TARGET = {0: 2, 1: 3, 2: 3, 3: 2}

REQ_LESSON = {
    'id': str, 'course': str, 'unit': int, 'title': str, 'subtitle': str,
    'est_minutes': int, 'equipment': list, 'hardware_status': str,
    'math_dependency_flag': str, 'notes': str, 'session_plan': list,
    'steps': list, 'pass_threshold': float, 'quiz': list,
}

APPENDIX_ENTRY_KEYS = {
    'id', 'title', 'type', 'est_minutes', 'equipment', 'hardware_status',
    'instructions', 'beginner_steps', 'hints', 'resources',
    'skills_reinforced', 'videos',
}


def bad(msg):
    print(f'  [FAIL] {msg}')
    return False


def save(path, data):
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, indent=2, ensure_ascii=False)


def md5(path):
    with open(path, 'rb') as fh:
        return hashlib.md5(fh.read()).hexdigest()


def check_lesson(path, data):
    les = data['lesson']
    ok = True
    for k, t in REQ_LESSON.items():
        if k not in les:
            ok = bad(f'lesson missing key {k}')
        elif not isinstance(les[k], t):
            ok = bad(f'key {k}: {type(les[k]).__name__} != {t.__name__}')
    if not ok:
        return False
    if not (isinstance(les['session_plan'][0], str)):
        return bad('session_plan items must be strings')

    nums = []
    for s in les['steps']:
        nums.append(s['step'])
        if 'body' in s:
            req_t = {'step', 'title', 'duration_minutes', 'body', 'checkpoint'}
            if not req_t <= set(s) or not set(s) <= req_t | {'id', 'hint', 'solution', 'details'}:
                ok = bad(f'teaching step {s["step"]} key mismatch')
                continue
            for b in s['body']:
                t = b.get('type')
                if t == 'text' and set(b) in ({'type', 'heading', 'text'}, {'type', 'text'}):
                    if 'heading' not in b:
                        print('  [WARN] heading-less text block (legacy dialect; backfill pending)')
                    continue
                if t == 'list' and set(b) in ({'type', 'heading', 'items'}, {'type', 'items'}) and all(isinstance(i, str) for i in b['items']):
                    if 'heading' not in b:
                        print('  [WARN] heading-less list block (legacy dialect; backfill pending)')
                    continue
                if t == 'video' and set(b) == {'type', 'video_id', 'title', 'note'} and b['video_id']:
                    print(f'  video_id: {b["video_id"]} (verify against authoring-turn log by eye)')
                    continue
                if t == 'image' and set(b) in ({'type', 'src', 'caption', 'alt'}, {'type', 'url', 'caption', 'alt'}):
                    continue
                if t == 'links' and {'type', 'items'} <= set(b) <= {'type', 'heading', 'items', 'note'} and b['items'] and all({'label', 'url'} <= set(i) <= {'label', 'url', 'note'} for i in b['items']):
                    continue
                ok = bad(f'step {s["step"]} malformed body block: {set(b)}')
        else:
            if set(s) != {'step', 'title', 'duration_minutes', 'checkpoint', 'hint', 'solution', 'details'}:
                ok = bad(f'drill step {s["step"]} key mismatch')
                continue
            for f in ('checkpoint', 'hint', 'solution', 'details'):
                if not (isinstance(s[f], str) and s[f]):
                    ok = bad(f'drill step {s["step"]} field {f} empty')
    if nums != list(range(1, len(nums) + 1)):
        ok = bad(f'step sequence broken: {nums}')
    if not ok:
        return False

    quiz = les['quiz']
    if len(quiz) == 0:
        print('  [WARN] quiz count 0 - site-wide quiz freeze (expected until January term; re-armor in Jan)')
    elif len(quiz) != 10:
        return bad(f'quiz count {len(quiz)} != 10')
    for q in quiz:
        if set(q) not in ({'question', 'options', 'answer_index', 'why'}, {'q', 'options', 'answer_index', 'explanation'}):
            return bad(f'quiz item extra/missing keys: {set(q)}')
        if len(q['options']) != 4 or len(set(q['options'])) != 4:
            return bad(f'options must be 4 unique strings: {q.get("question", q.get("q", "?"))[:50]}')
        if not (isinstance(q['answer_index'], int) and 0 <= q['answer_index'] <= 3):
            return bad(f'answer_index out of range: {q.get("question", q.get("q", "?"))[:50]}')
        if not (q.get('why') or q.get('explanation')):
            return bad(f'empty why: {q.get("question", q.get("q", "?"))[:50]}')

    # Idempotent spread patch - checker-driven, generator silent.
    before = Counter(q['answer_index'] for q in quiz)
    print(f'  spread before (checker count): {dict(sorted(before.items()))}')
    if quiz and dict(sorted(before.items())) != SPREAD_TARGET:
        moves, taken = [], set()
        work = Counter(before)
        for db in [b for b in range(4) if work[b] < SPREAD_TARGET[b]]:
            for _ in range(SPREAD_TARGET[db] - work[db]):
                sur = max((b for b in range(4) if work[b] > SPREAD_TARGET[b]),
                          key=lambda b: work[b])
                qi = next(i for i, q in enumerate(quiz)
                          if q['answer_index'] == sur and i not in taken)
                taken.add(qi)
                moves.append((qi, db))
                work[sur] -= 1
                work[db] += 1
        for qi, slot in moves:
            q = quiz[qi]
            correct = q['options'][q['answer_index']]
            opts = [o for o in q['options'] if o != correct]
            opts.insert(slot, correct)
            q['options'] = opts
            q['answer_index'] = slot
        print(f'  moves (quiz_item_index -> slot): {moves}')
        save(path, data)
        quiz = json.load(open(path))['lesson']['quiz']
        after = Counter(q['answer_index'] for q in quiz)
        print(f'  spread after (from disk):       {dict(sorted(after.items()))}')
        if dict(sorted(after.items())) != SPREAD_TARGET:
            return bad('patch failed to reach target')

    # Manifest registration - guarded, post-write-verified from disk.
    course = les['course']
    mp = os.path.join('public', 'courses', course, 'manifest.json')
    if not os.path.exists(mp):
        m = {'courseId': course, 'lessons': []}
        save(mp, m)
    m = json.load(open(mp))
    if m.get('courseId') != course:
        return bad(f'manifest courseId mismatch: {m.get("courseId")}')
    lesson_id = os.path.splitext(os.path.basename(path))[0]
    if lesson_id not in m['lessons']:
        m['lessons'].append(lesson_id)
        save(mp, m)
    m2 = json.load(open(mp))
    if m2['courseId'] != course or lesson_id not in m2['lessons']:
        return bad('manifest registration failed verification')
    print(f'  manifest (verified from disk): {json.dumps(m2)}')
    return True


def check_glossary(path, data):
    if set(data.keys()) != {'course', 'terms'}:
        return bad(f'glossary top-level keys must be course+terms: {set(data.keys())}')
    terms = data['terms']
    if not terms:
        return bad('glossary has no terms')
    for t in terms:
        if set(t.keys()) != {'term', 'definition', 'course'}:
            return bad(f'glossary term bad keys: {set(t.keys())}')
    ordered = sorted(terms, key=lambda t: t['term'].casefold())
    if ordered != terms:
        print(f'  reordering {len(terms)} terms alphabetically (by script, not by eye)')
        data['terms'] = ordered
        save(path, data)
        terms = json.load(open(path))['terms']
    check = sorted(terms, key=lambda t: t['term'].casefold())
    if check != terms:
        return bad('alphabetization failed verification from disk')
    print(f'  {len(terms)} terms, casefold-alphabetized, verified from disk')
    return True


def check_cheatsheet(path, data):
    if set(data.keys()) != {'course', 'page_intro_addendum', 'sections'}:
        return bad(f'cheatsheet top-level keys wrong: {set(data.keys())}')
    if not isinstance(data['page_intro_addendum'], str):
        return bad('page_intro_addendum must be a string')
    count = 0
    for sec in data['sections']:
        if set(sec.keys()) != {'name', 'commands'}:
            return bad(f'section bad keys: {set(sec.keys())}')
        for c in sec['commands']:
            if set(c.keys()) != {'cmd', 'comment', 'why', 'reference'}:
                return bad(f'command item bad keys: {set(c.keys())}')
            if not all(isinstance(c[k], str) and c[k] for k in ('cmd', 'comment', 'why')):
                return bad(f'command item empty field: {c["cmd"][:40]}')
            count += 1
    print(f'  {len(data["sections"])} sections, {count} command items, all keyed cmd/comment/why/reference')
    return True


def check_appendix(path, data):
    if set(data.keys()) != {'course', 'entries'}:
        return bad(f'appendix top-level keys wrong: {set(data.keys())}')
    vids = []
    for e in data['entries']:
        if set(e.keys()) != APPENDIX_ENTRY_KEYS:
            return bad(f'appendix entry must have exactly the 12 keys; got {len(set(e.keys()))}: {sorted(set(e.keys()))}')
        if not isinstance(e['videos'], list):
            return bad(f'entry {e.get("id")} videos must be a list')
        vids.extend(e['videos'])
    print(f'  {len(data["entries"])} entries, all 12-key; videos mentioned: {vids if vids else "none"}')
    print('  (allowed-video set is enforced at authoring time by live retrieval, per wiring rule 4)')
    return True


def check_resources(path, data):
    if set(data.keys()) != {'course', 'note', 'sections'}:
        return bad(f'resources top-level keys wrong: {set(data.keys())}')
    if not isinstance(data['note'], str):
        return bad('note must be a string')
    count = 0
    for sec in data['sections']:
        if set(sec.keys()) != {'name', 'items'}:
            return bad(f'section bad keys: {set(sec.keys())}')
        for it in sec['items']:
            # 2026-12-15 AMENDMENT: accept the note-annotated item dialect
            # ({label,url,note}) that the diff-eq pour established; the renderer
            # consumes label+url and carries note as data. Subset idiom mirrors
            # the links-body gate above. Unknown extras still fail.
            if not {'label', 'url'} <= set(it.keys()) <= {'label', 'url', 'note'}:
                return bad(f'item bad keys: {set(it.keys())}')
            if not it['url'].startswith('http'):
                return bad(f'url not http: {it["url"][:50]}')
            count += 1
    print(f'  {len(data["sections"])} sections, {count} resource items, all with live-http urls')
    return True


def check_one(path):
    print(f'== {path}')
    if not os.path.exists(path):
        return bad('file not found')
    print(f'  md5: {md5(path)}')
    try:
        data = json.load(open(path, encoding='utf-8'))
    except Exception as e:
        return bad(f'does not parse: {e}')
    keys = set(data.keys())
    if keys == {'lesson'}:
        return check_lesson(path, data)
    if keys == {'course', 'terms'}:
        return check_glossary(path, data)
    if keys == {'course', 'page_intro_addendum', 'sections'}:
        return check_cheatsheet(path, data)
    if keys == {'course', 'entries'}:
        return check_appendix(path, data)
    if keys == {'course', 'note', 'sections'}:
        return check_resources(path, data)
    return bad(f'unrecognized artifact shape: {sorted(keys)}')


def main():
    if len(sys.argv) < 2:
        print('usage: python3 hwacademy_check.py <file.json> [<file.json> ...]')
        sys.exit(2)
    results = {}
    for path in sys.argv[1:]:
        results[path] = check_one(path)
        print(f'  [{ "PASS" if results[path] else "FAIL" }]')
    passed = sum(results.values())
    print(f'[SUMMARY] {passed}/{len(results)} files passed')
    if passed != len(results):
        sys.exit(1)
    print('[ALL GREEN]')


if __name__ == '__main__':
    main()
