"""Shadowverse: Worlds Beyond 카드 DB 수집 스크립트.

공식 카드 목록 API를 30장 단위로 순회하여 아래 파일로 저장한다.
- raw/shadowverse_wb_total_db.json   : 카드 상세 (card_details, 토큰 포함)
- raw/shadowverse_wb_meta.json       : 카드 간 관계, 특수 효과, 종족/키워드/카드팩 이름
- raw/shadowverse_wb_starter_db.json : 스타터 모드 전용 카드 (별도 카드 ID, original_card_id로 원본 연결)
실행: python scripts/db_crawl.py            # 전체
      python scripts/db_crawl.py --starter  # 스타터 카드만
"""
import argparse
import json
import random
import time
from pathlib import Path

import requests

RAW_DIR = Path(__file__).resolve().parent.parent / "raw"
OUTPUT_PATH = RAW_DIR / "shadowverse_wb_total_db.json"
META_PATH = RAW_DIR / "shadowverse_wb_meta.json"
STARTER_PATH = RAW_DIR / "shadowverse_wb_starter_db.json"

# 덱 해시의 대전 형식 값과 같음. 스타터 모드는 카드 ID가 따로 있다.
STARTER_BATTLE_FORMAT = 4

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

# 페이지마다 반복되는 이름 사전류 (마지막 응답 값으로 덮어씀)
NAME_TABLES = ("tribe_names", "card_set_names", "skill_names", "skill_replace_text_names")


def crawl(battle_format=None):
    """카드 목록 API 전체 페이지를 순회해 (card_details, meta)를 반환한다."""
    card_details = {}
    meta = {
        "relations": {},  # card_id → {related_card_ids, specific_effect_card_ids}
        "specific_effects": {},  # effect_id → {specific_effect_type, cost, skill_text}
    }
    base_url = BASE_URL if battle_format is None else f"{BASE_URL}&battle_format={battle_format}"
    current_offset = 0

    while current_offset < MAX_CARDS:
        print(f"System: Requesting data at offset={current_offset}")

        response = requests.get(f"{base_url}&offset={current_offset}", headers=headers)
        if response.status_code != 200:
            print(f"Error: Failed to request data. Status code: {response.status_code}")
            break

        data = response.json().get("data") or {}
        page_details = data.get("card_details") or {}
        if not page_details:
            print("System: No more data found. Collection complete.")
            break

        card_details.update(page_details)
        meta["relations"].update(data.get("cards") or {})
        meta["specific_effects"].update(data.get("specific_effect_card_info") or {})
        for key in NAME_TABLES:
            if data.get(key):
                meta[key] = data[key]

        print(f"System: Added {len(page_details)} cards. Total cards: {len(card_details)}")

        current_offset += PAGE_SIZE
        time.sleep(random.uniform(2.0, 4.0))

    return card_details, meta


def save(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=4)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--starter", action="store_true", help="스타터 카드만 수집")
    args = parser.parse_args()
    RAW_DIR.mkdir(exist_ok=True)

    if not args.starter:
        print("System: Starting Korean DB collection.")
        card_details, meta = crawl()
        save(OUTPUT_PATH, card_details)
        save(META_PATH, meta)
        print(f"System: {len(card_details)} cards saved to '{OUTPUT_PATH}'.")
        print(f"System: Relations for {len(meta['relations'])} cards saved to '{META_PATH}'.")

    print("System: Starting starter card collection.")
    starter_details, _ = crawl(STARTER_BATTLE_FORMAT)
    save(STARTER_PATH, starter_details)
    print(f"System: {len(starter_details)} starter cards saved to '{STARTER_PATH}'.")


if __name__ == "__main__":
    main()
