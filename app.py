import os
import json
from flask import Flask, request, jsonify
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

app = Flask(__name__, static_folder="public", static_url_path="")


# Simple CORS handling
@app.after_request
def after_request(response):
    response.headers.add("Access-Control-Allow-Origin", "*")
    response.headers.add("Access-Control-Allow-Headers", "Content-Type")
    response.headers.add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    return response


openai_api_key = os.getenv("OPENAI_API_KEY")
port = int(os.getenv("PORT", 3000))

if not openai_api_key:
    print(
        "WARNING: OPENAI_API_KEY is not set. API routes will fail until the key is configured."
    )
    client = None
else:
    client = OpenAI(api_key=openai_api_key)


@app.route("/")
def index():
    return app.send_static_file("index.html")


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


def generate_openai_response(prompt):
    if not client:
        raise ValueError("OpenAI API key is missing. Set OPENAI_API_KEY in .env.")
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {
                "role": "system",
                "content": "You are a concise and student-friendly academic assistant. Return valid JSON only.",
            },
            {"role": "user", "content": prompt},
        ],
        temperature=0.7,
        max_tokens=900,
    )
    return response.choices[0].message.content


def parse_json_response(text):
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        trimmed = text.strip()
        if trimmed.startswith("```"):
            stripped = trimmed.replace("```json", "").replace("```", "").strip()
            return json.loads(stripped)
        raise


@app.route("/api/explain", methods=["POST"])
def explain():
    data = request.get_json() or {}
    topic = data.get("topic", "").strip()
    if not topic:
        return jsonify({"error": "Topic is required"}), 400
    try:
        prompt = f"Produce a JSON object with keys simpleExplanation, diagram, examples, and quizQuestions for the student topic: {topic}. Keep the explanation simple, add a short ASCII-style diagram, provide 3 examples, and give 3 quiz questions. Return only valid JSON."
        raw = generate_openai_response(prompt)
        data = parse_json_response(raw)
        return jsonify(data)
    except Exception as error:
        return jsonify({"error": str(error) or "Failed to generate explanation"}), 500


@app.route("/api/plan", methods=["POST"])
def plan():
    data = request.get_json() or {}
    subjects = data.get("subjects", [])
    exam_date = data.get("examDate", "")
    free_hours = data.get("freeHours", 0)
    if not subjects or not exam_date or not free_hours:
        return jsonify({"error": "subjects, examDate, and freeHours are required"}), 400
    try:
        subjects_str = ", ".join(subjects)
        prompt = f"Create a study plan JSON with keys dailyTimetable, revisionSchedule, and weakTopicPriority using the subjects {subjects_str}, exam date {exam_date}, and {free_hours} free hours per day. Keep it practical and student-friendly. Return only valid JSON."
        raw = generate_openai_response(prompt)
        data = parse_json_response(raw)
        return jsonify(data)
    except Exception as error:
        return jsonify({"error": str(error) or "Failed to generate study plan"}), 500


@app.route("/api/assignment", methods=["POST"])
def assignment():
    data = request.get_json() or {}
    question = data.get("question", "").strip()
    if not question:
        return jsonify({"error": "Question is required"}), 400
    try:
        prompt = f"Given the assignment question: {question}, return JSON with summary, structure, references, and plagiarismSafeSuggestions. Keep the output student-friendly and actionable. Return only valid JSON."
        raw = generate_openai_response(prompt)
        data = parse_json_response(raw)
        return jsonify(data)
    except Exception as error:
        return jsonify(
            {"error": str(error) or "Failed to generate assignment help"}
        ), 500


@app.route("/api/stress", methods=["POST"])
def stress():
    data = request.get_json() or {}
    mood = data.get("mood", "").strip()
    if not mood:
        return jsonify({"error": "Mood is required"}), 400
    try:
        prompt = f"The student feels {mood}. Return JSON with breathingExercise, studyBreak, and motivationalTip. Keep it short and calming. Return only valid JSON."
        raw = generate_openai_response(prompt)
        data = parse_json_response(raw)
        return jsonify(data)
    except Exception as error:
        return jsonify({"error": str(error) or "Failed to generate stress advice"}), 500


@app.route("/api/career", methods=["POST"])
def career():
    data = request.get_json() or {}
    goal = data.get("goal", "").strip()
    if not goal:
        return jsonify({"error": "Goal is required"}), 400
    try:
        prompt = f"For the career goal: {goal}, return JSON with role, skills, freeCourses, projectIdeas, and internshipRoadmap. Keep it practical and oriented for a student building a roadmap. Return only valid JSON."
        raw = generate_openai_response(prompt)
        data = parse_json_response(raw)
        return jsonify(data)
    except Exception as error:
        return jsonify(
            {"error": str(error) or "Failed to generate career roadmap"}
        ), 500


if __name__ == "__main__":
    import sys

    print(f"Server listening at http://localhost:{port}", flush=True, file=sys.stdout)
    app.run(debug=False, port=port, host="0.0.0.0", use_reloader=False)
