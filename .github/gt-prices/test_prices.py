import copy
from contextlib import redirect_stdout
import io
import json
import os
import unittest
from unittest.mock import patch
from datetime import datetime,timezone
from email.message import EmailMessage

from catalog import BRANDS, Invalid, Plan, SITE, encode, load, openpyxl, parse
from inbox import FOLDER, config, inspect_mail, run

NOW=1800000000
ALLOWED=set(BRANDS.values())
ADDR='robot@example.org'
FILE='[{"sku":"EF126M082AY","price":5010,"stock":"10,08"}]'.encode()
def xlsx(headers, rows):
    data=io.BytesIO()
    wb=openpyxl.Workbook()
    sheet=wb.active
    sheet.title='Лист1'
    sheet.append(headers)
    for r in rows:
        sheet.append(r)
    second=wb.create_sheet('Stock')
    second.append(headers)
    second.append(['EF126M082AY',9999,1,8])
    wb.save(data)
    return data.getvalue()

def message(data=FILE,valid=True,addr=ADDR):
    msg=EmailMessage()
    msg['From']=addr
    if valid:
        msg['Authentication-Results']='mx.yandex.ru; dkim=pass header.i=@example.org'
    msg.set_content('test')
    msg.add_attachment(data,maintype='application',subtype='json',filename='Остатки.json')
    return msg.as_bytes()

class Fake:
    def __init__(self,items,folder=FOLDER):
        self.items=items
        self.folder=folder
        self.downloads=0
    def select(self,name,readonly):
        assert readonly
        self.name=name
        return 'OK',[]
    def uid(self,op,*args):
        if op=='SEARCH':
            assert args[1]=='SINCE'
            return 'OK',[b' '.join(str(i).encode() for i in range(len(self.items))) if self.name==self.folder else b'']
        uid,what=args
        assert 'BODY.PEEK' in what
        dt,body=self.items[int(uid)]
        when=datetime.fromtimestamp(dt,timezone.utc).strftime('%d-%b-%Y %H:%M:%S %z')
        if 'HEADER' in what:
            return 'OK',[(f'INTERNALDATE "{when}" RFC822.SIZE {len(body)}'.encode(),body.split(b'\n\n')[0]+b'\n\n')]
        self.downloads+=1
        return 'OK',[(b'',body)]

