import os

# Fake keys: tests never call Groq or Tavily
os.environ.setdefault("LLM_API_KEY", "test")
os.environ.setdefault("TAVILY_API_KEY", "test")
