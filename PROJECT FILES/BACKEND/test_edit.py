import requests

url = "http://127.0.0.1:8000/edit-room-style"
payload = {
    "image_url": "https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=600",
    "edit_instruction": "change wall color to #4a90e2, keep furniture",
    "room_id": "bedroom"
}
response = requests.post(url, json=payload)
print("Status:", response.status_code)
print("Response:", response.text)