"""Convert the owner's workbook into a page-complete, indexed practice resource."""

import json
import re
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PRIVATE = ROOT / "private/workbook"
OUTPUT = ROOT / "public/workbook/pages"
OUTPUT.mkdir(parents=True, exist_ok=True)

UNITS = [
    (1, 4, ["Are you? Can you? Do you? Did you?", "The perfect date?", "The Remake Project"], ["Порядок слов в вопросах · повседневные выражения · алфавит", "Present Simple · внешность и характер · окончания -s", "Present Continuous · одежда и положение предметов"]),
    (2, 12, ["OMG! Where's my passport?", "That's me in the picture!", "One dark October evening"], ["Past Simple · отпуск и путешествия · окончания -ed", "Past Continuous · at, in, on · слабые формы was и were", "Последовательность событий и связки · глагольные выражения"]),
    (3, 18, ["TripAside", "Put it in your calendar!", "Word games"], ["Be going to · планы и прогнозы · аэропорт", "Present Continuous для договорённостей · глаголы с предлогами", "Who, which, where · объяснение значений слов · silent e"]),
    (4, 26, ["Who does what?", "In your basket", "#greatweekend"], ["Present Perfect: just, already, yet · домашние дела · make и do", "Present Perfect или Past Simple · покупки", "Something, anything, nothing · прилагательные -ed и -ing"]),
    (5, 32, ["I want it NOW!", "Twelve lost wallets", "How much is enough?"], ["Сравнительная степень · as…as · числа", "Превосходная степень и ever · описание города", "Much, many, a few, a little · too и enough · тело и здоровье"]),
    (6, 40, ["Think positive — or negative?", "I'll always love you", "The meaning of dreaming"], ["Will и won't для прогнозов · противоположные глаголы", "Will и shall: решения, обещания, предложения · verb + back", "Повторение настоящего, прошлого и будущего · усилители"]),
    (7, 46, ["First day nerves", "Happiness is…", "Could you pass the test?"], ["Инфинитив с to · глаголы и прилагательные", "Герундий · глаголы с -ing · предлоги", "Have to, must, mustn't · прилагательные с предлогами"]),
    (8, 54, ["Should I stay or should I go?", "Murphy's Law", "Who is Vivienne?"], ["Should и shouldn't · советы · значения get", "First Conditional · глаголы, которые легко перепутать", "Притяжательные местоимения · наречия образа действия"]),
    (9, 60, ["Beware of the dog", "Fearof.net", "Scream queens"], ["Second Conditional · животные и насекомые", "Present Perfect с for и since · страхи", "Present Perfect или Past Simple · биографии"]),
    (10, 68, ["Into the net", "Early birds", "International inventions"], ["Направление движения · спорт · предлоги", "Порядок слов во фразовых глаголах", "Страдательный залог · страны и национальности"]),
    (11, 74, ["Ask the teacher", "Help! I can't decide!", "Twinstrangers.net"], ["Used to · школьные предметы", "Might · образование существительных", "So и neither со вспомогательными глаголами · сходства и различия"]),
    (12, 82, ["Unbelievable!", "Think before you speak", "The English File quiz"], ["Past Perfect · выражения времени", "Косвенная речь · say и tell", "Вопросы к подлежащему · повторение вопросительных слов"]),
]
KEYS = {1: [88], 2: [88, 89], 3: [89], 4: [90], 5: [90, 91], 6: [91], 7: [91, 92], 8: [92], 9: [93], 10: [93, 94], 11: [94], 12: [95]}
PRACTICAL = [
    (1, 10, "Hotel problems", "Звонок на ресепшен и проблемы в гостинице", [88]),
    (3, 24, "Restaurant problems", "Заказ еды, счёт и исправление заказа", [89]),
    (5, 38, "The wrong shoes", "Покупки, размеры и возврат товара", [91]),
    (7, 52, "At the pharmacy", "Самочувствие и разговор в аптеке", [92]),
    (9, 66, "Getting around", "Как спросить и объяснить дорогу", [93]),
    (11, 80, "Time to go home", "Телефонные разговоры и прощание", [94]),
]
VERBS = r"(?:Complete|Match|Circle|Write|Re-order|Rewrite|Answer|Look|Read|Listen|Cross|Correct|Tick|Underline|Choose|Number|Cover|Put|Practise|Say|Respond|Find|Mark|Make|Order|Think|Give|Use|Are these|What do these signs mean)"
GROUP = re.compile(rf"^([a-h])\s+(?:[•›°»●QO@()\s]*\d{{1,2}}\.\d{{1,2}}\s+)?({VERBS}\b.*)")
HEADING = re.compile(r"^(?:([1-9])\s+)?(?:VOCABULARY|GRAMMAR|PRONUNCIATION|SOCIAL ENGLISH|CALLING RECEPTION|I'LL|WHY DON'T YOU|TAKING SOMETHING|AT THE RESTAURANT|GOING TO A PHARMACY|HAVE GOT|ASKING HOW|ON THE PHONE)\b")
LABELS = {"VOCABULARY": "Vocabulary", "GRAMMAR": "Grammar", "PRONUNCIATION": "Pronunciation", "SOCIAL ENGLISH": "Social English"}


