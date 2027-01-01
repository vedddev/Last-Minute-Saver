from datetime import datetime

from flask import Blueprint, abort, jsonify

from flask_jwt_extended import jwt_required, get_jwt_identity

from extensions import db
from models.task import Task
from utils.helper import is_completed, json_body
from utils.validation import clean_task

task_bp = Blueprint("task", __name__)


def read_task():

    try:
        return clean_task(json_body())
    except ValueError as error:
        abort(400, description=str(error))


# =====================================================
# Get All Tasks
# =====================================================

@task_bp.route("/", methods=["GET"])
@jwt_required()
def get_tasks():

    user_id = int(get_jwt_identity())

    tasks = Task.query.filter_by(user_id=user_id).all()

    data = []

    for task in tasks:
        data.append({
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "deadline": task.deadline,
            "estimated_time": task.estimated_time,
            "priority": task.priority,
            "status": task.status,
            "category": task.category
        })

    return jsonify(data)


# =====================================================
# Add Task
# =====================================================

@task_bp.route("/add", methods=["POST"])
@jwt_required()
def add_task():

    user_id = int(get_jwt_identity())

    data = read_task()

    if "title" not in data:
        abort(400, description="Title is required.")

    data["priority"] = data.get("priority") or "medium"
    data["status"] = data.get("status") or "pending"

    task = Task(user_id=user_id, **data)

    if is_completed(task):
        task.completed_at = datetime.now()

    db.session.add(task)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Task Added",
        "id": task.id
    }), 201


# =====================================================
# Update Task
# =====================================================

@task_bp.route("/<int:id>", methods=["PUT"])
@jwt_required()
def update_task(id):

    user_id = int(get_jwt_identity())

    task = Task.query.filter_by(
        id=id,
        user_id=user_id
    ).first()

    if task is None:
        return jsonify({
            "success": False,
            "message": "Task not found"
        }), 404

    data = read_task()

    was_completed = is_completed(task)

    for field, value in data.items():
        setattr(task, field, value)

    if not is_completed(task):
        task.completed_at = None
    elif not was_completed:
        task.completed_at = datetime.now()

    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Task Updated"
    })


# =====================================================
# Delete Task
# =====================================================

@task_bp.route("/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_task(id):

    user_id = int(get_jwt_identity())

    task = Task.query.filter_by(
        id=id,
        user_id=user_id
    ).first()

    if task is None:
        return jsonify({
            "success": False,
            "message": "Task not found"
        }), 404

    db.session.delete(task)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Task Deleted"
    })