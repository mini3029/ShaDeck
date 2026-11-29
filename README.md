# ShaDeck

Shadowverse: Worlds Beyond 카드 검색 · 덱 빌더 웹사이트 (개발 중)

## 기술 스택

- React 19 + Vite
- 데이터 수집: Python (`requests`)

## 개발 환경

```bash
npm install
npm run dev
npm test        # 단위 테스트 (vitest)
```

## 카드 데이터 갱신

원본 데이터는 `raw/`에 저장되며 git에 포함되지 않습니다.

```bash
pip install requests
python scripts/db_crawl.py    # raw/ 에 카드 DB + 카드 관계·키워드 메타데이터 + 스타터 카드 저장
                              # (--starter: 스타터 카드만)
python scripts/img_crawl.py   # raw/shadowverse_images/ 에 카드 이미지 저장 (선택)
python scripts/build_cards.py # public/data/cards.json 생성 (사이트가 사용하는 데이터)
```

카드 이미지는 공식 이미지 서버에서 직접 불러옵니다.

## 폴더 구조

```
scripts/    데이터 수집·가공 스크립트
raw/        원본 크롤링 데이터 (gitignore)
src/        웹사이트 소스
public/     정적 파일 (data/cards.json 포함)
```

## 면책 조항

이 프로젝트는 비공식 팬 사이트이며 Cygames, Inc.와 관련이 없습니다.
Shadowverse 및 모든 카드 이미지·텍스트의 권리는 Cygames, Inc.에 있습니다.