def ordered_lines(number):
    layout = json.loads((PRIVATE / f"page-{number}-layout.json").read_text())
    rows = [r for r in layout if .065 < r["y"] < .98]
    right_starts = [r["x"] for r in rows if .32 < r["x"] < .72 and (HEADING.match(r["text"]) or GROUP.match(r["text"]))]
    boundary = min(right_starts) - .015 if right_starts else .5
    columns = [[r for r in rows if r["x"] < boundary], [r for r in rows if r["x"] >= boundary]]
    lines = [r["text"].strip() for column in columns for r in sorted(column, key=lambda r: (-round(r["y"] / .003), r["x"]))]
    merged = []
    for line in lines:
        if HEADING.match(line) and merged and re.fullmatch(r"[1-9]", merged[-1]):
            line = merged.pop() + " " + line
        merged.append(line)
    return merged


def tasks_for_page(number, section_id, inherited):
    lines = ordered_lines(number)
    regions = []
    current = inherited
    body = []
    for line in lines:
        match = HEADING.match(line)
        if match and len(line) < 110:
            if body:
                regions.append((current, body))
            current, body = line, []
        else:
            body.append(line)
    if body:
        regions.append((current, body))
    tasks = []
    for heading, body in regions:
        if heading == "Практика":
            continue
        starts = []
        for i, line in enumerate(body):
            match = GROUP.match(line)
            if match:
                if match[2].startswith("What /"):
                    continue
                starts.append((i, match[1].lower(), match[2]))
            elif re.fullmatch(r"[a-h]", line) and i + 1 < len(body) and re.match(VERBS, body[i + 1]):
                starts.append((i, line, body[i + 1]))
        if not starts:
            meaningful = [line for line in body if len(line) > 15 and not line.startswith("• Go online")]
            if not meaningful:
                continue
            starts = [(0, "", meaningful[0])]
        for i, (start, letter, instruction) in enumerate(starts):
            stop = starts[i + 1][0] if i + 1 < len(starts) else len(body)
            content = body[start:stop]
            extended = instruction
            for line in content[1:4]:
                if re.search(r"[.?!:]$", extended) or not re.match(r"^[a-z]|^Use\b", line) or len(extended) > 200:
                    break
                if line not in extended:
                    extended += " " + line
            heading_number = re.match(r"\d", heading)
            code = (heading_number[0] if heading_number else "") + letter
            label = next((name for token, name in LABELS.items() if token in heading), heading)
            slot = code or re.sub(r"[^a-z0-9]+", "-", label.lower()).strip("-")
            identifier = f"{section_id}-p{number}-{slot}"
            duplicates = sum(task["id"] == identifier or task["id"].startswith(identifier + "-part-") for task in tasks)
            if duplicates:
                identifier += f"-part-{duplicates + 1}"
            tasks.append({
                "id": identifier,
                "label": f"{label} · {code}" if code else label,
                "instruction": extended[:300],
                "audioRequired": bool(re.search(r"\blisten\b|\blistening\b", instruction, re.I)),
            })
    if not tasks:
        tasks = [{"id": f"{section_id}-p{number}-t1", "label": "Задания страницы", "instruction": "Выполните все задания на странице. Запишите ответы с номерами пунктов.", "audioRequired": False}]
    return tasks, current


