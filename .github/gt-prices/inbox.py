import base64
import email.policy
import imaplib
import json
import os
import re
import ssl
import time
from datetime import datetime, timedelta, timezone
from email.parser import BytesParser
from pathlib import Path

from catalog import BRANDS, Invalid, MAX_SIZE, Plan, SITE, brand, encode, load, parse

MSK=timezone(timedelta(hours=3))
FOLDER='&'+base64.b64encode('Поставщики'.encode('utf-16be')).decode().rstrip('=').replace('/',',')+'-'
MAX_MESSAGE=20*1024**2

def config(raw):
    parsed=json.loads(raw)
    if not isinstance(parsed,dict):
        raise Invalid('sender config')
    senders={}
    for addr,names in parsed.items():
        if not re.fullmatch(r'[\w.+-]+@[\w.-]+\.[a-z]{2,}',addr.lower(),re.ASCII) or not isinstance(names,list) or not names:
            raise Invalid('sender config')
        senders[addr.lower()]={brand(n) for n in names}
        if None in senders[addr.lower()]:
            raise Invalid('sender brand')
    return senders

def sender(msg):
    if len(msg.get_all('From',[]))!=1 or len(msg['From'].addresses)!=1:
        return ''
    return msg['From'].addresses[0].addr_spec.lower()

def verified(msg,addr):
    domain=re.escape(addr.split('@')[-1])
    for raw in msg.get_all('Authentication-Results',[])[:1]:
        line=' '.join(str(raw).lower().split())
        if not re.match(r'^(?:[\w-]+\.)*yandex\.(?:net|ru|com)\s*;',line):
            continue
        for check in line.split(';')[1:]:
            if re.search(r'\bdmarc=pass\b.*\bheader\.from='+domain+r'(\s|$)',check):
                return True
            if re.search(r'\bdkim=pass\b.*\bheader\.(?:d|i)=(?:[^\s]*@)?'+domain+r'(\s|$)',check):
                return True
        return False
    return False

def attachments(msg):
    for part in msg.walk():
        name=part.get_filename() or ''
        ext=Path(name).suffix.lower()
        if ext in {'.xls','.xlsx','.json'} and not part.is_multipart():
            yield ext,part.get_payload(decode=True)

def fetch(mail,uid,what):
    status,result=mail.uid('FETCH',uid,what)
    if status!='OK':
        raise OSError()
    parts=[p for p in result if isinstance(p,tuple)]
    if len(parts)!=1 or len(parts[0])!=2:
        raise OSError()
    return parts[0]

def received(meta):
    field=re.search(rb'INTERNALDATE "([^"]+)"',meta)
    if not field:
        raise Invalid('date')
    return int(datetime.strptime(field[1].decode().strip(),'%d-%b-%Y %H:%M:%S %z').timestamp())

def inspect_mail(mail,now,senders,plan,report):
    start=now-86400
    date=datetime.fromtimestamp(start,timezone.utc)-timedelta(days=1)
    review=Plan(plan.doc)
    report.update(skipped=0,reviewed=0,review_matches=0)
    for folder in ('INBOX',FOLDER):
        if mail.select(folder,readonly=True)[0]!='OK':
            if folder==FOLDER:
                report['missing_folder']=1
                continue
            raise Invalid('folder')
        status,ids=mail.uid('SEARCH',None,'SINCE',date.strftime('%d-%b-%Y'))
        if status!='OK' or not ids:
            raise OSError()
        found=ids[0].split()
        if len(found)>1000:
            raise Invalid('too many messages')
        for uid in reversed(found):
            meta,head=fetch(mail,uid,'(INTERNALDATE RFC822.SIZE BODY.PEEK[HEADER.FIELDS (FROM AUTHENTICATION-RESULTS CONTENT-TYPE CONTENT-DISPOSITION)])')
            stamp=received(meta)
            if not start<stamp<=now:
                continue
            headers=BytesParser(policy=email.policy.default).parsebytes(head)
            if headers.get_content_maintype()=='text' and not headers.get_filename():
                continue
            addr=sender(headers)
            size=re.search(rb'RFC822.SIZE (\d+)',meta)
            if not size or int(size[1])>MAX_MESSAGE:
                report['skipped']+=1
                continue
            _,raw=fetch(mail,uid,'(BODY.PEEK[])')
            if len(raw)>MAX_MESSAGE:
                report['skipped']+=1
                continue
            msg=BytesParser(policy=email.policy.default).parsebytes(raw)
            trusted=addr in senders and sender(msg)==addr and verified(headers,addr)
            for ext,data in attachments(msg):
                report['files']+=1
                if not trusted:
                    report['unlisted' if addr not in senders else 'unverified']+=1
                    try:
                        review.stage(parse(data,ext),set(BRANDS.values()),stamp)
                    except Exception:
                        report['skipped']+=1
                    continue
                try:
                    plan.stage(parse(data,ext),senders[addr],stamp)
                except Exception:
                    plan.errors+=1
                    raise Invalid('invalid attachment') from None
    report.update(reviewed=review.files,review_matches=review.matched,review_unknown=review.unknown,
                  review_counts=review.apply(preview=True))

