"""Maps the 2026-11-18 WhatsApp photos to products / colours and writes
   scripts/photo-cleanup/manifest.json  +  src/data/extra-products.json"""
import json

P = "public/product/"
W = lambda t: P + f"WhatsApp Image 2026-11-18 at {t}.jpeg"
PHOTO = {  # photo number -> file
    0: W("4.51.57 PM"), 1: W("4.51.58 PM"), 2: W("4.51.59 PM (1)"), 3: W("4.51.59 PM"), 4: W("4.52.01 PM (1)"),
    5: W("4.52.01 PM"), 6: W("4.52.02 PM"), 7: W("4.52.03 PM"), 8: W("4.52.04 PM (1)"), 9: W("4.52.04 PM"),
    10: W("4.52.05 PM (1)"), 11: W("4.52.05 PM"), 12: W("4.52.06 PM (1)"),  # "4.52.06 PM" is an identical copy
    13: W("4.52.06 PM (2)"), 14: W("4.52.07 PM (1)"), 15: W("4.52.07 PM"), 16: W("4.52.08 PM"), 17: P + "pro.jpeg",
}
CLEAR = {2, 10, 12, 14, 16, 17}  # clear / crystal / see-through frames: outline rebuilt from rim edges
BASE_PER_PKR = 1 / 280  # site base currency is USD; 280 = the PKR rate used in src/lib/countries.js
PRICE_PKR = 1250
DESC = ("Lightweight, flexible plastic frame with a comfortable all-day fit and a clear lens, "
        "ready for your prescription. Add lenses at checkout or order the frame only.")

MODELS = [
    dict(id="skecho-28023", name="Skecho 28023", shape="Square", size="51-18-144", colours=[
        ("Blue Fade", "#1f3f8f", [5], True), ("Grey Crystal", "#aab1bb", [2], False)]),
    dict(id="skecho-28048", name="Skecho 28048", shape="Square", size="51-21-147", colours=[
        ("Black", "#15171b", [0], False)]),
    dict(id="skecho-28004", name="Skecho 28004", shape="Square", size="52-18", colours=[
        ("Crystal Clear", "#e3e8ee", [10], False), ("Grey Fade", "#9ea5ae", [12], False)]),
    dict(id="skecho-28106", name="Skecho 28106", shape="Oval", size="50-18-145", colours=[
        ("Brown", "#4a2a1f", [4, 6], False), ("Wine Red", "#8a1b2e", [7, 9], False), ("Olive", "#5f5c3c", [8, 11], False)]),
    dict(id="skecho-20043", name="Skecho 20043", shape="Square", size="50-17-143", colours=[
        ("Black Fade", "#16181c", [13, 15], False), ("Sky Blue", "#9fb7e8", [14, 16], True)]),
    dict(id="skecho-49-24", name="Skecho 49-24", shape="Round", size="49-24-151", colours=[
        ("Sand Beige", "#e3c4a5", [1, 3], False)]),
    dict(id="skecho-20042", name="Skecho 20042", shape="Round", size="51-19", colours=[
        ("Crystal Clear", "#e8edf0", [17], False)]),
]

jobs, products = [], []
for m in MODELS:
    variants = []
    for vi, (cname, hexv, photos, blue) in enumerate(m["colours"]):
        imgs = []
        for k, ph in enumerate(photos):
            web = f"public/img/skecho/{m['id']}/v{vi}-{k}"
            jobs.append(dict(src=PHOTO[ph], web=web, master=f"edited-photos/{m['name']} - {cname} {k + 1}.jpg",
                             blueFrame=blue or ph in (14, 16), translucent=ph in CLEAR))
            imgs.append("/" + web.replace("public/", ""))
        variants.append(dict(name=cname, frame=hexv, lens=None, images=imgs))
    products.append(dict(
        id=m["id"], name=m["name"], type="glasses", gender="Men", category="Gents", brand="TR", shape=m["shape"],
        material="Plastic", size=m["size"], price=PRICE_PKR * BASE_PER_PKR, badge="New",
        description=DESC, variants=variants))

json.dump(dict(jobs=jobs), open("scripts/photo-cleanup/manifest.json", "w", encoding="utf-8"), indent=1)
json.dump(products, open("src/data/extra-products.json", "w", encoding="utf-8"), indent=1)
print(len(jobs), "photos,", len(products), "products")
