from groq import Groq

from config import Config
from ai.prompts import TASK_PLANNER_PROMPT, today_text
from utils.json_parser import parse_llm_json

client = Groq(
    api_key=Config.GROQ_API_KEY
)


def generate_plan(user_prompt):

    prompt = f"""
{TASK_PLANNER_PROMPT}
{today_text()}

User:

{user_prompt}
"""

    response = client.chat.completions.create(

        model="openai/gpt-oss-20b",

        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],

        temperature=0.2
    )

    return parse_llm_json(response.choices[0].message.content)
