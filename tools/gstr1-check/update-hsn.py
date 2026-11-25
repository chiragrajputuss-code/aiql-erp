#!/usr/bin/env python3 -I
"""Refresh data/hsn-master.json from the GST portal's official HSN/SAC list.

    python3 -I tools/gstr1-check/update-hsn.py

Source: https://tutorial.gst.gov.in/downloads/HSN_SAC.xlsx (sheets HSN_MSTR and
SAC_MSTR). Reads the spreadsheet as plain XML data, nothing in it is executed.
Excel drops leading zeros from codes like 0101, so odd-length codes are padded.
"""
import json, pathlib, urllib.request, zipfile, io, xml.etree.ElementTree as ET

URL = "https://tutorial.gst.gov.in/downloads/HSN_SAC.xlsx"
OUT = pathlib.Path(__file__).parent / "data" / "hsn-master.json"
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
T = "{%s}t" % NS["m"]

req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
with urllib.request.urlopen(req, timeout=60) as r:
    blob, updated = r.read(), r.headers.get("Last-Modified", "unknown")

z = zipfile.ZipFile(io.BytesIO(blob))
shared = [''.join(t.text or '' for t in si.iter(T))
          for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS)]
names = [s.get("name") for s in ET.fromstring(z.read("xl/workbook.xml")).find("m:sheets", NS)]

codes = {}
for i, name in enumerate(names, 1):
    for row in ET.fromstring(z.read(f"xl/worksheets/sheet{i}.xml")).iter("{%s}row" % NS["m"]):
        vals = []
        for c in row.findall("m:c", NS):
            v = c.find("m:v", NS)
            if v is None:
                isn = c.find("m:is", NS)
                vals.append(''.join(t.text or '' for t in isn.iter(T)) if isn is not None else '')
            else:
                vals.append(shared[int(v.text)] if c.get("t") == "s" else v.text)
        if not vals:
            continue
        code = str(vals[0]).replace(" ", "").removesuffix(".0")
        if not code.isdigit():
            continue
        if len(code) % 2:
            code = "0" + code
        if len(code) in (4, 6, 8):
            codes[code] = (vals[1] if len(vals) > 1 else "").strip()

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(json.dumps({"source": URL, "updated": updated, "count": len(codes),
                           "codes": dict(sorted(codes.items()))}, ensure_ascii=False))
print(f"{len(codes)} codes, source updated {updated} -> {OUT}")
