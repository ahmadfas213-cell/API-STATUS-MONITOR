const apiForm = document.getElementById("apiForm");

const apiNameInput = document.getElementById("apiName");
const apiUrlInput = document.getElementById("apiUrl");

const apiList = document.getElementById("apiList");
const emptyState = document.getElementById("emptyState");

const totalApis = document.getElementById("totalApis");
const onlineApis = document.getElementById("onlineApis");
const offlineApis = document.getElementById("offlineApis");
const averageResponse = document.getElementById("averageResponse");

const checkAllButton = document.getElementById("checkAll");
const clearHistoryButton = document.getElementById("clearHistory");
const historyList = document.getElementById("historyList");

let monitors = JSON.parse(
    localStorage.getItem("apiMonitors") || "[]"
);

let history = JSON.parse(
    localStorage.getItem("apiMonitorHistory") || "[]"
);


apiForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = apiNameInput.value.trim();
    const url = apiUrlInput.value.trim();

    if (!name || !url) {
        return;
    }

    const alreadyExists = monitors.some(
        function (monitor) {
            return monitor.url === url;
        }
    );

    if (alreadyExists) {
        alert("Endpoint ini sudah dimonitor.");
        return;
    }

    const monitor = {
        id: Date.now(),
        name: name,
        url: url,
        status: "unknown",
        statusCode: null,
        responseTime: null,
        lastChecked: null
    };

    monitors.push(monitor);

    saveMonitors();

    renderMonitors();

    apiNameInput.value = "";
    apiUrlInput.value = "";

    checkMonitor(monitor.id);
});


checkAllButton.addEventListener(
    "click",
    checkAllMonitors
);


clearHistoryButton.addEventListener(
    "click",
    function () {

        history = [];

        saveHistory();

        renderHistory();

    }
);


function saveMonitors() {

    localStorage.setItem(
        "apiMonitors",
        JSON.stringify(monitors)
    );

}


function saveHistory() {

    localStorage.setItem(
        "apiMonitorHistory",
        JSON.stringify(history)
    );

}


function renderMonitors() {

    apiList.innerHTML = "";

    if (!monitors.length) {

        emptyState.style.display = "block";

    } else {

        emptyState.style.display = "none";

    }

    monitors.forEach(
        function (monitor) {

            const card =
                document.createElement("div");

            card.className = "api-card";

            card.innerHTML = `
                <div class="api-top">

                    <div class="api-info">

                        <h3 class="api-name">
                            ${escapeHTML(monitor.name)}
                        </h3>

                        <p class="api-url">
                            ${escapeHTML(monitor.url)}
                        </p>

                    </div>

                    <div class="api-status ${getStatusClass(monitor.status)}">

                        <span>
                            ${getStatusDot(monitor.status)}
                        </span>

                        ${getStatusText(monitor.status)}

                    </div>

                </div>

                <div class="api-details">

                    <div class="api-detail">
                        <span>STATUS CODE</span>
                        <strong>
                            ${monitor.statusCode || "--"}
                        </strong>
                    </div>

                    <div class="api-detail">
                        <span>RESPONSE TIME</span>
                        <strong>
                            ${
                                monitor.responseTime !== null
                                    ? monitor.responseTime + " ms"
                                    : "--"
                            }
                        </strong>
                    </div>

                    <div class="api-detail">
                        <span>LAST CHECK</span>
                        <strong>
                            ${
                                monitor.lastChecked
                                    ? formatTime(monitor.lastChecked)
                                    : "--"
                            }
                        </strong>
                    </div>

                    <div class="api-detail">
                        <span>HEALTH</span>
                        <strong>
                            ${getHealthText(monitor)}
                        </strong>
                    </div>

                </div>

                <div class="api-actions">

                    <button
                        class="small-button"
                        onclick="checkMonitor(${monitor.id})"
                    >
                        Check Now
                    </button>

                    <button
                        class="small-button delete-button"
                        onclick="deleteMonitor(${monitor.id})"
                    >
                        Remove
                    </button>

                </div>
            `;

            apiList.appendChild(card);

        }
    );

    updateMetrics();

}


async function checkMonitor(id) {

    const monitor =
        monitors.find(
            function (item) {
                return item.id === id;
            }
        );

    if (!monitor) {
        return;
    }

    monitor.status = "checking";

    renderMonitors();

    const startTime = performance.now();

    try {

        const response =
            await fetch(
                monitor.url,
                {
                    method: "GET",
                    cache: "no-store"
                }
            );

        const endTime = performance.now();

        const responseTime =
            Math.round(
                endTime - startTime
            );

        monitor.statusCode =
            response.status;

        monitor.responseTime =
            responseTime;

        monitor.status =
            response.ok
                ? "online"
                : "offline";

        monitor.lastChecked =
            new Date().toISOString();

        addHistory(
            monitor,
            responseTime
        );

    } catch (error) {

        const endTime = performance.now();

        const responseTime =
            Math.round(
                endTime - startTime
            );

        monitor.status =
            "offline";

        monitor.statusCode =
            null;

        monitor.responseTime =
            responseTime;

        monitor.lastChecked =
            new Date().toISOString();

        addHistory(
            monitor,
            responseTime
        );

    }

    saveMonitors();

    renderMonitors();

}


