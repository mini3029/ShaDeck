"""원본 카드 DB → 웹사이트용 경량 cards.json 변환 스크립트.

raw/shadowverse_wb_total_db.json 을 읽어 public/data/cards.json 을 생성한다.
- 토큰 카드(card_set_id 90000)는 제외
- 타입 2·3(마법진, 카운트 유무 차이)은 "amulet" 하나로 통합
- 화면에 필요한 필드만 남김
실행: python scripts/build_cards.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "raw" / "shadowverse_wb_total_db.json"
OUTPUT_PATH = ROOT / "public" / "data" / "cards.json"

TOKEN_SET_ID = 90000

TYPE_MAP = {1: "follower", 2: "amulet", 3: "amulet", 4: "spell"}

# <ridx=n>…</ridx> 는 선택지 번호 표시용 태그로, 텍스트에 이미 (1)(2) 번호가 있으므로 제거한다.
RIDX_PATTERN = re.compile(r"</?ridx(=\d+)?>")


def clean_skill(text):
    return RIDX_PATTERN.sub("", text or "").strip()


def evo_image_hash(evo):
    if isinstance(evo, list) and evo:
        return evo[0].get("card_image_hash")
    if isinstance(evo, dict):
        return evo.get("card_image_hash")
    return None


def convert(card):
    c = card["common"]
    card_type = TYPE_MAP.get(c["type"])
    if card_type is None:
        raise ValueError(f"Unknown card type {c['type']} (card_id={c['card_id']})")

    result = {
        "id": c["card_id"],
        "name": c["name"],
        "class": c["class"],
        "type": card_type,
        "cost": c["cost"],
        "rarity": c["rarity"],
        "set": c["card_set_id"],
        "rotation": c["is_include_rotation"],
        "maxCopies": c["deck_enabled_num"],
        "skill": clean_skill(c["skill_text"]),
        "flavour": c["flavour_text"] or "",
        "cv": c["cv"] or "",
        "image": c["card_image_hash"],
    }
    if card_type == "follower":
        result["atk"] = c["atk"]
        result["life"] = c["life"]
        evo_hash = evo_image_hash(card.get("evo"))
        if evo_hash:
            result["evoImage"] = evo_hash
    return result


def main():
    with open(DB_PATH, "r", encoding="utf-8") as f:
        db = json.load(f)

    cards = [
        convert(card)
        for card in db.values()
        if card["common"]["card_set_id"] != TOKEN_SET_ID and not card["common"]["is_token"]
    ]
    cards.sort(key=lambda x: (x["class"], x["cost"], x["id"]))

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(cards, f, ensure_ascii=False, separators=(",", ":"))

    size_kb = OUTPUT_PATH.stat().st_size / 1024
    print(f"System: {len(cards)} cards written to {OUTPUT_PATH} ({size_kb:.0f} KB)")


if __name__ == "__main__":
    main()
