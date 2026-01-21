import requests
import time
import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

base_url = "https://api.assemblyai.com"
headers = {"authorization": os.getenv("ASSEMBLYAI_API_KEY")}

# 1. Specify the path to your local MP3 file
file_path = r"E:\Clinical_implementation\Audio_transcriber\audio_file\Doctor-Patient Conversation in Hindi.mp3" # Update this to your file's location

# Generator function to read the file in chunks (efficient for larger audio files)
def read_file(filename, chunk_size=5242880):
    with open(filename, 'rb') as _file:
        while True:
            data = _file.read(chunk_size)
            if not data:
                break
            yield data

print("Uploading file...")
# 2. Upload the local file to AssemblyAI
upload_response = requests.post(
    f"{base_url}/v2/upload",
    headers=headers,
    data=read_file(file_path)
)

if upload_response.status_code != 200:
    print(f"Upload Error: {upload_response.status_code}, Response: {upload_response.text}")
    upload_response.raise_for_status()

# 3. Get the secure upload URL from the response
upload_url = upload_response.json()["upload_url"]
print("Upload successful!")

# 4. Request the transcription using the new upload_url
data = {
    "audio_url": upload_url,
    "language_detection": True,
    "speech_models": ["universal-3-pro", "universal-2"]
}

print("Starting transcription...")
response = requests.post(base_url + "/v2/transcript", headers=headers, json=data)

if response.status_code != 200:
    print(f"Error: {response.status_code}, Response: {response.text}")
    response.raise_for_status()

transcript_response = response.json()
transcript_id = transcript_response["id"]
polling_endpoint = f"{base_url}/v2/transcript/{transcript_id}"

# 5. Poll for completion
while True:
    transcript = requests.get(polling_endpoint, headers=headers).json()
    if transcript["status"] == "completed":
        print("\nTranscript:\n")
        print(transcript["text"])
        break
    elif transcript["status"] == "error":
        raise RuntimeError(f"Transcription failed: {transcript['error']}")
    else:
        print("Processing...")
        time.sleep(3)