async function checkAllMonitors() {

    if (!monitors.length) {
        return;
    }

    checkAllButton.disabled = true;

    checkAllButton.textContent =
        "Checking...";

    await Promise.all(
        monitors.map(
            function (monitor) {
                return checkMonitor(
                    monitor.id
                );
            }
        )
    );

    checkAllButton.disabled = false;

    checkAllButton.textContent =
        "Check All";

}


function deleteMonitor(id) {

    monitors =
        monitors.filter(
            function (monitor) {
                return monitor.id !== id;
            }
        );

    saveMonitors();

    renderMonitors();

}


function addHistory(
    monitor,
    responseTime
) {

    history.unshift({

        id: Date.now(),

        name: monitor.name,

        status: monitor.status,

        statusCode: monitor.statusCode,

        responseTime: responseTime,

        timestamp:
            new Date().toISOString()

    });

    history =
        history.slice(0, 30);

    saveHistory();

    renderHistory();

}


function renderHistory() {

    if (!history.length) {

        historyList.innerHTML =
            `
            <div class="history-empty">
                Belum ada aktivitas.
            </div>
            `;

        return;
    }

    historyList.innerHTML = "";

    history.forEach(
        function (item) {

            const element =
                document.createElement("div");

            element.className =
                "history-item";

            element.innerHTML = `

                <div
                    class="history-indicator ${
                        item.status === "online"
                            ? "online"
                            : "offline"
                    }"
                ></div>

                <div class="history-main">

                    <strong>
                        ${escapeHTML(item.name)}
                    </strong>

                    <span>
                        ${formatDateTime(item.timestamp)}
                    </span>

                </div>

                <div class="history-result">

                    ${
                        item.status === "online"
                            ? `${item.statusCode} · ${item.responseTime} ms`
                            : "Offline"
                    }

                </div>

            `;

            historyList.appendChild(element);

        }
    );

}


function updateMetrics() {

    totalApis.textContent =
        monitors.length;

    const online =
        monitors.filter(
            function (monitor) {
                return monitor.status === "online";
            }
        ).length;

    const offline =
        monitors.filter(
            function (monitor) {
                return monitor.status === "offline";
            }
        ).length;

    onlineApis.textContent =
        online;

    offlineApis.textContent =
        offline;

    const responseTimes =
        monitors
            .filter(
                function (monitor) {
                    return monitor.responseTime !== null;
                }
            )
            .map(
                function (monitor) {
                    return monitor.responseTime;
                }
            );

    if (!responseTimes.length) {

        averageResponse.textContent =
            "0 ms";

        return;
    }

    const average =
        Math.round(
            responseTimes.reduce(
                function (total, value) {
                    return total + value;
                },
                0
            ) / responseTimes.length
        );

    averageResponse.textContent =
        average + " ms";

}


function getStatusClass(status) {

    if (status === "online") {
        return "status-online";
    }

    if (status === "offline") {
        return "status-offline";
    }

    return "status-checking";

}


function getStatusText(status) {

    if (status === "online") {
        return "ONLINE";
    }

    if (status === "offline") {
        return "OFFLINE";
    }

    if (status === "checking") {
        return "CHECKING";
    }

    return "NOT CHECKED";

}


function getStatusDot(status) {

    if (status === "online") {
        return "●";
    }

    if (status === "offline") {
        return "●";
    }

    return "○";

}


function getHealthText(monitor) {

    if (monitor.status === "online") {

        if (monitor.responseTime < 300) {
            return "Excellent";
        }

        if (monitor.responseTime < 800) {
            return "Good";
        }

        if (monitor.responseTime < 1500) {
            return "Slow";
        }

        return "Very Slow";
    }

    if (monitor.status === "offline") {
        return "Unavailable";
    }

    return "--";

}


function formatTime(timestamp) {

    const date =
        new Date(timestamp);

    return date.toLocaleTimeString(
        "id-ID",
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    );

}


function formatDateTime(timestamp) {

    const date =
        new Date(timestamp);

    return date.toLocaleString(
        "id-ID",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }
    );

}


function escapeHTML(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


renderMonitors();

renderHistory();