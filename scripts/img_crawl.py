"""카드 이미지 다운로드 스크립트.

raw/shadowverse_wb_total_db.json 을 읽어 일반/진화 이미지를 raw/shadowverse_images/ 에 저장한다.
이미 받은 파일은 건너뛴다.
실행: python scripts/img_crawl.py
"""
import json
import time
from pathlib import Path

import requests

IMAGE_SERVER_URL = "https://shadowverse-wb.com/uploads/card_image/kor/card/"

RAW_DIR = Path(__file__).resolve().parent.parent / "raw"
DB_PATH = RAW_DIR / "shadowverse_wb_total_db.json"
IMAGE_DIR = RAW_DIR / "shadowverse_images"

headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}


def download(image_hash, save_path, label):
    if save_path.exists():
        return
    res = requests.get(f"{IMAGE_SERVER_URL}{image_hash}.png", headers=headers)
    if res.status_code == 200:
        save_path.write_bytes(res.content)
        print(f"{label} Saved {save_path.name}")
    time.sleep(0.3)


def main():
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)

    with open(DB_PATH, "r", encoding="utf-8") as f:
        cards_dict = json.load(f)

    total = len(cards_dict)
    print(f"System: Starting image download. Total targets: {total}")

    for idx, (card_id, card_info) in enumerate(cards_dict.items()):
        label = f"[{idx + 1}/{total}]"

        normal_hash = card_info.get("common", {}).get("card_image_hash")
        if normal_hash:
            download(normal_hash, IMAGE_DIR / f"{card_id}_normal.png", label)

        evo_data = card_info.get("evo", [])
        evo_hash = None
        if isinstance(evo_data, list) and evo_data:
            evo_hash = evo_data[0].get("card_image_hash")
        elif isinstance(evo_data, dict):
            evo_hash = evo_data.get("card_image_hash")

        if evo_hash:
            download(evo_hash, IMAGE_DIR / f"{card_id}_evo.png", label)

    print("System: All image download tasks completed.")


if __name__ == "__main__":
    main()
