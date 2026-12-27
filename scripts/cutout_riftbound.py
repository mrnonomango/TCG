#!/usr/bin/env python3
"""Create transparent character cutouts from official Riot-hosted Riftbound card images.

Outputs are REVIEW ASSETS ONLY; the live overlay stays unchanged until each image is approved.
This does not generate artwork: it crops the original Riot image and removes the background.
"""
import io, json, pathlib, re, sys, time
import requests
from PIL import Image
from rembg import remove, new_session

ROOT=pathlib.Path(__file__).resolve().parents[1]
CODES=sys.argv[1:] or ["VEN-194"]
text=(ROOT/"riftboundcatalog.js").read_text()
cards=json.loads(re.search(r'export const cardCatalog=(\[[\s\S]*?\]);',text).group(1))
lookup={c["code"]:c for c in cards if c["type"]=="Legend"}
out=ROOT/"riftboundassets"/"pending-cutouts"
out.mkdir(parents=True,exist_ok=True)
session=new_session("u2net")
for code in CODES:
    try:
        card=lookup.get(code)
        if card is None: print("Unknown Legend",code); continue
        print("Downloading",code,card["name"],flush=True)
        r=requests.get(card["imageUrl"],timeout=50,headers={"User-Agent":"Mozilla/5.0"})
        r.raise_for_status()
        original=Image.open(io.BytesIO(r.content)).convert("RGBA")
        w,h=original.size
        # Remove printed card border, title and rules text before segmentation.
        # Keep most of the illustration (from the top art panel).
        crop=original.crop((round(w*.075),round(h*.085),round(w*.925),round(h*.64)))
        extracted=remove(crop,session=session,alpha_matting=True,post_process_mask=True)
        alpha=extracted.getchannel("A")
        bounds=alpha.getbbox()
        if not bounds: raise ValueError("No subject detected in "+code)
        subject=extracted.crop(bounds)
        # Transparent portrait canvas, standardized without stretching the subject.
        canvas=Image.new("RGBA",(600,660),(0,0,0,0))
        subject.thumbnail((570,645),Image.Resampling.LANCZOS)
        canvas.alpha_composite(subject,((600-subject.width)//2,8))
        file=out/(code.lower().replace("-","")+".png")
        canvas.save(file,optimize=True)
        print("Saved",file,flush=True)
    except Exception as exc:
        print("SKIPPED",code,type(exc).__name__,str(exc),flush=True)
