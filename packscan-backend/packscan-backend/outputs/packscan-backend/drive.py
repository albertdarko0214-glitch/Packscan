import os
import io
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseDownload
from dotenv import load_dotenv

load_dotenv()

SCOPES = ["https://www.googleapis.com/auth/drive.readonly"]
SERVICE_ACCOUNT_FILE = os.getenv("GOOGLE_SERVICE_ACCOUNT_JSON", "service_account.json")
FOLDER_ID = os.getenv("DRIVE_FOLDER_ID")


def get_drive_service():
    creds = service_account.Credentials.from_service_account_file(
        SERVICE_ACCOUNT_FILE, scopes=SCOPES
    )
    return build("drive", "v3", credentials=creds)


def list_images_in_folder(folder_id=None):
    """List all image files in the Drive folder."""
    service = get_drive_service()
    fid = folder_id or FOLDER_ID
    results = []
    page_token = None

    while True:
        response = service.files().list(
            q=f"'{fid}' in parents and mimeType contains 'image/'",
            fields="nextPageToken, files(id, name)",
            pageSize=200,
            pageToken=page_token,
        ).execute()

        results.extend(response.get("files", []))
        page_token = response.get("nextPageToken")
        if not page_token:
            break

    print(f"[Drive] Found {len(results)} images in folder.")
    return results


def download_image(file_id: str, dest_path: str):
    """Download a single image from Drive to local disk."""
    service = get_drive_service()
    request = service.files().get_media(fileId=file_id)
    os.makedirs(os.path.dirname(dest_path), exist_ok=True)

    with io.FileIO(dest_path, "wb") as fh:
        downloader = MediaIoBaseDownload(fh, request)
        done = False
        while not done:
            _, done = downloader.next_chunk()


def download_all_images(dest_dir="images"):
    """Download all product images from Drive to local directory."""
    os.makedirs(dest_dir, exist_ok=True)
    images = list_images_in_folder()
    downloaded = []

    for img in images:
        local_path = os.path.join(dest_dir, img["name"])
        if os.path.exists(local_path):
            print(f"[Drive] Already exists: {img['name']}")
        else:
            print(f"[Drive] Downloading: {img['name']}")
            download_image(img["id"], local_path)
        downloaded.append({"name": img["name"], "path": local_path})

    print(f"[Drive] All {len(downloaded)} images ready.")
    return downloaded
