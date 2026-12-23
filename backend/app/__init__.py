from flask import Flask, jsonify
from flask_cors import CORS

from app.config import Config
from app.services.ai_service import AiService
from app.services.store import create_store


def create_app():
    app = Flask(__name__)

    config = Config()
    app.config.from_object(config)
    app.config["HAS_FIREBASE"] = config.has_firebase

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    "http://localhost:5173",
                    "http://127.0.0.1:5173",
                    "https://studyai-studyai13.vercel.app",
                ]
            }
        },
        supports_credentials=True,
    )

    app.store = create_store(config)
    app.ai_service = AiService(config)

    from app.routes import analytics, auth, flashcards, materials, misc, quiz, schedule

    app.register_blueprint(auth.bp)
    app.register_blueprint(misc.bp)
    app.register_blueprint(materials.bp)
    app.register_blueprint(flashcards.bp)
    app.register_blueprint(quiz.bp)
    app.register_blueprint(schedule.bp)
    app.register_blueprint(analytics.bp)

    @app.errorhandler(413)
    def too_large(_e):
        return jsonify({
            "error": "file_too_large",
            "maxMb": config.MAX_UPLOAD_MB
        }), 413

    @app.errorhandler(404)
    def not_found(_e):
        return jsonify({"error": "not_found"}), 404

    return app
