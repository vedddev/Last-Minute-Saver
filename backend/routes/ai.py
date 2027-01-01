from flask import Blueprint
from flask import abort
from flask import jsonify

from flask_jwt_extended import jwt_required
from flask_jwt_extended import get_jwt_identity

from services.ai_service import AIService
from utils.helper import json_body

ai_bp = Blueprint("ai", __name__)


def required_text(data, field):

    value = data.get(field)

    if not isinstance(value, str) or not value.strip():
        abort(400, description=f"{field.capitalize()} is required.")

    return value


@ai_bp.route("/plan", methods=["POST"])
@jwt_required()
def planner():

    data = json_body()
    prompt = required_text(data, "prompt")
    user_id = get_jwt_identity()
    response, status = AIService.create_plan(
        user_id,
        prompt
    )
    return jsonify(response), status
@ai_bp.route("/schedule", methods=["POST"])
@jwt_required()
def schedule():

    user_id = get_jwt_identity()

    data = json_body()

    slots = data.get("available_hours")

    valid = isinstance(slots, list) and slots and all(
        type(hours) in (int, float) and 0 <= hours <= 24
        for hours in slots
    )

    if not valid:
        abort(400, description=(
            "available_hours must be a list of hours per day (0 to 24)."
        ))

    response, status = AIService.create_schedule(
        user_id,
        slots
    )

    return jsonify(response), status

@ai_bp.route("/analyze", methods=["GET"])
@jwt_required()
def analyze():

    user_id = get_jwt_identity()

    response, status = AIService.analyze(user_id)

    return jsonify(response), status

@ai_bp.route("/coach", methods=["GET"])
@jwt_required()
def coach():

    user_id = get_jwt_identity()

    response, status = AIService.coach(user_id)

    return jsonify(response), status


@ai_bp.route("/chat", methods=["POST"])
@jwt_required()
def chat():

    user_id = get_jwt_identity()

    data = json_body()

    message = required_text(data, "message")

    response, status = AIService.chat(
        user_id,
        message
    )

    return jsonify(response), status



@ai_bp.route("/priorities", methods=["GET"])
@jwt_required()
def priorities():

    user_id = get_jwt_identity()

    response, status = AIService.priorities(user_id)

    return jsonify(response), status



@ai_bp.route("/dashboard", methods=["GET"])
@jwt_required()
def dashboard():

    user_id = get_jwt_identity()

    response, status = AIService.dashboard(user_id)

    return jsonify(response), status