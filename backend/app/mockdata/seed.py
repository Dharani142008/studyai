"""Seed data used when Firebase isn't configured (mock/demo mode).

Mirrors the shapes in frontend/src/mock/data.js so the UI behaves
identically whether it's reading static mock data or this in-memory
backend. IDs match on purpose (m1..m5) so the two can be swapped
without touching the frontend.
"""

SUBJECTS = [
    {"id": "cs201", "name": "Data Structures", "color": "brand"},
    {"id": "ma204", "name": "Probability & Stats", "color": "sun"},
    {"id": "cs305", "name": "Operating Systems", "color": "mint"},
    {"id": "hs101", "name": "Technical Communication", "color": "coral"},
]

MATERIALS = {
    "m1": {
        "id": "m1",
        "title": "Binary Trees & Balanced BSTs",
        "subjectId": "cs201",
        "type": "pdf",
        "pages": 22,
        "uploadedAt": "2026-12-10",
        "status": "ready",
        "summaryReady": True,
        "flashcardsReady": True,
        "quizReady": True,
        "flashcardCount": 6,
        "quizCount": 5,
        "mastery": 78,
        "rawTextPreview": "Binary trees organize data hierarchically...",
    },
    "m2": {
        "id": "m2",
        "title": "Hypothesis Testing Notes",
        "subjectId": "ma204",
        "type": "docx",
        "pages": 14,
        "uploadedAt": "2026-12-12",
        "status": "ready",
        "summaryReady": True,
        "flashcardsReady": True,
        "quizReady": True,
        "flashcardCount": 3,
        "quizCount": 3,
        "mastery": 54,
    },
    "m3": {
        "id": "m3",
        "title": "Process Scheduling Algorithms",
        "subjectId": "cs305",
        "type": "pdf",
        "pages": 19,
        "uploadedAt": "2026-12-15",
        "status": "ready",
        "summaryReady": True,
        "flashcardsReady": True,
        "quizReady": True,
        "flashcardCount": 3,
        "quizCount": 3,
        "mastery": 62,
    },
    "m5": {
        "id": "m5",
        "title": "Report Writing Guidelines",
        "subjectId": "hs101",
        "type": "pptx",
        "pages": 31,
        "uploadedAt": "2026-12-05",
        "status": "ready",
        "summaryReady": True,
        "flashcardsReady": True,
        "quizReady": True,
        "flashcardCount": 0,
        "quizCount": 0,
        "mastery": 91,
    },
}

SUMMARIES = {
    "m1": {
        "headline": "Binary trees organize data hierarchically; balancing keeps operations at O(log n) by bounding height.",
        "keyPoints": [
            "A binary tree node has at most two children — conventionally called left and right.",
            "Binary Search Trees (BSTs) keep left < node < right, enabling O(h) search, insert, and delete.",
            "An unbalanced BST can degrade to a linked list (O(n) operations) in the worst case.",
            "AVL trees rebalance via rotations whenever a subtree's height difference exceeds 1.",
            "Red-Black trees trade stricter balance for fewer rotations, used in std::map and TreeMap.",
        ],
        "sections": [
            {
                "heading": "Why balance matters",
                "content": "Tree height directly bounds the cost of search, insert, and delete. A balanced tree of n nodes has height O(log n); an unlucky insertion order on a plain BST can produce height O(n).",
            },
            {
                "heading": "AVL rotations",
                "content": "Four rotation cases — LL, RR, LR, RL — restore the AVL balance invariant after an insert or delete.",
            },
        ],
    },
    "m2": {
        "headline": "Hypothesis testing quantifies how surprising observed data would be if a baseline assumption (H0) were true.",
        "keyPoints": [
            "Null hypothesis (H0) assumes no effect; alternative (H1) is what you're trying to find evidence for.",
            "p-value = probability of seeing data this extreme if H0 were true — not the probability H0 is true.",
            "Type I error = false positive; Type II error = false negative.",
        ],
        "sections": [],
    },
}

