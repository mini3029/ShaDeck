"""원본 카드 DB → 웹사이트용 경량 cards.json 변환 스크립트.

raw/shadowverse_wb_total_db.json + raw/shadowverse_wb_meta.json 을 읽어
public/data/cards.json 을 생성한다.
- 토큰 카드(card_set_id 90000)는 token: true 로 표시 (목록에는 안 나오고, 능력 텍스트에서 링크로만 열림)
- 타입 2·3(마법진, 카운트 유무 차이)은 "amulet" 하나로 통합
- 능력 텍스트의 카드 이름 키워드 → 카드 ID 연결(links) 계산
- 크레스트/결정화/가속화/신앙 등 특수 효과(effects) 포함
실행: python scripts/build_cards.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "raw" / "shadowverse_wb_total_db.json"
META_PATH = ROOT / "raw" / "shadowverse_wb_meta.json"
STARTER_PATH = ROOT / "raw" / "shadowverse_wb_starter_db.json"
OUTPUT_PATH = ROOT / "public" / "data" / "cards.json"

TOKEN_SET_ID = 90000

TYPE_MAP = {1: "follower", 2: "amulet", 3: "amulet", 4: "spell"}

EFFECT_TYPE_MAP = {1: "crest", 2: "crystallize", 3: "accelerate", 4: "faith"}

# <ridx=n>…</ridx> 는 선택지 번호 표시용 태그로, 텍스트에 이미 (1)(2) 번호가 있으므로 제거한다.
RIDX_PATTERN = re.compile(r"</?ridx(=\d+)?>")
KEYWORD_PATTERN = re.compile(r"<color=Keyword>(.*?)</color>", re.S)


def clean_skill(text):
    return RIDX_PATTERN.sub("", text or "").strip()


def evo_info(evo):
    """진화 정보는 응답에 따라 dict 또는 [dict] 형태로 온다."""
    if isinstance(evo, list):
        return evo[0] if evo else {}
    if isinstance(evo, dict):
        return evo
    return {}


# 다른 스타일(일러스트 바리에이션) 필드 → cards.json 키. 빈 값은 원래 카드 값을 그대로 쓰므로 생략한다.
STYLE_FIELDS = {
    "hash": "image",
    "evo_hash": "evoImage",
    "name": "name",
    "cv": "cv",
    "illustrator": "illustrator",
    "flavour_text": "flavour",
    "evo_flavour_text": "evoFlavour",
}


def convert_styles(style_list):
    styles = []
    for style in style_list or []:
        converted = {key: style[field] for field, key in STYLE_FIELDS.items() if style.get(field)}
        if converted.get("image"):
            styles.append(converted)
    return styles


def build_links(texts, related_ids, ids_by_name, keyword_names):
    """능력 텍스트에 나오는 카드 이름 키워드 → 카드 ID.

    이름이 같은 카드가 여러 장이면 related_card_ids 에 있는 카드를 우선한다.
    """
    links = {}
    for text in texts:
        for word in KEYWORD_PATTERN.findall(text):
            if word in keyword_names or word in links:
                continue
            candidates = ids_by_name.get(word, [])
            if not candidates:
                continue
            preferred = [cid for cid in candidates if cid in related_ids]
            links[word] = (preferred or candidates)[0]
    return links


def convert(card, meta, ids_by_name, keyword_names):
    c = card["common"]
    card_id = c["card_id"]
    card_type = TYPE_MAP.get(c["type"])
    if card_type is None:
        raise ValueError(f"Unknown card type {c['type']} (card_id={card_id})")

    relation = meta["relations"].get(str(card_id), {})
    related = [i for i in relation.get("related_card_ids", []) if i != card_id]

    effects = []
    for effect_id in relation.get("specific_effect_card_ids", []):
        info = meta["specific_effects"].get(str(effect_id))
        if not info:
            continue
        effects.append(
            {
                "type": EFFECT_TYPE_MAP.get(info["specific_effect_type"], "unknown"),
                "cost": info["cost"],
                "skill": clean_skill(info["skill_text"]),
            }
        )

    skill = clean_skill(c["skill_text"])
    links = build_links(
        [skill] + [e["skill"] for e in effects], set(related), ids_by_name, keyword_names
    )

    tribe_names = meta.get("tribe_names", {})
    tribes = [tribe_names[str(t)] for t in c["tribes"] if t and str(t) in tribe_names]

    result = {
        "id": card_id,
        "name": c["name"],
        "class": c["class"],
        "type": card_type,
        "cost": c["cost"],
        "rarity": c["rarity"],
        "set": c["card_set_id"],
        "rotation": c["is_include_rotation"],
        "maxCopies": c["deck_enabled_num"],
        "skill": skill,
        "flavour": c["flavour_text"] or "",
        "cv": c["cv"] or "",
        "image": c["card_image_hash"],
    }
    if c["card_set_id"] == TOKEN_SET_ID or c["is_token"]:
        result["token"] = True
    if card_type == "follower":
        result["atk"] = c["atk"]
        result["life"] = c["life"]
        evo = evo_info(card.get("evo"))
        if evo.get("card_image_hash"):
            result["evoImage"] = evo["card_image_hash"]
        if evo.get("flavour_text"):
            result["evoFlavour"] = evo["flavour_text"]
    if c.get("illustrator"):
        result["illustrator"] = c["illustrator"]
    if tribes:
        result["tribes"] = tribes
    if related:
        result["related"] = related
    if effects:
        result["effects"] = effects
    if links:
        result["links"] = links
    styles = convert_styles(card.get("style_card_list"))
    if styles:
        result["styles"] = styles
    return result


def main():
    with open(DB_PATH, "r", encoding="utf-8") as f:
        db = json.load(f)
    with open(META_PATH, "r", encoding="utf-8") as f:
        meta = json.load(f)

    keyword_names = set(meta.get("skill_names", {}).values()) | set(
        meta.get("skill_replace_text_names", {}).values()
    )
    ids_by_name = {}
    for card in db.values():
        ids_by_name.setdefault(card["common"]["name"], []).append(card["common"]["card_id"])

    cards = [convert(card, meta, ids_by_name, keyword_names) for card in db.values()]

    # 스타터 모드는 같은 카드를 별도 ID(86xxxxxx)로 쓴다 → 원래 카드에 starterId로 연결 (덱 해시 변환용)
    if STARTER_PATH.exists():
        with open(STARTER_PATH, "r", encoding="utf-8") as f:
            starter = json.load(f)
        starter_id_by_original = {
            c["common"]["original_card_id"]: c["common"]["card_id"]
            for c in starter.values()
            if c["common"].get("original_card_id")
        }
        for card in cards:
            if card["id"] in starter_id_by_original:
                card["starterId"] = starter_id_by_original[card["id"]]
    # 비용 → 클래스 → 카드 ID 순 (토큰은 맨 뒤)
    cards.sort(key=lambda x: (x.get("token", False), x["cost"], x["class"], x["id"]))

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(cards, f, ensure_ascii=False, separators=(",", ":"))

    tokens = sum(1 for c in cards if c.get("token"))
    starters = sum(1 for c in cards if "starterId" in c)
    size_kb = OUTPUT_PATH.stat().st_size / 1024
    print(
        f"System: {len(cards) - tokens} cards + {tokens} tokens ({starters} with starterId) "
        f"written to {OUTPUT_PATH} ({size_kb:.0f} KB)"
    )


if __name__ == "__main__":
    main()
