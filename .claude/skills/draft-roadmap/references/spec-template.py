# Spec for scripts/mkroadmap.py. Copy this to the scratchpad, fill it in, then run
#   python -I .claude/skills/draft-roadmap/scripts/mkroadmap.py <scratchpad>/<slug>.py
# from the repo root. Every value below is an example of the shape, not content to reuse.

SLUG = "example-exam"            # must equal the catalog slug and the folder name
KIND = "exam"                    # exam | stream | job-role | sector
TITLE = {"en": "Example Exam", "hi": "उदाहरण परीक्षा"}           # no year, no vacancies
SUMMARY = {
    "en": "From <starting point> to <destination>: eligibility, the exam and where it leads.",
    "hi": "<शुरुआत> से <मंज़िल> तक: पात्रता, परीक्षा और आगे का रास्ता।",
}

# (id, slug, type, x, y[, badges[, route]])
# Columns x = 0, 250, 500, 750 (centre 375); rows y = 0, 130, 270, 400, 530, 660.
NODES = [
    ("n1", "class-12", "start", 375, 0, ["12th-pass"]),
    ("n2", "eligibility", "eligibility", 375, 130, ["age-capped"]),
    ("n3", "the-exam", "stage", 375, 270),
    ("n4", "counselling", "stage", 125, 400),
    ("n5", "other-routes", "info", 625, 400, [], "flexible"),
]
# (from, to[, route]); the route matches the target node's route for dashed edges.
EDGES = [("n1", "n2"), ("n2", "n3"), ("n3", "n4"), ("n3", "n5", "flexible")]

SRC = "https://official.example.gov.in/eligibility"   # a page you opened

# One entry per node id. "source" adds provenance (English file only); "resources"
# lists official links you opened, as (title, url). Both are optional for navigation nodes.
CONTENT = {
    "n1": {
        "en": ("Class 12", "Who this map is for, in one or two sentences."),
        "hi": ("12वीं", "यह नक्शा किसके लिए है, एक-दो वाक्यों में।"),
    },
    "n2": {
        "source": SRC,
        "resources": [("Example Exam eligibility", SRC)],
        "en": ("Eligibility", "Facts copied exactly from the source, with the year they apply to.\n\n*Editor to-do: what is still missing and which document has it.*"),
        "hi": ("पात्रता", "वही तथ्य, स्रोत के अनुसार, साल के साथ।\n\n*संपादक के लिए: क्या बाक़ी है और किस दस्तावेज़ में है।*"),
    },
    # ... n3, n4, n5
}

# 4-6 questions; answers restate only facts already in the node files. Markdown allowed.
FAQ_EN = [
    ("Who conducts Example Exam?", "The **Example Board**, since 2019."),
]
FAQ_HI = [
    ("उदाहरण परीक्षा कौन करवाता है?", "2019 से **उदाहरण बोर्ड**।"),
]
