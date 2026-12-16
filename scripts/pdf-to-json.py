# One-off: converts the AWS practice PDF text (pdftotext -layout) into the app's JSON format.
# Usage: pdftotext -layout sample/file.pdf out.txt && python3 scripts/pdf-to-json.py out.txt > data/featured/aws-clf-c02.json
import json, re, sys

text = open(sys.argv[1]).read()
text = re.sub(r"\n\s*Page \d+\s*\n", "\n", text)
qpart, apart = text.split("Answer Key and Explanations")

questions, section = [], None
cur = None
for line in qpart.splitlines():
    s = line.strip()
    if not s:
        continue
    if m := re.match(r"^Session \d+: (.+)$", s):
        section = s
        continue
    if m := re.match(r"^(\d+)\. (.+)$", s):
        cur = {"id": int(m[1]), "section": section, "question": m[2], "options": []}
        questions.append(cur)
    elif m := re.match(r"^([A-E])\. (.+)$", s):
        cur["options"].append(m[2])
    elif cur and section:
        if cur["options"]:
            cur["options"][-1] += " " + s
        else:
            cur["question"] += " " + s

answers = {}
for line in apart.splitlines():
    if m := re.match(r"^(\d+)\. ([A-E](?:, [A-E])*) - (.+)$", line.strip()):
        answers[int(m[1])] = (m[2].split(", "), m[3])
    elif answers and line.strip() and not line.strip().startswith("Session"):
        last = max(answers)
        answers[last] = (answers[last][0], answers[last][1] + " " + line.strip())

for q in questions:
    q["answer"], q["explanation"] = answers[q["id"]]
    assert len(q["options"]) in (4, 5), q
    assert all(ord(a) - 65 < len(q["options"]) for a in q["answer"]), q
assert len(questions) == 152, len(questions)
assert [q["id"] for q in questions] == list(range(1, 153))

json.dump({"title": "AWS Cloud Practitioner (CLF-C02) - Sessions 1-11", "questions": questions}, sys.stdout, indent=1, ensure_ascii=False)
