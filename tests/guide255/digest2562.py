"""Check a returning reader, the important-notice acknowledgement and a failed refresh."""
from qa import *
p=page(360,760)
errors=[]
p.on("pageerror",lambda e:errors.append(str(e)))
key='manakuru-yellow:notices:v1:/'
p.add_init_script("""if (!localStorage.getItem('%s')) localStorage.setItem('%s',JSON.stringify({compactInitialized:true,dismissedIds:['retained']}))"""%(key,key))
feed=[dict(id='day-'+str(i),type='update',topic='話題'+str(i%8),title='変更'+str(i),date='2027-01-01',body='テスト用の本文') for i in range(100)]
feed+=[dict(id='urgent',type='important',date='2027-01-01',title='大切なお知らせ',body='確認用の連絡です。')]
p.route('**/announcements.json',lambda r:r.fulfill(json={'announcements':feed}))
p.route('**/announcements-featured.json',lambda r:r.fulfill(json={'announcements':[]}))
def bell():
 p.locator('#mky205 [data-a=notices]').first.click()
 p.wait_for_selector('.mky-notice-list>.mky-brief')
def read():return p.evaluate("JSON.parse(localStorage.getItem('%s')).dismissedIds"%key)
def badge():return p.locator('#mkyNoticeDesktopButton [data-mky-notice-badge]').text_content()
p.goto(origin);p.wait_for_timeout(2150)
assert badge()=='2'
bell()
assert p.locator('.mky-notice-list>.mky-brief').count()==3
assert 'retained' in read() and 'urgent' not in read() and len(read())==101
assert badge()=='1'
p.click('.mky-others>summary')
p.wait_for_selector('.mky-others .mky-brief')
assert p.locator('.mky-others .mky-brief').count()==5
p.keyboard.press('Escape')
p.reload();p.wait_for_timeout(2000)
bell();assert p.locator('.mky-important').is_visible()
p.click('.mky-ack')
assert 'urgent' in read() and badge()=='0'
p.click('[data-mode=history]');p.click('.mky-notice-history-day summary')
p.wait_for_selector('.mky-notice-history-day .mky-brief')
assert p.locator('.mky-notice-history-day .mky-brief').count()==101
p.keyboard.press('Escape')
p.route('**/announcements.json',lambda r:r.abort())
p.reload();p.wait_for_timeout(2000);bell()
assert p.locator('.mky-offline').is_visible() and badge()=='0'
assert not p.locator('.mky-important').count()
assert not errors,errors
print('100 updates, 8 topics, 3 highlights, 1 important, reload, archive and offline cache passed')
b.close();pw.stop();srv.shutdown()
