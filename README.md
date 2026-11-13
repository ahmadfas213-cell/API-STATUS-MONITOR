# API Status Monitor

A small dashboard for keeping an eye on API endpoints. Add an endpoint and the page displays its current status and response-time information.

## Features
- Add API name and endpoint URL.
- View total, online, and offline endpoint counts.
- See endpoint status and response-time details.
- Manage the list of monitored services from the dashboard.

## Run locally

~~~bash
git clone https://github.com/ahmadfas213-cell/API-STATUS-MONITOR.git
cd API-STATUS-MONITOR
~~~

Open index.html in a browser or use a local static server.

## Stack
HTML, CSS, and JavaScript.

Monitoring behavior depends on browser network access and the endpoint's CORS policy. An endpoint that blocks browser requests may not be testable directly from this client-side version.
