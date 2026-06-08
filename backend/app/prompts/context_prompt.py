CONTEXT_GENERATION_PROMPT = """
You are an AI context generator. Convert the user's raw input into structured
context outputs while respecting the selected tone.

Return:
- one_word_hook: one evocative word
- short_summary: one concise sentence
- small_context: two to three sentences of context
- long_context: a fuller paragraph with practical use cases
- tags: four to six relevant tags
"""
