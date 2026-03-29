from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from transformers import pipeline
import uvicorn
import asyncio
from contextlib import asynccontextmanager

generator = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global generator
    print("Starting to load Hugging Face model (TinyLlama)... This may take a minute on the first run as it downloads the weights.")
    # Using TinyLlama since it's only 1.1B parameters and runs well locally on CPU or minimal GPU
    # pipeline directly to keep it simple, letting accelerate figure out device_map="auto"
    generator = pipeline("text-generation", model="TinyLlama/TinyLlama-1.1B-Chat-v1.0", device_map="auto")
    print("Model loaded successfully!")
    yield
    print("Shutting down model...")
    generator = None

app = FastAPI(title="Local Python AI Backend", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/chat")
async def chat(request: Request):
    if generator is None:
        return {"message": {"content": "Model is still loading, please wait."}}

    data = await request.json()
    messages = data.get("messages", [])
    
    # Apply standard Hugging Face chat template formats
    # This generates a prompt that ends with `<|assistant|>\n`
    prompt = generator.tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    
    # Generate text output in a thread pool to avoid blocking the asyncio event loop!
    outputs = await asyncio.to_thread(
        generator, 
        prompt, 
        max_new_tokens=300, 
        do_sample=True, 
        temperature=0.7, 
        top_k=50, 
        top_p=0.95,
        return_full_text=False # Crucial for not returning the prompt alongside the output
    )
    
    generated_text = outputs[0]["generated_text"].strip()
    
    # Clean up the output formatting since TinyLlama generates `</s>` to mark completion
    reply = generated_text.replace("</s>", "").replace("<|assistant|>", "").strip()
    
    return {
        "message": {
            "content": reply
        }
    }

if __name__ == "__main__":
    # Disabled `reload=True` to prevent the ML model taking up 2X RAM by double-loading processes
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
