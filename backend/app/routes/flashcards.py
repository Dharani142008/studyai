from flask import Blueprint, current_app, jsonify, request

from app.auth_utils import login_required

bp = Blueprint("flashcards", __name__, url_prefix="/api/flashcards")


@bp.get("/<material_id>")
@login_required
def get_deck(material_id):
    store = current_app.store
    cards = store.get("flashcards", material_id) or []
    return jsonify({"materialId": material_id, "cards": cards})


@bp.post("/<material_id>/<card_id>/review")
@login_required
def review_card(material_id, card_id):
    store = current_app.store
    knew_it = bool((request.get_json(silent=True) or {}).get("knewIt"))

    cards = store.get("flashcards", material_id) or []
    updated_cards = []
    for card in cards:
        if card["id"] == card_id:
            current = card.get("mastery", 0.0)
            step = 0.15 if knew_it else -0.2
            card = {**card, "mastery": round(min(1.0, max(0.0, current + step)), 2)}
        updated_cards.append(card)
    store.update("flashcards", material_id, updated_cards)

    material = store.get("materials", material_id)
    if material and updated_cards:
        avg = sum(c.get("mastery", 0) for c in updated_cards) / len(updated_cards)
        store.update("materials", material_id, {"mastery": round(avg * 100)})

    return jsonify({"cards": updated_cards})
