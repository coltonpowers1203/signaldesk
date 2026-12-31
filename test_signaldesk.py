from pathlib import Path
from playwright.sync_api import sync_playwright
import os, json
root=Path(__file__).parent
path=root/('SignalDesk.html' if (root/'SignalDesk.html').exists() else 'index.html')
with sync_playwright() as p:
    options={'headless':True,'args':['--no-sandbox']}
    if os.environ.get('CHROMIUM_PATH'): options['executable_path']=os.environ['CHROMIUM_PATH']
    browser=p.chromium.launch(**options)
    context=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True)
    page=context.new_page()
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(path.as_uri())
    page.get_by_role('heading',name='Campaign command center').wait_for()
    assert page.locator('.metric-value').all_text_contents()==['6','1','4','2'], page.locator('.metric-value').all_text_contents()
    page.screenshot(path=str(root/'desktop.png'),full_page=True)
    page.locator('.nav').get_by_role('button',name='Target companies').click()
    assert page.locator('.table tbody tr').count()==6
    page.locator('#targetSearch').fill('Northstar')
    assert page.locator('.table tbody tr').count()==1
    page.locator('#targetSearch').fill('')
    page.locator('#stageFilter').select_option('Engaged')
    assert page.locator('.table tbody tr').count()==1
    page.locator('#stageFilter').select_option('all')
    page.locator('.table tbody tr').filter(has_text='Northstar Health').get_by_role('button',name='Open').click()
    page.get_by_role('dialog').get_by_text('Northstar Health',exact=True).first.wait_for()
    page.locator('#detailStage').select_option('Qualified')
    assert page.locator('#detailStage').input_value()=='Qualified'
    page.get_by_role('button',name='Draft outreach').click()
    assert 'Northstar Health' in page.locator('#draftOutput').input_value()
    page.get_by_role('button',name='Cold call outline').click()
    assert 'Permission-based opener' in page.locator('#draftOutput').input_value()
    page.locator('.nav').get_by_role('button',name='Sales lab').click()
    page.get_by_text('I understand. What works well today, and where do you still spend time manually?',exact=True).click()
    assert page.get_by_text('Strong response').is_visible()
    page.get_by_role('button',name='Next scenario').click()
    page.get_by_text('I’ll keep calling until you have time.',exact=True).click()
    assert page.get_by_text('Consider a more consultative response').is_visible()
    page.screenshot(path=str(root/'lab.png'),full_page=True)
    page.get_by_role('button',name='My career pipeline').click()
    assert page.locator('.metric-value').all_text_contents()==['0','0','0','0']
    page.get_by_role('button',name='Add target').first.click()
    page.locator('[name=company]').fill('Test Security Co')
    page.locator('[name=industry]').fill('Cybersecurity')
    page.locator('[name=contact]').fill('Example Recruiter')
    page.locator('[name=role]').fill('SDR')
    page.locator('[name=website]').fill('https://example.com/job')
    page.locator('[name=score]').fill('84')
    page.locator('[name=stage]').select_option('Applied')
    page.locator('[name=pain]').fill('A strong fit for technical sales.')
    page.locator('[name=next]').fill('2026-12-31')
    page.locator('[name=action]').fill('Follow up')
    page.get_by_role('button',name='Save target').click()
    assert page.locator('.metric-value').all_text_contents()[0]=='1'
    page.locator('.table tbody tr').filter(has_text='Test Security Co').get_by_role('button',name='Open').click()
    page.get_by_role('button',name='Log activity').click()
    page.locator('[name=type]').select_option('Email')
    page.locator('[name=note]').fill('Drafted and sent a manually reviewed email.')
    page.locator('[name=stage]').select_option('Outreach sent')
    page.get_by_role('button',name='Log activity',exact=True).click()
    assert page.get_by_text('Drafted and sent a manually reviewed email.').is_visible()
    page.get_by_role('button',name='Close').click()
    page.reload()
    assert page.locator('#modechip').inner_text()=='Career · Local only'
    assert page.locator('.metric-value').all_text_contents()[0]=='1'
    assert page.locator('.metric-value').all_text_contents()[2]=='1'
    page.locator('.nav').get_by_role('button',name='Pipeline').click()
    assert page.locator('.kanban[data-stage="Outreach sent"] .kanban-card').count()==1
    page.locator('.kanban[data-stage="Outreach sent"] .kanban-card').drag_to(page.locator('.kanban[data-stage="Responded"]'))
    assert page.locator('.kanban[data-stage="Responded"] .kanban-card').count()==1
    page.locator('.nav').get_by_role('button',name='Data & settings').click()
    with page.expect_download() as dl2:
        page.get_by_role('button',name='Download backup').click()
    backup=Path(dl2.value.path())
    assert json.loads(backup.read_text())['targets'][0]['company']=='Test Security Co'
    with page.expect_download() as dl3:
        page.get_by_role('button',name='Download CSV').click()
    assert 'Test Security Co' in Path(dl3.value.path()).read_text(encoding='utf-8-sig')
    page.get_by_role('button',name='Clear career data').click()
    page.locator('#confirmAction').click()
    page.locator('#importFile').set_input_files(str(backup))
    page.locator('#confirmAction').click()
    page.locator('.nav').get_by_role('button',name='Overview').click()
    assert page.locator('.metric-value').all_text_contents()[0]=='1'
    page.get_by_role('button',name='Recruiter demo').click()
    assert page.locator('.metric-value').all_text_contents()[0]=='6'
    page.set_viewport_size({'width':390,'height':844})
    page.screenshot(path=str(root/'mobile.png'),full_page=True)
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'page has horizontal overflow'
    assert not errors, errors
    print('PASS: demo data, filters, edits, outreach, objection feedback, career CRUD, persistence, pipeline drag, backup/restore, CSV and mobile layout')
    browser.close()
