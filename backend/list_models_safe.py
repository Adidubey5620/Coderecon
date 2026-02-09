import os
from google import genai
from dotenv import load_dotenv
from pathlib import Path

# Explicitly load .env from the backend directory
env_path = Path(__file__).parent / '.env'
load_dotenv(dotenv_path=env_path)
api_key = os.getenv("GOOGLE_API_KEY")

if not api_key:
    print("Error: GOOGLE_API_KEY not found.")
else:
    try:
        client = genai.Client(api_key=api_key)
        with open("core/full_models_list.txt", "w") as f:
            f.write("Available models:\n")
            for model in client.models.list():
                f.write(f"- {model.name}\n")
        print("Models list saved to core/full_models_list.txt")
    except Exception as e:
        print(f"Error: {e}")
