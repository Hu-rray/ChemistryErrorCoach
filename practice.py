"""Validate TAMU-generated introductory stoichiometry. No question bank."""
from collections import Counter
import json
import math
import re

# Rounded classroom atomic masses (g/mol), also used for printed molar masses.
MASS = dict(H=1.01, He=4.00, Li=6.94, B=10.81, C=12.01, N=14.01, O=16.00,
            F=19.00, Ne=20.18, Na=22.99, Mg=24.31, Al=26.98, Si=28.09,
            P=30.97, S=32.06, Cl=35.45, Ar=39.95, K=39.10, Ca=40.08,
            Ti=47.87, Cr=52.00, Mn=54.94, Fe=55.85, Co=58.93, Ni=58.69,
            Cu=63.55, Zn=65.38, Br=79.90, Sr=87.62, Ag=107.87, Sn=118.71,
            I=126.90, Ba=137.33)
UNITS = ("mol","g")
SUB = str.maketrans("0123456789","₀₁₂₃₄₅₆₇₈₉")
PLAIN = str.maketrans("₀₁₂₃₄₅₆₇₈₉","0123456789")

def compute(p,amount):
    moles=amount / (p["sourceMass"] if p["givenUnit"]=="g" else 1)
    target_moles=moles*p["targetCoef"]/p["sourceCoef"]
    return target_moles * (p["targetMass"] if p["targetUnit"]=="g" else 1)

def require(ok):
    if not ok:
        raise ValueError("Invalid exercise")

def atoms(formula):
    """Parse neutral formulas, including groups such as Ca(OH)2."""
    require(0<len(formula)<=48)
    stack=[Counter()]
    pos=0
    for part in re.finditer(r"([A-Z][a-z]?|\(|\))([1-9]\d?)?",formula):
        require(part.start()==pos)
        pos=part.end()
        name,n=part.groups()
        n=int(n or 1)
        if name=="(":
            require(n==1 and len(stack)<4)
            stack.append(Counter())
        elif name==")":
            require(len(stack)>1 and stack[-1])
            group=stack.pop()
            for elem,k in group.items():
                stack[-1][elem]+=n*k
        else:
            require(name in MASS)
            stack[-1][name]+=n
    require(pos==len(formula) and len(stack)==1 and stack[0] and sum(stack[0].values())<=150)
    return stack[0]

def molar_mass(formula):
    return round(sum(n*MASS[e] for e,n in atoms(formula).items()),2)

def sides(eq):
    require(isinstance(eq,str) and len(eq)<250)
    text=re.sub(r"\s+","",eq.translate(PLAIN))
    text=re.sub(r"\((?:aq|s|g|l)\)","",text)
    parts=re.split(r"→|->|=>|=",text)
    require(len(parts)==2)
    return [part.split("+") for part in parts]

def signature(eq):
    return tuple(tuple(sorted(re.sub(r"^[\d.]+","",part) for part in side)) for side in sides(eq))

def parse_side(parts):
    require(1<=len(parts)<=4)
    coefficients={}
    total=Counter()
    display=[]
    for part in parts:
        match=re.fullmatch(r"([1-9]\d?)?([A-Z].*)",part)
        require(match)
        coeff=int(match[1] or 1)
        formula=match[2]
        require(formula not in coefficients and coeff<=12)
        coefficients[formula]=coeff
        for element,count in atoms(formula).items():
            total[element]+=coeff*count
        display.append((str(coeff) if coeff!=1 else "")+formula.translate(SUB))
    return coefficients,total," + ".join(display)

def build(eq,source,target,given,start,end):
    require(start in UNITS and end in UNITS)
    require(isinstance(source,str) and isinstance(target,str))
    source,target=source.strip().translate(PLAIN),target.strip().translate(PLAIN)
    require(type(given) in (int,float) and 0.001<=given<=999)
    (left,lcount,ltext),(right,rcount,rtext)=map(parse_side,sides(eq))
    require(lcount==rcount and not left.keys() & right.keys())
    require(source in left and target in right)
    balanced=ltext+" → "+rtext
    p=dict(source=source.translate(SUB),target=target.translate(SUB),
           sourceMass=molar_mass(source),targetMass=molar_mass(target),
           sourceCoef=left[source],targetCoef=right[target],
           given=float(f"{given:.3g}"),givenUnit=start,targetUnit=end,digits=3)
    value=compute(p,p["given"])
    require(0.0001<=value<=10000 and math.isfinite(value))
    # Only chemistry data in the ID, no student work and no answer key.
    key=json.dumps([balanced,source,target,p["given"],start,end],ensure_ascii=False,separators=(",",":"))
    return dict(id=key,params=p,balanced=balanced,excess=len(left)>1)

def exercise(key):
    require(isinstance(key,str) and len(key)<=512)
    parts=json.loads(key)
    require(isinstance(parts,list) and len(parts)==6)
    return build(*parts)

def previous(keys):
    seen=[]
    for key in keys[-64:]:
        try:
            seen.append(exercise(key))
        except (ValueError,TypeError,RecursionError):
            continue  # Ignore obsolete bank IDs and malformed browser data.
    return seen

def validate(candidate,original,eq,history):
    require(isinstance(candidate,dict))
    q=build(candidate.get("equation"),candidate.get("source"),candidate.get("target"),
            candidate.get("given"),original["givenUnit"],original["targetUnit"])
    p=q["params"]
    require(not math.isclose(p["given"],original["given"],rel_tol=0.0001))
    # Preserve a non-trivial ratio conversion when the original required it.
    if original["sourceCoef"]!=original["targetCoef"]:
        require(p["sourceCoef"]!=p["targetCoef"])
    try:
        original_sig=signature(eq)
    except ValueError:
        original_sig=None
    sig=signature(q["balanced"])
    require(sig!=original_sig and all(sig!=signature(old["balanced"]) for old in history[-10:]))
    require(all(q["id"]!=old["id"] for old in history))
    require(all(p["given"]!=old["params"]["given"] for old in history[-3:]))
    prompt=candidate.get("question")
    require(isinstance(prompt,str) and 20<=len(prompt)<=430)
    require(prompt.count("[given]")==1 and prompt.count("[ask]")==1)
    body=prompt.replace("[given]","").replace("[ask]","")
    require(not re.search(r"[\d\[\]{}=]|(?:hint|solution|answer|molar mass|mole ratio|yield|purity|limiting reactant|volume|excess|percent|https?)\b",body,re.I))
    ask=("mass" if p["targetUnit"]=="g" else "number of moles")+" of "+p["target"]
    prompt=re.sub(r"(?i)\b(is|calculate|determine|find|estimate)\s+\[ask\]",r"\1 the [ask]",prompt)
    q["question"]=prompt.strip().replace("[ask]",ask)
    return q
