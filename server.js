const WebSocket = require('ws');

let Kinect2;
let mockMode = false;
try {
  Kinect2 = require('kinect2');
} catch (e) {
  console.log('[MOCK MODE] kinect2 not found - broadcasting simulated skeleton data.\n');
  mockMode = true;
}

const PORT = 8080;
const wss = new WebSocket.Server({ port: PORT });

console.log(`Kinect Bridge running on ws://localhost:${PORT}`);
console.log('Open your game in a browser and it will connect automatically.\n');

function broadcast(data) {
  const msg = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) client.send(msg);
  });
}

wss.on('connection', (ws) => {
  console.log('Game connected!');
  ws.on('close', () => console.log('Game disconnected.'));
});

// ── JOINT INDEX MAP (kinect2 uses numeric jointType keys) ─────────────────────
const JOINT_NAMES = {
  0: 'spineBase', 1: 'spineMid', 2: 'neck', 3: 'head',
  4: 'shoulderLeft', 5: 'elbowLeft', 6: 'wristLeft', 7: 'handLeft',
  8: 'shoulderRight', 9: 'elbowRight', 10: 'wristRight', 11: 'handRight',
  12: 'hipLeft', 13: 'kneeLeft', 14: 'ankleLeft', 15: 'footLeft',
  16: 'hipRight', 17: 'kneeRight', 18: 'ankleRight', 19: 'footRight',
  20: 'spineShoulder', 21: 'handTipLeft', 22: 'thumbLeft',
  23: 'handTipRight', 24: 'thumbRight',
};

// Project Kinect camera-space (meters) to normalized 0-1 screen coords.
// Kinect v2 FOV: ~70 degrees horizontal, ~60 degrees vertical
const H_FOV = 70 * (Math.PI / 180);
const V_FOV = 60 * (Math.PI / 180);

function camToScreen(cx, cy, cz) {
  if (!cz || cz <= 0) return { x: 0.5, y: 0.5 };
  // Mirror X so player sees themselves like a mirror
  const x = 0.5 + (cx / cz) / Math.tan(H_FOV / 2) * 0.5;
  // Invert Y: cameraY positive = up, screen Y 0 = top
  const y = 0.5 - (cy / cz) / Math.tan(V_FOV / 2) * 0.5;
  return { x, y };
}

// ── REAL KINECT MODE ──────────────────────────────────────────────────────────
if (!mockMode) {
  const kinect = new Kinect2();

  if (kinect.open()) {
    console.log('Kinect sensor opened successfully.');

    kinect.on('bodyFrame', (bodyFrame) => {
      const bodies = bodyFrame.bodies
        .filter(b => b.tracked)
        .map(b => {
          const joints = {};
          for (const joint of Object.values(b.joints)) {
            const name = JOINT_NAMES[joint.jointType] ?? `joint_${joint.jointType}`;
            const { x, y } = camToScreen(joint.cameraX, joint.cameraY, joint.cameraZ);
            joints[name] = {
              x,
              y,
              z: joint.cameraZ,
              tracked: joint.trackingState >= 1,
            };
          }
          return { id: b.trackingId, joints };
        });

      if (bodies.length > 0) {
        broadcast({ type: 'bodies', bodies });
      }
    });

    kinect.openBodyReader();
  } else {
    console.error('Failed to open Kinect sensor. Is it plugged in and SDK installed?');
    process.exit(1);
  }
}

// ── MOCK MODE ─────────────────────────────────────────────────────────────────
if (mockMode) {
  let t = 0;
  setInterval(() => {
    t += 0.04;
    const lhX = 0.25 + Math.sin(t * 0.9) * 0.2;
    const lhY = 0.45 + Math.cos(t * 1.1) * 0.25;
    const rhX = 0.75 + Math.sin(t * 1.2 + 1) * 0.2;
    const rhY = 0.45 + Math.cos(t * 0.8 + 0.5) * 0.25;
    broadcast({
      type: 'bodies', bodies: [{
        id: 1,
        joints: {
          handLeft:  { x: lhX, y: lhY, z: 1.5, tracked: true },
          handRight: { x: rhX, y: rhY, z: 1.5, tracked: true },
          wristLeft:  { x: lhX + 0.02, y: lhY + 0.05, z: 1.5, tracked: true },
          wristRight: { x: rhX - 0.02, y: rhY + 0.05, z: 1.5, tracked: true },
        }
      }]
    });
  }, 33);
}