sections = []
for file, first, titles, summaries in UNITS:
    for i, (title, summary) in enumerate(zip(titles, summaries)):
        code = f"{file}{'ABC'[i]}"
        sections.append({"id": f"wb-{code.lower()}", "file": file, "code": code, "title": title, "summary": summary, "kind": "unit", "pages": [first + i * 2, first + i * 2 + 1], "keyPages": KEYS[file]})
for episode, (file, page, title, summary, keys) in enumerate(PRACTICAL, 1):
    sections.append({"id": f"wb-practical-{episode}", "file": file, "code": f"PE {episode}", "title": title, "summary": summary, "kind": "practical", "pages": [page], "keyPages": keys})
    through = "1" if file == 1 else f"1–{file}"
    sections.append({"id": f"wb-review-{file}", "file": file, "code": f"REVIEW {through}", "title": f"Can you remember…? {through}", "summary": "Накопительное повторение грамматики, лексики и произношения", "kind": "review", "pages": [page + 1], "keyPages": keys if file != 3 else [90]})
sections.sort(key=lambda s: s["pages"][0])
page_tasks = {}
for section in sections:
    heading = "Практика"
    for number in section["pages"]:
        tasks, heading = tasks_for_page(number, section["id"], heading)
        page_tasks[number] = tasks
sections += [
    {"id": "wb-introduction", "file": 0, "code": "INTRO", "title": "Обложка и оглавление", "summary": "Исходное издание и содержание", "kind": "reference", "pages": [1, 2, 3], "keyPages": []},
    {"id": "wb-answer-key", "file": 0, "code": "KEY", "title": "Все ключи", "summary": "Ответы из Workbook, страницы 88–95", "kind": "reference", "pages": list(range(88, 96)), "keyPages": []},
    {"id": "wb-publication", "file": 0, "code": "INFO", "title": "Сведения об издании", "summary": "Выходные данные и информация издателя", "kind": "reference", "pages": [96, 97, 98], "keyPages": []},
]
pages = []
for number in range(1, 99):
    source = PRIVATE / f"page-{number}.png"
    if not source.exists():
        raise SystemExit(f"Missing source page: {source}; run scripts/read-workbook.swift first")
    image = Image.open(source).convert("RGB")
    image.thumbnail((1800, 2400), Image.Resampling.LANCZOS)
    output = OUTPUT / f"page-{number:03d}.webp"
    if not output.exists() or output.stat().st_mtime < source.stat().st_mtime:
        image.save(output, "WEBP", quality=88, method=6)
    transcript = (PRIVATE / f"page-{number}.txt").read_text().strip()
    pages.append({"number": number, "image": f"workbook/pages/page-{number:03d}.webp", "width": image.width, "height": image.height, "bytes": output.stat().st_size, "transcript": transcript, "tasks": page_tasks.get(number, [])})
catalog = {"version": 1, "id": "english-file-a2-workbook-4e", "title": "English File · Pre-intermediate Workbook", "edition": "Fourth edition · With key", "source": "WB A2.pdf", "totalPages": 98, "status": "Generated", "sections": sections, "pages": pages}
destination = ROOT / "content/workbook/catalog.json"
destination.parent.mkdir(parents=True, exist_ok=True)
destination.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n")
print(f"Workbook integrated: {len(pages)} pages, {len(sections) - 3} learning sections, {sum(len(p['tasks']) for p in pages)} task groups, {sum(p['bytes'] for p in pages) / 1024 / 1024:.1f} MiB")
