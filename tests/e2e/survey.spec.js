import { test,expect } from '@playwright/test';
import fs from 'node:fs/promises';
import { recordFixture } from '../fixtures.js';
const recordsKey='nhom-163-shopee-expert-v1:submissions';
async function identify(page){await page.goto('./');await page.getByLabel('Họ và tên').fill('TS. Nguyễn Kiểm Thử');await page.getByLabel('Đơn vị công tác').fill('Đơn vị kiểm thử');await page.getByRole('button',{name:'Bắt đầu đánh giá'}).click();}
async function fillAndReview(page){await page.getByRole('button',{name:'Điền mẫu nhanh'}).click();await page.getByRole('tab',{name:/Phần 8/}).click();await page.getByRole('button',{name:'Gửi phiếu đánh giá'}).click();}
test('progress, draft restore, font bounds and incomplete submission',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await identify(page);
  await page.getByRole('radio',{name:'TT1 Phù hợp nội dung 4',exact:true}).check();await expect(page.getByTestId('progress')).toHaveText('0/35 (0%)');
  await page.getByRole('radio',{name:'TT1 Phù hợp diễn đạt 5',exact:true}).check();await expect(page.getByTestId('progress')).toHaveText('1/35 (3%)');
  await page.getByLabel('Đề xuất chỉnh sửa TT1').fill('Góp ý cần lưu');await page.getByLabel(/Ý kiến chung/).fill('Ý kiến chung phần 1');
  for(let i=0;i<5;i++)await page.getByRole('button',{name:'Tăng cỡ chữ'}).click();await expect(page.getByRole('button',{name:'Tăng cỡ chữ'})).toBeDisabled();await expect(page.locator('.evaluation-table')).toHaveCSS('font-size','20px');
  await expect(page.locator('.save-status')).toContainText('Đã lưu');await page.reload();await expect(page.getByLabel('Đề xuất chỉnh sửa TT1')).toHaveValue('Góp ý cần lưu');await expect(page.getByLabel(/Ý kiến chung/)).toHaveValue('Ý kiến chung phần 1');
  await page.getByRole('tab',{name:/Phần 8/}).click();await page.getByRole('button',{name:'Gửi phiếu đánh giá'}).click();await expect(page.getByRole('alert')).toContainText('còn thiếu 34 câu');expect(errors).toEqual([]);
});
test('confirmed submission, backups and no duplicate after reload',async({page})=>{
  let calls=0;await page.route('https://collector.example.invalid/exec',async route=>{calls++;const r=route.request().postDataJSON();expect(Object.keys(r.answers)).toHaveLength(35);expect(r.isDemo).toBe(true);await route.fulfill({json:{ok:true,id:r.id}});});
  await identify(page);await fillAndReview(page);await page.getByRole('button',{name:'Xác nhận gửi phiếu'}).click();await expect(page.getByRole('heading',{name:'Phiếu đã được tiếp nhận'})).toBeVisible();
  const download=page.waitForEvent('download');await page.getByRole('button',{name:'Tải bản sao JSON'}).click();const json=JSON.parse(await fs.readFile(await(await download).path(),'utf8'));expect(json.submissions).toHaveLength(1);
  await page.getByRole('button',{name:'Xem lại phiếu',exact:true}).click();await expect(page.getByRole('radio').first()).toBeDisabled();await expect(page.locator('.save-status')).toContainText('Đã lưu');await page.reload();await page.getByRole('button',{name:'Xem phiếu đã gửi'}).click();expect(calls).toBe(1);expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).length,recordsKey)).toBe(1);
});
test('network failure preserves data and retry uses identical record',async({page})=>{
  let fail=true,first;await page.route('https://collector.example.invalid/exec',async route=>{const r=route.request().postDataJSON();if(fail){first=r;await route.abort('failed');}else{expect(r).toEqual(first);await route.fulfill({json:{ok:true,id:r.id}});}});
  await identify(page);await fillAndReview(page);await page.getByRole('button',{name:'Xác nhận gửi phiếu'}).click();await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Chưa gửi được phiếu');expect(await page.evaluate(key=>localStorage.getItem(key),recordsKey)).toBeNull();
  await page.reload();await page.getByRole('button',{name:'Tiếp tục gửi'}).click();fail=false;await page.getByRole('button',{name:'Xác nhận gửi phiếu'}).click();await expect(page.getByRole('heading',{name:'Phiếu đã được tiếp nhận'})).toBeVisible();
});
test('admin import deduplication, statistics and BOM export',async({page})=>{
  await identify(page);await page.getByRole('button',{name:'Khu vực Quản trị'}).click();await page.getByLabel('Mật khẩu quản trị').fill('wrong');await page.getByRole('button',{name:'Đăng nhập'}).click();await expect(page.getByRole('alert')).toContainText('chưa đúng');await page.getByLabel('Mật khẩu quản trị').fill('admin123');await page.getByRole('button',{name:'Đăng nhập'}).click();
  const buffer=Buffer.from(JSON.stringify({submissions:[recordFixture('test-record-one',5,3),recordFixture('test-record-two',3,5)]}));await page.getByLabel('Nhập tệp JSON').setInputFiles({name:'records.json',mimeType:'application/json',buffer});await expect(page.getByRole('status')).toContainText('Đã nhập 2 phiếu mới');await page.getByLabel('Nhập tệp JSON').setInputFiles({name:'records.json',mimeType:'application/json',buffer});await expect(page.getByRole('status')).toContainText('bỏ qua 2 phiếu trùng');
  await page.getByRole('button',{name:'Thống kê từng câu'}).click();expect(await page.locator('.stats-table tbody tr').first().locator('td').nth(4).innerText()).toBe('50%');const download=page.waitForEvent('download');await page.getByRole('button',{name:'Xuất báo cáo Excel (.csv)'}).click();const bytes=await fs.readFile(await(await download).path());expect([...bytes.slice(0,3)]).toEqual([239,187,191]);expect(bytes.toString('utf8')).toContain('GQ4');
});
test('mobile layout',async({page})=>{await page.setViewportSize({width:390,height:844});await identify(page);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.getByRole('radio',{name:'TT1 Phù hợp nội dung 4',exact:true}).check();await page.getByRole('radio',{name:'TT1 Phù hợp diễn đạt 5',exact:true}).check();await expect(page.getByTestId('progress')).toHaveText('1/35 (3%)');await page.screenshot({path:'test-results/survey-mobile.png',fullPage:true});});
test('desktop layout',async({page})=>{await identify(page);await page.screenshot({path:'test-results/survey-desktop.png',fullPage:true});});