FLASHCARDS = {
    "m1": [
        {"id": "f1", "front": "What invariant defines a Binary Search Tree?", "back": "For every node, all keys in the left subtree are smaller and all keys in the right subtree are larger than the node's key.", "mastery": 0.9},
        {"id": "f2", "front": "What is the worst-case height of an unbalanced BST with n nodes?", "back": "O(n) — e.g. when nodes are inserted in sorted order.", "mastery": 0.6},
        {"id": "f3", "front": "What is the AVL balance factor?", "back": "height(left subtree) − height(right subtree); must stay in {-1, 0, 1}.", "mastery": 0.4},
        {"id": "f4", "front": "Name the four AVL rotation cases.", "back": "Left-Left, Right-Right, Left-Right, Right-Left.", "mastery": 0.3},
        {"id": "f5", "front": "What color is the root in a Red-Black tree?", "back": "Always black.", "mastery": 0.95},
        {"id": "f6", "front": "What is the time complexity of search in a balanced BST?", "back": "O(log n).", "mastery": 0.85},
    ],
    "m2": [
        {"id": "f7", "front": "What does a p-value represent?", "back": "The probability of observing data at least as extreme as what was seen, assuming the null hypothesis is true.", "mastery": 0.5},
        {"id": "f8", "front": "Define Type I error.", "back": "Rejecting a true null hypothesis — a false positive.", "mastery": 0.7},
        {"id": "f9", "front": "Define statistical power.", "back": "1 - P(Type II error).", "mastery": 0.35},
    ],
    "m3": [
        {"id": "f10", "front": "What problem does FCFS scheduling suffer from?", "back": "The convoy effect.", "mastery": 0.6},
        {"id": "f11", "front": "Which algorithm minimizes average waiting time (given known burst times)?", "back": "Shortest Job First (SJF).", "mastery": 0.55},
        {"id": "f12", "front": "What is 'aging' in priority scheduling?", "back": "Gradually increasing priority of long-waiting processes to prevent starvation.", "mastery": 0.3},
    ],
}

QUIZ_BANK = {
    "m1": [
        {"id": "q1", "type": "mcq", "topic": "BST Basics", "difficulty": "easy", "question": "In a BST, where would you find the smallest key?", "options": ["Root node", "Leftmost node", "Rightmost node", "Any leaf"], "answerIndex": 1},
        {"id": "q2", "type": "mcq", "topic": "AVL Trees", "difficulty": "medium", "question": "What is the maximum allowed balance factor magnitude in an AVL tree?", "options": ["0", "1", "2", "log n"], "answerIndex": 1},
        {"id": "q3", "type": "truefalse", "topic": "BST Basics", "difficulty": "easy", "question": "A BST inserted with already-sorted data stays balanced automatically.", "answer": False},
        {"id": "q4", "type": "mcq", "topic": "Red-Black Trees", "difficulty": "hard", "question": "Red-Black trees bound height to approximately:", "options": ["log n", "2 log(n+1)", "n/2", "sqrt(n)"], "answerIndex": 1},
        {"id": "q5", "type": "short", "topic": "AVL Trees", "difficulty": "medium", "question": "Name one operation, besides insert, that can trigger AVL rotations.", "answer": "delete"},
    ],
    "m2": [
        {"id": "q6", "type": "mcq", "topic": "Hypothesis Basics", "difficulty": "easy", "question": "A small p-value is evidence against:", "options": ["The alternative hypothesis", "The null hypothesis", "The sample size", "The confidence interval"], "answerIndex": 1},
        {"id": "q7", "type": "truefalse", "topic": "Error Types", "difficulty": "medium", "question": "A Type II error means rejecting a true null hypothesis.", "answer": False},
        {"id": "q8", "type": "mcq", "topic": "Error Types", "difficulty": "medium", "question": "Statistical power is defined as:", "options": ["1 - a", "1 - b", "a x b", "P(H0 is true)"], "answerIndex": 1},
    ],
    "m3": [
        {"id": "q9", "type": "mcq", "topic": "Scheduling Algorithms", "difficulty": "easy", "question": "Which algorithm can cause starvation of long processes?", "options": ["FCFS", "Round Robin", "SJF", "FIFO"], "answerIndex": 2},
        {"id": "q10", "type": "truefalse", "topic": "Round Robin", "difficulty": "medium", "question": "A very large time quantum makes Round Robin behave like FCFS.", "answer": True},
        {"id": "q11", "type": "mcq", "topic": "Scheduling Algorithms", "difficulty": "hard", "question": "Multilevel feedback queues approximate which algorithm without knowing burst times in advance?", "options": ["FCFS", "SJF", "Round Robin", "Priority"], "answerIndex": 1},
    ],
}