class Test(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.doc=load()
        cls.n=next(i for i,p in enumerate(cls.doc['goods']) if p.get('attrs',{}).get('Артикул')=='EF126M082AY')
    def setUp(self):
        self.doc={'goods':[copy.copy(g) for g in self.__class__.doc['goods']]}
        self.p=self.doc['goods'][self.n]
        self.p.update(stock=3,stockAt=NOW-100000,price=4950,priceAt=NOW-100000)
        self.plan=Plan(self.doc)
        self.r={'files':0,'unlisted':0,'unverified':0}
    def test_consistency(self):
        self.assertEqual(encode(self.__class__.doc),SITE.read_text(encoding='utf-8'))
        print('Карточек в GitHub Pages:',len(self.doc['goods']))
    def test_medana(self):
        data=xlsx(['Артикул','РРЦ','ОПТ (-40%)','На складе\nм2'],[['EF126M082AY',4999,3900,0]])
        self.plan.stage(parse(data,'.xlsx'),ALLOWED,NOW)
        self.plan.apply()
        self.assertEqual((self.p['stock'],self.p['price']),(0,4999))
    def test_no_missing_values(self):
        self.plan.stage(parse(b'[{"sku":"EF126M082AY","stock":null,"price":5000}]','.json'),ALLOWED,NOW)
        self.plan.apply()
        self.assertEqual((self.p['stock'],self.p['price'],self.p['stockAt']),(3,5000,NOW-100000))
    def test_wrong_supplier(self):
        with self.assertRaises(Invalid):
            self.plan.stage(parse(FILE,'.json'),{'NEEXY'},NOW)
    def test_invalid(self):
        for obj in [{'price':0},{'stock':-1},{'stock':True},{'stock':'='},{'wholesale':20},{'stock':'по запросу'}]:
            with self.assertRaises(Invalid):
                parse(json.dumps([dict(obj,sku='test')]).encode(),'.json')
    def test_duplicate(self):
        rows=parse(FILE,'.json')
        self.assertRaises(Invalid,self.plan.stage,rows*2,ALLOWED,NOW)
        self.assertFalse(self.plan.pending)
    def test_latest_and_replay(self):
        self.plan.stage(parse(FILE,'.json'),ALLOWED,NOW)
        self.plan.stage(parse(FILE.replace(b'5010',b'4800'),'.json'),ALLOWED,NOW-300)
        self.plan.apply()
        self.assertEqual((self.p['stock'],self.p['price']),(10.08,5010))
        self.assertFalse(any(self.plan.apply().values()))
    def test_mail(self):
        mail=Fake([(NOW-86401,message()),(NOW-10,message(valid=False)),(NOW-5,message(addr='third@example.org')),(NOW-4,message())])
        inspect_mail(mail,NOW,{ADDR:{'Медана'}},self.plan,self.r)
        self.assertEqual((self.r['files'],self.r['unverified'],self.r['unlisted']),(3,1,1))
        self.assertEqual(self.r['reviewed'],2)
        self.assertEqual(mail.downloads,3)
        self.plan.apply()
        self.assertEqual(self.p['stockAt'],NOW-4)
    def test_any_sender_inbox(self):
        mail=Fake([(NOW-60,message(valid=False,addr='new@example.net')),(NOW-20,message(b'bad'))],'INBOX')
        inspect_mail(mail,NOW,{},self.plan,self.r)
        self.assertEqual((self.r['review_matches'],self.r['skipped']),(1,1))
        self.assertEqual(self.r['review_counts'],dict(stock=1,price=1,confirmed=0))
        self.assertFalse(self.plan.pending)
        self.assertEqual((self.p['price'],self.p['stock']),(4950,3))
    def test_unknown_sender_cannot_override(self):
        mail=Fake([(NOW-40,message()),(NOW-20,message(FILE.replace(b'5010',b'99'),addr='another@example.org'))])
        inspect_mail(mail,NOW,{ADDR:ALLOWED},self.plan,self.r)
        self.assertEqual(self.r['review_matches'],1)
        self.plan.apply()
        self.assertEqual(self.p['price'],5010)
    def test_arbitrary_excel_name(self):
        msg=EmailMessage()
        msg['From']='any@example.com'
        data=xlsx(['Артикул','Остатки'],[['EF126M082AY',0]])
        msg.add_attachment(data,maintype='application',subtype='octet-stream',filename='001.xlsx')
        inspect_mail(Fake([(NOW-4,msg.as_bytes())],'INBOX'),NOW,{},self.plan,self.r)
        self.assertEqual(self.r['review_counts']['stock'],1)
        self.assertEqual(self.p['stock'],3)
    def test_malformed_cancels_batch(self):
        mail=Fake([(NOW-50,message(b'broken')),(NOW-10,message())])
        with self.assertRaises(Invalid):
            inspect_mail(mail,NOW,{ADDR:ALLOWED},self.plan,self.r)
        self.assertRaises(Invalid,self.plan.apply)
        self.assertEqual(self.p['price'],4950)
    def test_renewal(self):
        self.plan.stage(parse(FILE.replace(b'10,08',b'3'),'.json'),ALLOWED,NOW)
        self.assertEqual(self.plan.apply()['confirmed'],1)
        self.assertEqual(self.p['stockAt'],NOW)
    def test_other_brands(self):
        for b in ['Hi Wood','NEEXY']:
            g=next(g for g in self.doc['goods'] if g['brand']==b)
            sheet=xlsx(['Проозводитель','Артикул','РРЦ'],[[b,g['attrs']['Артикул'],101]])
            self.plan.stage(parse(sheet,'.xlsx'),{b},NOW)
            self.plan.apply()
            self.assertEqual(g['price'],101)
    def test_no_email(self):
        inspect_mail(Fake([]),NOW,{},self.plan,self.r)
        self.assertFalse(any(self.plan.apply().values()))
    def test_allowlist(self):
        self.assertEqual(config('{"robot@example.org":["Medana","NEEXY"]}'),{ADDR:{'Медана','NEEXY'}})
        self.assertRaises(Invalid,config,'{"*":["Medana"]}')

    def test_preview_never_publishes(self):
        for mode,listed in [('preview',True),('publish',False),('publish',True)]:
            doc=load()
            plan=Plan(doc)
            stamp=max(int(doc['goods'][self.n].get('stockAt') or 0),NOW)+1
            plan.stage(parse(FILE,'.json'),ALLOWED,stamp)
            senders=json.dumps({ADDR:['Medana']}) if listed else ''
            env=dict(GT_YANDEX_USER='example',GT_YANDEX_APP_PASSWORD='example',
                     GT_MODE=mode,GITHUB_EVENT_NAME='workflow_dispatch',GT_SUPPLIERS=senders)
            with patch.dict(os.environ,env),patch('inbox.scan',return_value=(plan,self.r)), \
                 patch('pathlib.Path.write_text') as publish,redirect_stdout(io.StringIO()):
                run()
                self.assertEqual(publish.called,listed and mode=='publish')

    def test_attached_excel(self):
        msg=EmailMessage()
        msg['From']=ADDR
        msg['Authentication-Results']='mx.yandex.ru; dmarc=pass header.from=example.org'
        data=xlsx(['Артикул','РРЦ','ОПТ (-40%)','На складе\nм2'],[['EF126M082AY',4950,2970,354.24]])
        msg.add_attachment(data,maintype='application',subtype='octet-stream',filename='МЕДАНА Прайс+остатки.xlsx')
        inspect_mail(Fake([(NOW-2,msg.as_bytes())]),NOW,{ADDR:ALLOWED},self.plan,self.r)
        self.plan.apply()
        self.assertEqual(self.p['stock'],354.24)
        self.assertEqual(self.p['price'],4950)

    def test_conflicting_reports(self):
        self.plan.stage(parse(FILE,'.json'),ALLOWED,NOW)
        self.assertRaises(Invalid,self.plan.stage,parse(FILE.replace(b'5010',b'4000'),'.json'),ALLOWED,NOW)

    def test_conflicting_auth(self):
        raw=message().replace(b'Authentication-Results:',b'Authentication-Results: mx.yandex.ru; dkim=fail\nAuthentication-Results:')
        inspect_mail(Fake([(NOW-2,raw)]),NOW,{ADDR:ALLOWED},self.plan,self.r)
        self.assertEqual(self.r['unverified'],1)
        self.assertFalse(self.plan.pending)

if __name__=='__main__':
    unittest.main()
