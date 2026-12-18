"""Helpers for writing hand-made story courses (pipeline/stories/*.json). Not read by the app or the pipeline.
Each language string is written by hand; KTO = Korea Tourism Organization (TourAPI) official description."""
import json, os, urllib.parse

HERE = os.path.dirname(__file__)
L = ["en", "ko", "ja", "zhs", "zht"]


def T(en, ko, ja, zhs, zht):
    return {"en": en, "ko": ko, "ja": ja, "zhs": zhs, "zht": zht}


def kto(title):
    """Source link: KTO (VisitKorea) search for the place's official entry."""
    return {"label": f"한국관광공사 관광정보 — {title}",
            "url": "https://korean.visitkorea.or.kr/search/search_list.do?keyword=" + urllib.parse.quote(title)}


def stop(poi, lat, lng, name, text, sources, year=None, snapM=None):
    s = {"poi": poi, "lat": lat, "lng": lng}
    if year: s["year"] = year
    if snapM: s["snapM"] = snapM
    s.update({"name": name, "text": text, "sources": sources})
    return s


def write(course):
    for l in L:
        assert course["name"][l] and course["intro"][l] and course["start"]["label"][l], (course["id"], l)
        for s in course["stops"]:
            assert s["name"][l] and s["text"][l], (course["id"], s["poi"], l)
    with open(os.path.join(HERE, course["id"] + ".json"), "w", encoding="utf-8") as f:
        json.dump(course, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("wrote", course["id"], len(course["stops"]), "stops")
