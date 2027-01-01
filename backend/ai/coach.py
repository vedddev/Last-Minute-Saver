from ai.client import client, MODEL
from ai.prompts import COACH_PROMPT, today_text
from utils.json_parser import parse_llm_json


def generate_coach(tasks):

    task_text = ""

    for t in tasks:

        task_text += f"""
Title: {t.title}
Deadline: {t.deadline}
Priority: {t.priority}
Estimated: {t.estimated_time} minutes
Status: {t.status}

"""

    response = client.chat.completions.create(

        model=MODEL,

        messages=[

            {
                "role":"system",
                "content":f"{COACH_PROMPT}\n{today_text()}"
            },

            {
                "role":"user",
                "content":task_text
            }

        ],

        temperature=0.4

    )

    return parse_llm_json(
        response.choices[0].message.content
    )