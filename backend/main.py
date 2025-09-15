# main.py

import torch
import io
import base64
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from rembg import remove
from PIL import Image
from transformers import pipeline

# 1. Initialize the FastAPI application
app = FastAPI()

# 2. Configure CORS to allow the frontend to communicate with this backend
origins = ["http://localhost:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Load the AI captioning model when the server starts
# This avoids reloading the model on every request.
print("Loading AI captioning model, this may take a moment...")
captioner = pipeline("image-to-text", model="nlpconnect/vit-gpt2-image-captioning")
print("AI Model loaded successfully!")

# 4. Define the main API endpoint
@app.post("/process-image/")
async def process_image(file: UploadFile = File(...)):
    """
    This endpoint receives an image, removes its background, generates a caption,
    and returns the processed image and caption.
    """
    # Read the image content from the uploaded file
    input_bytes = await file.read()

    # AI Step 1: Remove the background using rembg
    output_bytes = remove(input_bytes)

    # AI Step 2: Generate a caption using Hugging Face transformers
    # The captioner needs a PIL Image object, so we convert the bytes
    image_for_captioning = Image.open(io.BytesIO(output_bytes))
    caption_result = captioner(image_for_captioning)
    caption = caption_result[0]['generated_text']

    # 5. Prepare the response
    # The image is sent back as a Base64 encoded string
    encoded_image = base64.b64encode(output_bytes).decode('utf-8')

    return {
        "caption": caption,
        "image": f"data:image/png;base64,{encoded_image}"
    }