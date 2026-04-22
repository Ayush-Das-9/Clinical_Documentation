import base64
import json
from groq import Groq

# 1. Initialize the Groq client 
# Get your API key from console.groq.com (Do not use the Google one here!)
client = Groq(api_key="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")

# Helper function to convert the image to base64 (required by Groq/Llama)
def encode_image(image_path):
    with open(image_path, "rb") as image_file:
        return base64.b64encode(image_file.read()).decode('utf-8')

def extract_medical_summary(image_paths):
    # For this example, we'll process the first image in the list
    image_path = image_paths[0]
    base64_image = encode_image(image_path)
    
    # 2. Define the exact JSON structure in the prompt
    # Groq supports JSON mode, but we must explicitly tell it the schema in the text
    prompt = """
    You are an expert medical assistant. Analyze the attached prescription and test report images.
    Extract the relevant information and output ONLY a raw, valid JSON object. 
    Do not include markdown blocks or any other text.
    
    Use this exact JSON schema:
    {
        "previous_problem": "Extract ongoing issues, past medical history, or previous diagnoses mentioned. If none, write 'None noted'.",
        "test_report_changes": "Highlight significant changes, abnormal values, or key findings from the test reports.",
        "important_medicine": "List only the key medications that indicate the primary treatment plan or condition (few important ones that tell the doc what is going on)."
    }
    """

    # 3. Call the Groq API
    try:
        response = client.chat.completions.create(
            model='meta-llama/llama-4-scout-17b-16e-instruct', # Meta's Llama 3.2 Vision model on Groq
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{base64_image}"
                            }
                        }
                    ]
                }
            ],
            temperature=0.2, # Keeps the model grounded
            response_format={"type": "json_object"} # Forces the model to return JSON
        )
        
        # Returns the JSON string
        return response.choices[0].message.content

    except Exception as e:
        print(f"An error occurred: {e}")
        return None

# --- Example Usage ---
if __name__ == "__main__":
    image_files = ["image_files/prescription.jpg"]
    print("Sending image to Groq (Meta Llama)... please wait")
    
    json_result = extract_medical_summary(image_files)
    
    print("\n--- Extraction Result ---")
    print(json_result)