def scan(now,senders):
    for attempt in range(3):
        plan=Plan(load())
        report={'files':0,'unlisted':0,'unverified':0}
        try:
            with imaplib.IMAP4_SSL('imap.yandex.ru',993,ssl_context=ssl.create_default_context(),timeout=25) as mail:
                mail.login(os.environ['GT_YANDEX_USER'],os.environ['GT_YANDEX_APP_PASSWORD'])
                inspect_mail(mail,now,senders,plan,report)
            return plan,report
        except (OSError,imaplib.IMAP4.abort):
            if attempt==2:
                raise
            time.sleep(10*(attempt+1))

def run():
    if not os.getenv('GT_YANDEX_USER') or not os.getenv('GT_YANDEX_APP_PASSWORD'):
        print('Почта ещё не подключена. Проверка писем пропущена, каталог не изменён.')
        return
    senders=config(os.getenv('GT_SUPPLIERS') or '{}')
    current=datetime.now(MSK)
    scheduled=os.getenv('GITHUB_EVENT_NAME')=='schedule'
    cutoff=current.replace(hour=12,minute=0,second=0,microsecond=0) if scheduled else current
    if cutoff>current:
        raise Invalid('schedule')
    plan,report=scan(int(cutoff.timestamp()),senders)
    live=bool(senders) and (scheduled or os.getenv('GT_MODE')=='publish')
    counts=plan.apply(preview=not live)
    if live and any(counts.values()):
        SITE.write_text(encode(plan.doc),encoding='utf-8')
    print('## Прайсы поставщиков ·',cutoff.strftime('%d.%m.%Y %H:%M'),'МСК')
    print('Подготовлено к публикации' if live else 'Проверка без записи')
    if report.get('missing_folder'):
        print('::warning::Папка Поставщики недоступна. Проверены только Входящие.')
    if not senders:
        print('\nВходящие файлы от любых отправителей проверяются без публикации.')
    if not report['files']:
        print('\nНовых подходящих файлов нет. Данные сохранены.')
    print('\n| Показатель | Количество |\n| --- | ---: |')
    review_counts=report.get('review_counts',{})
    for title,value in [('Все вложения Excel и JSON',report['files']),
                        ('Пропущены по размеру, формату или без совпадений',report.get('skipped',0)),
                        ('Подходящие файлы только для просмотра',report.get('reviewed',0)),
                        ('Совпадения только для просмотра',report.get('review_matches',0)),
                        ('Изменения цен только для просмотра',review_counts.get('price',0)),
                        ('Изменения остатков только для просмотра',review_counts.get('stock',0)),
                        ('Строки из подтверждённых источников',plan.matched),
                        ('Нет в каталоге',plan.unknown+report.get('review_unknown',0)),('Изменения цен из подтверждённых источников',counts['price']),
                        ('Изменения остатков из подтверждённых источников',counts['stock']),('Подтверждения остатков',counts['confirmed']),
                        ('Вложения от новых отправителей',report['unlisted']),('Без подтверждения отправителя',report['unverified'])]:
        print('|',title,'|',value,'|')
    if report['unverified']:
        print('::warning::Для части файлов не подтверждён отправитель. Эти файлы не опубликованы.')

if __name__=='__main__':
    try:
        run()
    except Exception as e:
        if isinstance(e,Invalid):
            cause=str(e)
        elif isinstance(e,imaplib.IMAP4.error):
            cause='IMAP: проверьте пароль приложения и доступ'
        elif isinstance(e,OSError):
            cause='ошибка связи с почтой или файловой системой'
        else:
            cause='ошибка проверки данных'
        print('::error::Импорт остановлен. Витрина не обновлена.',cause)
        raise SystemExit(1)
