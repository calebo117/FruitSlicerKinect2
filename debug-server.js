const WebSocket = require('ws');
const Kinect2 = require('kinect2');

const PORT = 8081; // different port so it doesn't clash with main server
const wss = new WebSocket.Server({ port: PORT });
const kinect = new Kinect2();

console.log('=== Kinect Debug Tool ===');
console.log(`Open debug.html in your browser (it connects to ws://localhost:${PORT})\n`);

if (!kinect.open()) {
  console.error('Failed to open Kinect. Is it plugged in and SDK installed?');
  process.exit(1);
}

let dumped = false;
kinect.on('bodyFrame', (bodyFrame) => {
  const tracked = bodyFrame.bodies.filter(b => b.tracked);
  if (tracked.length === 0) return;

  const body = tracked[0];

  // Dump the raw structure ONCE so we can see exactly what keys exist
  if (!dumped) {
    dumped = true;
    console.log('\n=== RAW BODY STRUCTURE (first frame) ===');
    console.log('body keys:', Object.keys(body));
    console.log('joints type:', typeof body.joints);
    if (body.joints) {
      const jointKeys = Object.keys(body.joints);
      console.log('joint keys (first 5):', jointKeys.slice(0, 5));
      const firstKey = jointKeys[0];
      console.log(`joints["${firstKey}"] =`, JSON.stringify(body.joints[firstKey], null, 2));
    }
    console.log('\nFull body JSON (truncated):');
    const raw = JSON.stringify(body, null, 2);
    console.log(raw.slice(0, 2000));
    console.log('... (truncated)\n');
  }

  // Try every likely hand key name
  const handKeys = ['handLeft', 'hand_left', 'HandLeft', 7, '7', 'JointType_HandLeft'];
  for (const k of handKeys) {
    const j = body.joints?.[k];
    if (j !== undefined) {
      console.log(`Found hand using key "${k}":`, JSON.stringify(j));
      break;
    }
  }
});

kinect.openBodyReader();