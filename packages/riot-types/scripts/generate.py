#!/usr/bin/env python3
"""Genera i tipi di @clashanalyzer/riot-types e il contratto degli endpoint di @clashanalyzer/riot-api
dallo schema OpenAPI della community (https://github.com/MingweiSamuel/riotapi-schema).

Uso: python3 generate.py <openapi-3.0.0.json>
Nessuna dipendenza oltre alla libreria standard. Il risultato va verificato col Riot Developer Portal.
"""
import json, re, sys
from pathlib import Path

APIS = ["account-v1", "summoner-v4", "clash-v1", "league-v4", "champion-mastery-v4", "match-v5", "lol-status-v4", "spectator-v5"]
# Campi presenti nello schema ma non piu' documentati sul portale (verificato il 2026-11-29).
DROP = {"summoner-v4.SummonerDTO": {"id"}}
ROOT = Path(__file__).resolve().parents[3]  # radice del repo riot-sdk
HEADER = "// File generato da packages/riot-types/scripts/generate.py. Non modificare a mano.\n"

def pascal(api): return "".join(p.capitalize() for p in re.split(r"[-]", api))

def ts_name(ref):  # 'match-v5.MatchDto' -> 'MatchV5MatchDto'? keep short: per-file namespace
    return ref.split(".", 1)[1]

def ts_type(p):
    if "$ref" in p: return ts_name(p["$ref"].split("/")[-1])
    t = p.get("type")
    if t == "array": return f"{ts_type(p['items'])}[]"
    if t in ("integer", "number"): return "number"
    if t == "string":
        return " | ".join(json.dumps(e) for e in p["enum"]) if p.get("enum") else "string"
    if t == "boolean": return "boolean"
    if t == "object":
        if "additionalProperties" in p: return f"Record<string, {ts_type(p['additionalProperties'])}>"
        return "Record<string, unknown>"
    return "unknown"

def doc(text, ind=""):
    if not text: return ""
    text = " ".join(text.split()).replace("*/", "* /")
    return f"{ind}/** {text} */\n"

def prop_key(k): return k if re.match(r"^[A-Za-z_$][\w$]*$", k) else json.dumps(k)

def main(path):
    d = json.load(open(path)); schemas = d["components"]["schemas"]
    types_dir = ROOT / "packages/riot-types/src"; types_dir.mkdir(parents=True, exist_ok=True)
    index = [HEADER]
    for api in APIS:
        out = [HEADER]
        for name, s in schemas.items():
            if not name.startswith(api + "."): continue
            drop = DROP.get(name, set()); req = set(s.get("required", []))
            out.append(doc(s.get("description")))
            if s.get("type") == "object" and "properties" in s:
                out.append(f"export interface {ts_name(name)} {{\n")
                for k, p in s["properties"].items():
                    if k in drop: continue
                    out.append(doc(p.get("description"), "  "))
                    out.append(f"  {prop_key(k)}{'' if k in req else '?'}: {ts_type(p)};\n")
                out.append("}\n\n")
            else:
                out.append(f"export type {ts_name(name)} = {ts_type(s)};\n\n")
        (types_dir / f"{api}.ts").write_text("".join(out).rstrip() + "\n")
        index.append(f"export * as {pascal(api)} from './{api}';\n")
    (types_dir / "index.ts").write_text("".join(index))

    eps = [HEADER, "// Contratto degli endpoint Riot usati da ClashAnalyzer.\n\n",
           "export type Routing = 'platform' | 'regional';\n\n",
           "export interface EndpointSpec {\n  api: string;\n  method: 'GET';\n  path: string;\n  routing: Routing;\n  hosts: readonly string[];\n  pathParams: readonly string[];\n  queryParams: readonly string[];\n  /** Tipo di risposta in @clashanalyzer/riot-types. */\n  response: string;\n  deprecated?: boolean;\n}\n\n",
           "export const endpoints = {\n"]
    for p, item in d["paths"].items():
        op = item.get("get"); 
        if not op: continue
        api = op["tags"][0] if op.get("tags") else ""
        if api not in APIS or "esports" in op["operationId"].lower(): continue
        if any("rso" in s for s in op.get("security") or []): continue  # RSO (token utente): fuori scope
        resp = op["responses"]["200"]["content"]["application/json"]["schema"]
        rtype = f"{pascal(api)}.{ts_type(resp)}" if "$ref" in json.dumps(resp) else ts_type(resp)
        rtype = re.sub(r"^(\w[\w-]*)\.(\w+)\[\]$", r"\1.\2[]", rtype)
        params = op.get("parameters", [])
        key = op["operationId"]
        eps.append(f"  {json.dumps(key)}: {{\n    api: {json.dumps(api)},\n    method: 'GET',\n    path: {json.dumps(p)},\n"
                   f"    routing: {json.dumps(op.get('x-route-enum', 'platform'))},\n    hosts: {json.dumps(op.get('x-platforms-available', []))},\n"
                   f"    pathParams: {json.dumps([x['name'] for x in params if x['in'] == 'path'])},\n"
                   f"    queryParams: {json.dumps([x['name'] for x in params if x['in'] == 'query'])},\n"
                   f"    response: {json.dumps(rtype)},\n" + ("    deprecated: true,\n" if op.get("deprecated") else "") + "  },\n")
    eps.append("} as const satisfies Record<string, EndpointSpec>;\n\nexport type EndpointId = keyof typeof endpoints;\n")
    (ROOT / "packages/riot-api/src/endpoints.ts").write_text("".join(eps))

if __name__ == "__main__":
    main(sys.argv[1])
