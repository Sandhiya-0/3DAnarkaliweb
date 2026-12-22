const http = require('http');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEBUG_PORT = 9889;

async function run() {
  const chrome = spawn(CHROME_PATH, [
    `--remote-debugging-port=${DEBUG_PORT}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--user-data-dir=' + path.join(process.env.TEMP, 'ch_test_' + Date.now())
  ]);

  let tabs = null;
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 200));
    try {
      tabs = await new Promise((resolve, reject) => {
        http.get(`http://127.0.0.1:${DEBUG_PORT}/json/list`, res => {
          let data = '';
          res.on('data', chunk => data += chunk);
          res.on('end', () => resolve(JSON.parse(data)));
        }).on('error', reject);
      });
      if (tabs && tabs.length > 0) break;
    } catch (e) {}
  }

  const tab = tabs.find(t => t.type === 'page') || tabs[0];
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  let id = 1;
  const map = new Map();
  const consoleLogs = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.consoleAPICalled') {
      const text = m.params.args.map(a => a.value || a.description || JSON.stringify(a)).join(' ');
      consoleLogs.push(`[${m.params.type}] ${text}`);
    }
    if (m.method === 'Runtime.exceptionThrown') {
      consoleLogs.push(`[EXCEPTION] ${JSON.stringify(m.params.exceptionDetails)}`);
    }
    if (m.id && map.has(m.id)) {
      map.get(m.id)(m.result);
      map.delete(m.id);
    }
  };
  await new Promise(r => ws.onopen = r);

  function send(method, params = {}) {
    return new Promise(r => {
      const msgId = id++;
      map.set(msgId, r);
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://localhost:5173/' });
  await new Promise(r => setTimeout(r, 2200));

  // Scroll to Act 3 Dressing Room
  await send('Runtime.evaluate', {
    expression: `(() => {
      const hero = document.getElementById('hero');
      const dist = hero.offsetHeight - window.innerHeight;
      window.scrollTo({ top: dist * 0.88, behavior: 'instant' });
      window.dispatchEvent(new Event('scroll'));
    })()`
  });
  await new Promise(r => setTimeout(r, 1200));

  // Screenshot 1: Default pink dress
  const shot1 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('scratch/room_test_pink.png', Buffer.from(shot1.data, 'base64'));
  console.log('Saved scratch/room_test_pink.png');

  // Click Sapphire dress on wall rack
  await send('Runtime.evaluate', {
    expression: `(() => {
      const item = document.querySelector('.rack-garment-item[data-dress-id="sapphire"]');
      if (item) item.click();
    })()`
  });
  await new Promise(r => setTimeout(r, 1600));

  // Screenshot 2: Sapphire dress
  const shot2 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('scratch/room_test_sapphire.png', Buffer.from(shot2.data, 'base64'));
  console.log('Saved scratch/room_test_sapphire.png');

  // Drag dress to rotate 360 view
  await send('Runtime.evaluate', {
    expression: `(() => {
      if (window.wardrobe3d) {
        window.wardrobe3d.spinDress360();
      }
    })()`
  });
  await new Promise(r => setTimeout(r, 700));

  const shot3 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('scratch/room_test_rotating.png', Buffer.from(shot3.data, 'base64'));
  console.log('Saved scratch/room_test_rotating.png');

  console.log('Console Logs during test:', consoleLogs);

  ws.close();
  chrome.kill();
  process.exit(0);
}

run().catch(console.error);
