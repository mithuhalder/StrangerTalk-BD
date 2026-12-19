# StrangerTalk

A small anonymous one-to-one random text-chat starter built with Node.js, Express and Socket.IO.

## Run locally
1. Install Node.js 18 or newer.
2. Open a terminal in this folder.
3. Run `npm install`
4. Run `npm start`
5. Visit `http://localhost:3000` in two different browser tabs/devices to test matching.

## Deploy
Deploy this folder to a Node.js hosting provider that supports long-lived WebSocket connections (for example, Render, Railway, or a VPS). Set the start command to `npm start`. The host will provide the public HTTPS URL.

## Important before public launch
This is a starter project, not a fully moderated production service. It currently supports random text matching and basic report/leave actions. Reports are only counted in server memory; they are not reviewed or persisted. Add persistent moderation, rate limits, abuse prevention, privacy policy, age safeguards, and operational monitoring before opening it to the public. Do not promise complete anonymity: hosting providers can still process connection metadata. Use HTTPS in production. Never collect sensitive personal information.
