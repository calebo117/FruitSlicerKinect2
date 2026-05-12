# FruitSlicerKinect2
A basic AI assisted demo of a fruit slicer. Learning how the kinect api handles tracking and creating fun stuff for my kids. MADE WITH CLAUDE AI FREE

# Kinect Fruit Ninja — Setup Guide

## Step 1: Install Node.js
1. Go to https://nodejs.org and download the **LTS** version
2. Run the installer (keep all defaults)
3. Restart your PC after installation

## Step 2: Install Kinect for Windows SDK 2.0
1. Go to https://www.microsoft.com/en-us/download/details.aspx?id=44561
2. Download and install **KinectSDK-v2.0-1409-Setup.exe**
3. Plug in your Kinect via the USB adapter
4. Open **Kinect Studio** (installed with SDK) to verify your sensor is working

## Step 3: Set up the bridge server
Open a Command Prompt or PowerShell in this folder and run:

```
npm install
npm install kinect2 --build-from-source
```

> Note: kinect2 requires the Kinect SDK to be installed first.
> If kinect2 fails to build, the server will still run in MOCK MODE
> using simulated hand data so you can test the game.

## Step 4: Start the bridge
```
npm start
```

You should see: `Kinect Bridge running on ws://localhost:8080`

## Step 5: Open the game
Double-click **fruit-ninja.html** to open it in your browser.
The status indicator at the bottom will show "Kinect connected" in green.

---

## Troubleshooting

**"kinect2 failed to build"**
Make sure the Kinect SDK 2.0 is installed and you're running as Administrator.
The server will fall back to MOCK MODE automatically.

**"Kinect connected" but nothing happens**
Make sure you're standing 1.5–3m from the Kinect sensor and fully visible.

**Lag / jitter**
This is normal for USB 2.0. Try a USB 3.0 port for smoother tracking.

---

## Games in this pack
- `fruit-ninja.html` — slice fruit with your hands (current)
- More games coming soon!