QUIZ_ATTEMPTS = [
    {"id": "a1", "date": "2026-12-11", "materialId": "m1", "materialTitle": "Binary Trees & Balanced BSTs", "score": 7, "total": 10, "weakTopics": [{"topic": "AVL Trees", "missed": 2}, {"topic": "Red-Black Trees", "missed": 1}]},
    {"id": "a2", "date": "2026-12-13", "materialId": "m2", "materialTitle": "Hypothesis Testing Notes", "score": 6, "total": 10, "weakTopics": [{"topic": "Error Types", "missed": 4}]},
    {"id": "a3", "date": "2026-12-14", "materialId": "m1", "materialTitle": "Binary Trees & Balanced BSTs", "score": 8, "total": 10, "weakTopics": [{"topic": "Red-Black Trees", "missed": 2}]},
    {"id": "a4", "date": "2026-12-16", "materialId": "m3", "materialTitle": "Process Scheduling Algorithms", "score": 6, "total": 10, "weakTopics": [{"topic": "Scheduling Algorithms", "missed": 4}]},
    {"id": "a5", "date": "2026-12-17", "materialId": "m1", "materialTitle": "Binary Trees & Balanced BSTs", "score": 9, "total": 10, "weakTopics": []},
    {"id": "a6", "date": "2026-12-18", "materialId": "m5", "materialTitle": "Report Writing Guidelines", "score": 9, "total": 10, "weakTopics": []},
]

SCHEDULE = [
    {
        "date": "2026-12-19",
        "label": "Today",
        "tasks": [
            {"id": "t1", "time": "6:30 PM", "title": "Review: Red-Black Trees flashcards", "type": "flashcards", "duration": 20, "done": True, "materialId": "m1"},
            {"id": "t2", "time": "7:00 PM", "title": "Quiz: Scheduling Algorithms", "type": "quiz", "duration": 15, "done": False, "materialId": "m3"},
        ],
    },
    {
        "date": "2026-12-20",
        "label": "Tomorrow",
        "tasks": [
            {"id": "t4", "time": "5:30 PM", "title": "Flashcards: Hypothesis Testing (Error Types)", "type": "flashcards", "duration": 15, "done": False, "materialId": "m2"},
        ],
    },
]

TOPIC_STATS = {
    "BST Basics": {"topic": "BST Basics", "correct": 44, "total": 50},
    "AVL Trees": {"topic": "AVL Trees", "correct": 26, "total": 50},
    "Red-Black Trees": {"topic": "Red-Black Trees", "correct": 19, "total": 50},
    "Hypothesis Basics": {"topic": "Hypothesis Basics", "correct": 36, "total": 50},
    "Error Types": {"topic": "Error Types", "correct": 23, "total": 50},
    "Scheduling Algorithms": {"topic": "Scheduling Algorithms", "correct": 30, "total": 50},
}

STUDY_MINUTES_BY_DAY = [
    {"day": "Mon", "minutes": 45},
    {"day": "Tue", "minutes": 60},
    {"day": "Wed", "minutes": 30},
    {"day": "Thu", "minutes": 75},
    {"day": "Fri", "minutes": 40},
    {"day": "Sat", "minutes": 35},
    {"day": "Sun", "minutes": 20},
]
