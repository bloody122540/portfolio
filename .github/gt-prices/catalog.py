import io
import json
import re
import unicodedata
import zipfile
from decimal import Decimal
from pathlib import Path

import defusedxml
import openpyxl
import xlrd

SITE = Path('pokolenie-plitki/showcase-data.js')
BRANDS = {'медана': 'Медана', 'medana': 'Медана', 'hiwood': 'Hi Wood', 'neexy': 'NEEXY'}
K = {'sku': ('артикул','sku','article','артикултовара','vendorcode'),
     'price': ('ррц','розничнаяцена','цена','retailprice','price','ррцруб','ценарозничная'),
     'stock': ('наскладем2','наскладе','остаток','остатки','остатокм2','остатокшт','stock','quantity','свободныйостаток','доступно'),
     'brand': ('бренд','производитель','проозводитель','brand','manufacturer'),
     'unit': ('едизмбазовая','unit','едизм','единицаизмерения')}
MAX_SIZE = 12 * 1024**2
MAX_ROWS = 15000

class Invalid(ValueError):
    pass

def norm(value):
    return re.sub(r'[\s._\-₽]+', '', unicodedata.normalize('NFKC',str(value)).casefold())

def sku(value):
    return str(value or '').strip().casefold()

def brand(value):
    return BRANDS.get(norm(value))

def num(value, price=False):
    if value is None or not str(value).strip():
        return None
    s = str(value).strip().replace('\xa0',' ').replace('\u202f',' ')
    if not re.fullmatch(r'(?:\d{1,9}|\d{1,3}(?: \d{3}){1,2})(?:[,.]\d{1,6})?',s):
        raise Invalid('invalid number')
    d = Decimal(s.replace(' ','').replace(',','.'))
    if price and d <= 0:
        raise Invalid('zero price')
    return int(d) if d == int(d) else float(d)

def headers(keys):
    labels = [norm(s) for s in keys]
    result = {}
    for field, names in K.items():
        found = [i for i,v in enumerate(labels) if v in names]
        if field == 'price' and len(found)>1:
            found = [i for i in found if labels[i] not in ('цена','price')]
        if len(found)>1:
            raise Invalid('ambiguous headers')
        if found:
            result[field] = found[0]
    return result

def row(fields, values):
    return {k:values[i] for k,i in fields.items() if i<len(values)}

def workbook(data, ext):
    buf = io.BytesIO(data)
    if ext == '.xls':
        if not data.startswith(bytes.fromhex('D0CF11E0A1B11AE1')):
            raise Invalid('unsupported xls')
        book = xlrd.open_workbook(file_contents=data, on_demand=True)
        try:
            names = book.sheet_names()
            sheet = book.sheet_by_name('Лист1') if 'Лист1' in names else book.sheet_by_index(0)
            if sheet.nrows > MAX_ROWS or sheet.ncols>128:
                raise Invalid('sheet size')
            rows = [[int(c.value) if c.ctype==xlrd.XL_CELL_NUMBER and c.value.is_integer() else c.value
                     if c.ctype not in (xlrd.XL_CELL_DATE,xlrd.XL_CELL_BOOLEAN,xlrd.XL_CELL_ERROR) else '#ERROR' for c in sheet.row(i)] for i in range(sheet.nrows)]
        finally:
            book.release_resources()
    else:
        with zipfile.ZipFile(buf) as z:
            if len(z.infolist())>1500 or sum(e.file_size for e in z.infolist())>75*1024**2:
                raise Invalid('large archive')
        book = openpyxl.load_workbook(buf,read_only=True,data_only=True,keep_links=False)
        try:
            names = book.sheetnames
            sheet = book['Лист1'] if 'Лист1' in names else book.worksheets[0]
            if (sheet.max_row or 0)>MAX_ROWS or (sheet.max_column or 0)>128:
                raise Invalid('sheet size')
            rows = []
            for cells in sheet.values:
                if len(cells)>128 or len(rows)>=MAX_ROWS:
                    raise Invalid('sheet size')
                rows.append(cells)
        finally:
            book.close()
    if len(names)>1 and 'Лист1' not in names:
        raise Invalid('ambiguous sheet')
    for i,values in enumerate(rows[:40]):
        fields = headers(values)
        if 'sku' in fields and ('stock' in fields or 'price' in fields):
            return [row(fields,r) for r in rows[i+1:] if any(x is not None and x!='' for x in r)]
    raise Invalid('header not found')

