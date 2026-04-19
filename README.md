# AI Academic Assistant

A student-focused academic assistant website powered by Google Gemini AI.

## Features

- **Topic Explainer**: explain any topic with friendly text, diagrams, examples, and quizzes.
- **Smart Study Planner**: generate daily timetables, revision schedules, and weak-topic priorities.
- **Assignment Helper**: summarize questions, recommend structure, references, and safe tips.
- **Stress Detector**: provide breathing exercises, break ideas, and motivational advice.
- **Career Roadmap**: suggest skills, free courses, project ideas, and an internship path.

## Setup

### Requirements
- Python 3.8+
- Google Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

### Installation

1. Install Python dependencies:

```bash
pip install -r requirements.txt
```

2. Create `.env` file from the example:

```bash
copy .env.example .env
```

3. Add your Gemini API key to `.env`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3000
```

### Running the Server

```bash
python app.py
```

Then open your browser and go to:

```text
http://localhost:3000
```

## Project Structure

- `app.py` - Flask backend with Google Gemini integration
- `requirements.txt` - Python dependencies
- `public/index.html` - website frontend
- `public/styles.css` - styling
- `public/script.js` - frontend logic and API calls
- `.env` - environment variables (add your Gemini key here)
- `.env.example` - example environment file

## API Endpoints

All endpoints require POST requests with JSON body:

- `POST /api/explain` - Generate topic explanation
- `POST /api/plan` - Create study plan
- `POST /api/assignment` - Help with assignment
- `POST /api/stress` - Get stress relief advice
- `POST /api/career` - Build career roadmap

## Environment Variables

- `GEMINI_API_KEY` - Your Google Gemini API key (required)
- `PORT` - Server port (default: 3000)

## Notes

- The website uses live AI responses via backend API calls to Google Gemini.
- Keep your `GEMINI_API_KEY` private and never commit `.env` to version control.
- The frontend (HTML/CSS/JS) is served from the `public/` folder.

