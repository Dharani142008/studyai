"""Data store abstraction.

Two implementations share the same interface:
- InMemoryStore: used when no Firebase credentials are configured.
  Good for local development and demos; data resets on restart.
- FirestoreStore: used when FIREBASE_SERVICE_ACCOUNT_PATH is set.

Routes depend only on this interface, never on firebase_admin or
plain dicts directly, so swapping backends needs no route changes.
"""

import copy
import itertools
import threading

from app.mockdata import seed


class InMemoryStore:
    def __init__(self):
        self._lock = threading.Lock()
        self._counter = itertools.count(1000)
        self._collections = {
            "materials": copy.deepcopy(seed.MATERIALS),
            "summaries": copy.deepcopy(seed.SUMMARIES),
            "flashcards": copy.deepcopy(seed.FLASHCARDS),
            "quiz_bank": copy.deepcopy(seed.QUIZ_BANK),
            "quiz_attempts": {a["id"]: a for a in copy.deepcopy(seed.QUIZ_ATTEMPTS)},
            "schedule": {d["date"]: d for d in copy.deepcopy(seed.SCHEDULE)},
            "topic_stats": copy.deepcopy(seed.TOPIC_STATS),
            "study_minutes": {d["day"]: d for d in copy.deepcopy(seed.STUDY_MINUTES_BY_DAY)},
            "subjects": {s["id"]: s for s in copy.deepcopy(seed.SUBJECTS)},
            "users": {},
        }

    def list(self, collection):
        return list(self._collections.get(collection, {}).values())

    def get(self, collection, doc_id):
        return self._collections.get(collection, {}).get(doc_id)

    def create(self, collection, data, doc_id=None):
        with self._lock:
            self._collections.setdefault(collection, {})
            doc_id = doc_id or f"{collection[:1]}{next(self._counter)}"
            if isinstance(data, dict):
                data = {**data, "id": doc_id}
            self._collections[collection][doc_id] = data
            return data

    def update(self, collection, doc_id, patch):
        with self._lock:
            existing = self._collections.get(collection, {}).get(doc_id, {})
            if isinstance(existing, dict) and isinstance(patch, dict):
                updated = {**existing, **patch}
            else:
                updated = patch
            self._collections.setdefault(collection, {})[doc_id] = updated
            return updated

    def delete(self, collection, doc_id):
        self._collections.get(collection, {}).pop(doc_id, None)


class FirestoreStore:
    def __init__(self, credentials_path, project_id=None):
        import firebase_admin
        from firebase_admin import credentials, firestore

        cred = credentials.Certificate(credentials_path)
        options = {"projectId": project_id} if project_id else None
        if not firebase_admin._apps:
            firebase_admin.initialize_app(cred, options)
        self._db = firestore.client()

    def list(self, collection):
        return [doc.to_dict() | {"id": doc.id} for doc in self._db.collection(collection).stream()]

    def get(self, collection, doc_id):
        snap = self._db.collection(collection).document(doc_id).get()
        return (snap.to_dict() | {"id": snap.id}) if snap.exists else None

    def create(self, collection, data, doc_id=None):
        ref = self._db.collection(collection).document(doc_id) if doc_id else self._db.collection(collection).document()
        ref.set(data)
        return {**data, "id": ref.id}

    def update(self, collection, doc_id, patch):
        ref = self._db.collection(collection).document(doc_id)
        ref.set(patch, merge=True)
        return self.get(collection, doc_id)

    def delete(self, collection, doc_id):
        self._db.collection(collection).document(doc_id).delete()


def create_store(config):
    if config.has_firebase:
        return FirestoreStore(config.FIREBASE_SERVICE_ACCOUNT_PATH, config.FIREBASE_PROJECT_ID or None)
    return InMemoryStore()