def json_keys(pairs):
    if len(dict(pairs))!=len(pairs):
        raise Invalid('duplicate field')
    return dict(pairs)

def parse(data,ext):
    if not data or len(data)>MAX_SIZE:
        raise Invalid('file size')
    if ext == '.json':
        items = json.loads(data.decode('utf-8-sig'),object_pairs_hook=json_keys)
        if isinstance(items,dict):
            items = items.get('products',items.get('goods',items.get('items')))
        if not isinstance(items,list) or not items or len(items)>MAX_ROWS:
            raise Invalid('invalid list')
        if not all(isinstance(i,dict) for i in items):
            raise Invalid('invalid item')
        raw = [row(headers(i),list(i.values())) for i in items]
    elif ext in ('.xls','.xlsx'):
        raw = workbook(data,ext)
    else:
        raise Invalid('extension')
    parsed = []
    for r in raw:
        if not isinstance(r.get('sku'),(str,int)) or isinstance(r.get('sku'),bool) or not sku(r['sku']):
            raise Invalid('missing sku')
        p = num(r.get('price'),True)
        s = num(r.get('stock'))
        if s is None and p is None:
            continue
        parsed.append((sku(r['sku']),r.get('brand'),r.get('unit'),p,s))
    if not parsed:
        raise Invalid('empty file')
    return parsed

def load(path=SITE):
    text = path.read_text(encoding='utf-8')
    if not text.startswith('const gt=') or not text.rstrip().endswith(';'):
        raise Invalid('format changed')
    doc=json.loads(text[9:].rstrip()[:-1],object_pairs_hook=json_keys)
    if not doc.get('goods'):
        raise Invalid('empty catalog')
    return doc

def encode(doc):
    return 'const gt='+json.dumps(doc,ensure_ascii=False,separators=(',',':'),allow_nan=False)+';\n'

class Plan:
    def __init__(self,doc):
        self.doc=doc
        self.index={}
        self.pending={}
        self.errors=0
        self.unknown=0
        self.matched=0
        self.files=0
        for i,g in enumerate(doc['goods']):
            b=brand(g.get('brand'))
            key=sku(g.get('attrs',{}).get('Артикул'))
            if b and key:
                self.index.setdefault(key,{}).setdefault(b,[]).append(i)

    def stage(self,rows,allowed,stamp):
        if self.errors:
            raise Invalid('previous error')
        batch={}
        missing=0
        for key,label,unit,p,s in rows:
            b=brand(label)
            if label and b not in allowed:
                raise Invalid('unexpected brand')
            options=self.index.get(key,{})
            matches=[i for k,ids in options.items() if k in allowed and (not b or b==k) for i in ids]
            if not matches:
                missing+=1
                continue
            if len(matches)!=1 or matches[0] in batch:
                raise Invalid('duplicate sku')
            i=matches[0]
            g=self.doc['goods'][i]
            if unit and norm(unit)!=norm(g.get('unit')):
                raise Invalid('unit mismatch')
            batch[i]={'price':p,'stock':s}
        if not batch:
            raise Invalid('no matches')
        updates={}
        for i,fields in batch.items():
            for field,value in fields.items():
                if value is None:
                    continue
                k=(i,field)
                old=self.pending.get(k)
                if old and stamp==old[0] and value!=old[1]:
                    raise Invalid('conflicting attachments')
                if not old or stamp>old[0]:
                    updates[k]=(stamp,value)
        self.pending.update(updates)
        self.files+=1
        self.matched+=len(batch)
        self.unknown+=missing

    def apply(self,preview=False):
        if self.errors:
            raise Invalid('batch rejected')
        counts={'price':0,'stock':0,'confirmed':0}
        for (i,field),(stamp,value) in self.pending.items():
            g=self.doc['goods'][i]
            clock=field+'At'
            if stamp<=int(g.get(clock) or 0):
                continue
            if field=='price' and value==g.get(field):
                continue
            counts[field if value!=g.get(field) else 'confirmed']+=1
            if not preview:
                g[field]=value
                g[clock]=stamp
        return counts
