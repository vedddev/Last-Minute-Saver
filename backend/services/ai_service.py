from ai.planner import generate_plan
from extensions import db
from models.task import Task
from ai.scheduler import schedule_tasks
from utils.helper import is_completed, user_now
from utils.validation import clean_task


class AIService:

    @staticmethod
    def create_plan(user_id, prompt):

            try:
                result = generate_plan(prompt)
            except ValueError:
                return {
                    "success": False,
                    "message": "The AI reply could not be read. Please try again."
                }, 502

            saved_tasks = []

            for item in result.get("tasks") or []:

                try:
                    task = clean_task(item)
                except (TypeError, ValueError):
                    # Skip entries the AI returned in an unusable form
                    continue

                if "title" not in task:
                    continue

                db.session.add(Task(user_id=int(user_id), **task))
                saved_tasks.append(task)

            if not saved_tasks:
                return {
                    "success": False,
                    "message": "No tasks were found in your request. Try adding more detail."
                }, 422

            db.session.commit()

            return {

                "success": True,

                "tasks": saved_tasks

            }, 200

    @staticmethod
    def create_schedule(user_id, slots):

        tasks = Task.query.filter_by(
            user_id=int(user_id)
        ).all()

        task_data = []

        for t in tasks:

            if is_completed(t):
                continue

            task_data.append({
                "title": t.title,
                "deadline": t.deadline,
                "estimated_time": t.estimated_time,
                "priority": t.priority
            })

        result = schedule_tasks(task_data, slots, user_now())

        return {
            "success": True,
            "schedule": result
        }, 200
        
    @staticmethod
    def coach(user_id):

        from ai.coach import generate_coach

        tasks = Task.query.filter_by(
            user_id=int(user_id)
        ).filter(
            db.func.lower(Task.status) == "pending"
        ).all()

        try:
            result = generate_coach(tasks)
        except ValueError:
            return {
                "success": False,
                "message": "The AI reply could not be read. Please try again."
            }, 502

        return {
            "success": True,
            "coach": result
        }, 200
        
    @staticmethod
    def chat(user_id, message):

        from ai.chat import ask_chat

        tasks = Task.query.filter_by(
            user_id=int(user_id)
        ).all()

        result = ask_chat(
            tasks,
            message
        )

        return {
            "success": True,
            "response": result
        }, 200
        
    @staticmethod
    def priorities(user_id):

        from ai.priority import calculate_priority

        tasks = Task.query.filter_by(
            user_id=int(user_id)
        ).filter(
            db.func.lower(Task.status) == "pending"
        ).all()

        result = calculate_priority(tasks)

        return {
            "success": True,
            "priorities": result
        }, 200
        
    @staticmethod
    def dashboard(user_id):

        from ai.dashboard import generate_dashboard

        tasks = Task.query.filter_by(
            user_id=int(user_id)
        ).all()

        result = generate_dashboard(tasks)

        return {
            "success": True,
            "dashboard": result
        }, 200
        
    @staticmethod
    def analyze(user_id):

        from ai.analyzer import analyze_tasks

        tasks = Task.query.filter_by(
            user_id=int(user_id)
        ).all()

        result = analyze_tasks(tasks)

        return {
            "success": True,
            "analysis": result
        }, 200