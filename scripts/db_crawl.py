"""Shadowverse: Worlds Beyond 카드 DB 수집 스크립트.

공식 카드 목록 API를 30장 단위로 순회하여 raw/shadowverse_wb_total_db.json 에 저장한다.
실행: python scripts/db_crawl.py
"""
import json
import random
import time
from pathlib import Path

import requests

RAW_DIR = Path(__file__).resolve().parent.parent / "raw"
OUTPUT_PATH = RAW_DIR / "shadowverse_wb_total_db.json"

headers = {
    "accept": "application/json, text/plain, */*",
    "accept-language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
    "lang": "ko",
    "referer": "https://shadowverse-wb.com/ko/deck/cardslist/",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
}

BASE_URL = "https://shadowverse-wb.com/web/CardList/cardList?class=0,1,2,3,4,5,6,7&cost=0,1,2,3,4,5,6,7,8,9,10"
PAGE_SIZE = 30
MAX_CARDS = 10000


def main():
    RAW_DIR.mkdir(exist_ok=True)
    total_database = {}
    current_offset = 0

    print("System: Starting Korean DB collection.")

    while current_offset < MAX_CARDS:
        print(f"System: Requesting data at offset={current_offset}")

        response = requests.get(f"{BASE_URL}&offset={current_offset}", headers=headers)
        if response.status_code != 200:
            print(f"Error: Failed to request data. Status code: {response.status_code}")
            break

        card_details = response.json().get("data", {}).get("card_details", {})
        if not card_details:
            print("System: No more data found. Collection complete.")
            break

        total_database.update(card_details)
        print(f"System: Added {len(card_details)} cards. Total cards: {len(total_database)}")

        current_offset += PAGE_SIZE
        time.sleep(random.uniform(2.0, 4.0))

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(total_database, f, ensure_ascii=False, indent=4)

    print(f"System: Collection finished. Total {len(total_database)} cards saved to '{OUTPUT_PATH}'.")


if __name__ == "__main__":
    main()
