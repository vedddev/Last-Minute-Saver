from flask import Blueprint, abort, jsonify

from services.auth_service import AuthService
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import User
from models.task import Task
from extensions import db
from utils.helper import json_body

auth_bp = Blueprint("auth", __name__)

MIN_PASSWORD_LENGTH = 6


def current_user():

    user = db.session.get(User, int(get_jwt_identity()))

    if user is None:
        abort(404, description="User not found.")

    return user


@auth_bp.route("/register", methods=["POST"])
def register():

    data = json_body()

    response, status = AuthService.register(data)

    return jsonify(response), status

@auth_bp.route("/login", methods=["POST"])
def login():

    data = json_body()

    response, status = AuthService.login(data)

    return jsonify(response), status

@auth_bp.route("/profile", methods=["GET"])
@jwt_required()
def profile():

    user = current_user()

    return {
        "success": True,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }, 200

@auth_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():

    user = current_user()

    data = json_body()

    name = data.get("name", user.name)
    email = data.get("email", user.email)

    if not isinstance(name, str) or not isinstance(email, str) \
            or not name.strip() or not email.strip():
        abort(400, description="Name and email are required.")

    name = name.strip()
    email = email.strip()

    taken = User.query.filter(
        User.email == email,
        User.id != user.id
    ).first()

    if taken:
        abort(409, description="Email already exists.")

    user.name = name
    user.email = email

    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Profile updated successfully"
    }), 200


@auth_bp.route("/password", methods=["PUT"])
@jwt_required()
def change_password():

    user = current_user()

    data = json_body()

    current = data.get("current_password")
    new = data.get("new_password")

    # 400 rather than 401: the frontend logs the user out on a 401
    if not isinstance(current, str) or not user.check_password(current):
        abort(400, description="Current password is incorrect.")

    if not isinstance(new, str) or len(new) < MIN_PASSWORD_LENGTH:
        abort(400, description=(
            f"New password must be at least {MIN_PASSWORD_LENGTH} characters."
        ))

    user.set_password(new)

    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Password updated."
    }), 200


@auth_bp.route("/account", methods=["DELETE"])
@jwt_required()
def delete_account():

    user = current_user()

    Task.query.filter_by(user_id=user.id).delete()
    db.session.delete(user)

    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Account deleted."
    }), 200
