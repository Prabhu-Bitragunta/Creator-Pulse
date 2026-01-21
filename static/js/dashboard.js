
let ACTIVE_CHANNEL = null;
let CHARTS = {};
let COMPARE = null;
const KPI_ICONS = {
  "Subscribers": "👥",
  "Total Views": "👁️",
  "Total Videos": "🎬",
  "Avg Video Length (min)": "⏱️",
  "Avg Engagement Rate": "🔥",
  "Avg Views / Day": "📈",
  "Est. Monthly Earnings ($)": "💰"
};
const COLORS = {
  primary: "#2563eb",
  secondary: "#14b8a6",
  accent: "#f59e0b",
  barPrimary: "#6366f1",
  barSecondary: "#34d399",
  danger: "#ef4444"
};


let USER_LOGGED_IN = false;

async function checkLogin() {
  try {
    const res = await fetch("/session");
    const user = await res.json();

    USER_LOGGED_IN = !!user?.email;
  } catch (e) {
    USER_LOGGED_IN = false;
  }
}

checkLogin();
 
let ACTIVE_LOADS = 0;

function startLoading() {
  ACTIVE_LOADS++;
  showLoader();
}

function stopLoading() {
  ACTIVE_LOADS--;
  if (ACTIVE_LOADS <= 0) {
    ACTIVE_LOADS = 0;
    hideLoader();
  }
}

/* ================= USER SESSION ================= */
async function loadUser() {
  const res = await fetch("/session");
  const user = await res.json();

  const userArea    = document.getElementById("userArea");
  const loginArea   = document.getElementById("loginArea");
  const nameSpan    = document.getElementById("username");
  const avatar      = document.getElementById("avatar");
  const welcomeName = document.getElementById("welcomeName");

  if (!user || !user.email) {
    // not logged in
    loginArea.classList.remove("d-none");
    userArea.classList.add("d-none");
    if (welcomeName) welcomeName.textContent = "";
    return;
  }

  // logged in
  userArea.classList.remove("d-none");
  loginArea.classList.add("d-none");

  if (user.picture) {
    avatar.src = user.picture;
    nameSpan.textContent = user.name || user.email;
    if (welcomeName) welcomeName.textContent = user.name || "";
  } else {
    avatar.src = "/static/default-avatar.svg";
    const email = user.email || "";
    const display = email.includes("@") ? email.split("@")[0] : email;
    nameSpan.textContent = display;
    if (welcomeName) welcomeName.textContent = display;
  }
}

loadUser();

/* ================= BEST POSTING DAY ================= */
async function drawBestPostingDay() {
  const el = document.getElementById("bestDayChart");
  if (!el) return;

  const data = await safeFetch(`/api/best-posting-day/${ACTIVE_CHANNEL}`);

  if (!data.labels || !data.labels.length) {
    el.innerHTML = `<p class="text-muted p-2">No data available</p>`;
    return;
  }

  drawPlot("bestDayChart", [{
  x: data.labels,
  y: data.values,
  type: "bar"
}], {
  title: "Best Day to Post",

  xaxis: {
    title: { text: "Weekday", font: { color: "#ffffff" } },
    showgrid: true,
    gridcolor: "rgba(250, 204, 21, 0.28)",
    zeroline: false,
    tickfont: { color: "#ffffff" }
  },

  yaxis: {
    title: { text: "Avg Views / Day", font: { color: "#ffffff" } },
    showgrid: true,
    gridcolor: "rgba(250, 204, 21, 0.28)",
    rangemode: "tozero",
    zeroline: false,
    tickfont: { color: "#ffffff" }
  }
});

}


/* ================= BEST POSTING HOUR ================= */
async function drawBestPostingHour() {
  const el = document.getElementById("bestHourChart");
  if (!el) return;

  const data = await safeFetch(`/api/best-posting-hour/${ACTIVE_CHANNEL}`);

  if (!data.labels || !data.labels.length) {
    el.innerHTML = `<p class="text-muted p-2">No data available</p>`;
    return;
  }
drawPlot("bestHourChart", [{
  x: data.labels,
  y: data.values,
  type: "bar"
}], {
  title: "Best Hour to Post",

  xaxis: {
    title: { text: "Hour (0–23)", font: { color: "#ffffff" } },
    showgrid: true,
    gridcolor: "rgba(250, 204, 21, 0.28)",
    zeroline: false,
    tickfont: { color: "#ffffff" }
  },

  yaxis: {
    title: { text: "Avg Views / Day", font: { color: "#ffffff" } },
    showgrid: true,
    gridcolor: "rgba(250, 204, 21, 0.28)",
    rangemode: "tozero",
    zeroline: false,
    tickfont: { color: "#ffffff" }
  }
});

}


/* ================= NAV — dynamic loading & AI suggestions ================= */
async function fetchNavItems() {
  try {
    const res = await fetch('/api/nav/items');
    const data = await res.json();
    const container = document.querySelector('header nav .d-flex.gap-4');
    if (!container || !data?.items) return;

    container.innerHTML = '';
    data.items.forEach(it => {
      const a = document.createElement('a');
      a.href = it.href || '#';
      a.className = 'text-decoration-none text-secondary';
      a.textContent = it.label;
      container.appendChild(a);
    });
  } catch (e) {
    console.error('Failed to load nav items', e);
  }
}

// Ask backend AI to suggest nav items (optional) — returns array of labels
async function suggestNav(query) {
  try {
    const res = await fetch('/api/nav/suggest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    const data = await res.json();
    return data.items || [];
  } catch (e) {
    console.error('Nav suggest error', e);
    return [];
  }
}

// initialize nav once on load
fetchNavItems();

/* ================= LOADER ================= */
function showLoader() {
  const loader = document.getElementById("loader");
  if (loader) loader.classList.remove("d-none");
}

function hideLoader() {
  const loader = document.getElementById("loader");
  if (loader) loader.classList.add("d-none");
}

async function safeFetch(url) {
  startLoading();

  try {
    const res = await fetch(url);
    const data = await res.json();

    // only treat it as error if error is a NON-EMPTY STRING
    if (!res.ok) {
      throw new Error(data?.error || "Request failed");
    }

    if (typeof data?.error === "string" && data.error.trim() !== "") {
      throw new Error(data.error);
    }

    return data;
  } finally {
    stopLoading();
  }
}





/* ================= HELPERS ================= */
/* 🔥 GLOBAL GRID STYLE FOR ALL PLOTLY CHARTS (EXCEPT PIE) */
function drawPlot(container, data, layout = {}) {
  const el = document.getElementById(container);

 Plotly.newPlot(
  el,
  data,
  {
    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "rgba(0,0,0,0)",

    font: { color: "#facc15" },   // GOLD text

    hovermode: "x unified",

    margin: { t: 55, r: 20, b: 45, l: 55 },

    xaxis: {
  showgrid: true,
  gridcolor: "rgba(250, 204, 21, 0.25)", 
  zeroline: false,

  tickfont: { color: "#ffffff" },     // <-- axis values
  title: { font: { color: "#ffffff" } } // <-- axis label
},

yaxis: {
  showgrid: true,
  gridcolor: "rgba(250, 204, 21, 0.25)", 
  rangemode: "tozero",
  zeroline: false,

  tickfont: { color: "#ffffff" },
  title: { font: { color: "#ffffff" } }
},


    legend: {
      orientation: "h",
      x: 0,
      y: 1.12,
      font: { color: "#facc15" },
      ...layout?.legend
    },

    ...layout
  },
  { responsive: true }
);

}

function showError(msg) {
  const box = document.getElementById("errorBox");
  if (!box) return;

  // if message is empty -> hide box and stop
  if (!msg || msg.trim() === "") {
    box.classList.add("d-none");
    return;
  }

  box.textContent = msg;
  box.classList.remove("d-none");

  setTimeout(() => {
    box.classList.add("d-none");
  }, 7000);
}


/* ================= ANALYZE ================= */
async function analyzeChannel() {
  const query = document.getElementById("channelInput").value.trim();
  if (!query) return;

  showError(""); // clear previous messages
  showLoader();

  ACTIVE_CHANNEL = query;

  document.getElementById("welcomeBox")?.classList.add("d-none");
  document.getElementById("dashboardArea")?.classList.remove("d-none");

  try {
    // 🔎 check KPIs FIRST
    await safeFetch(`/api/kpis/${ACTIVE_CHANNEL}`);

    // continue only if valid
    await loadKpis();
    await loadKpiProfile();
    showView("overview");

  } catch (err) {
    hideLoader();

    showError(
      "Channel not found. Please check ID / name / handle and try again."
    );

    // go back to welcome view
    document.getElementById("dashboardArea")?.classList.add("d-none");
    document.getElementById("welcomeBox")?.classList.remove("d-none");
  }
}
function formatNumber(n) {
  if (n === null || n === undefined) return "--";

  n = Number(n);

  if (n >= 1_000_000_000) {        // Billion
    return (n / 1_000_000_000).toFixed(2).replace(/\.0+$/, "") + "B";
  }
  if (n >= 1_000_000) {            // Million
    return (n / 1_000_000).toFixed(2).replace(/\.0+$/, "") + "M";
  }
  if (n >= 1_00_000) {             // Lakh
    return (n / 1_00_000).toFixed(2).replace(/\.0+$/, "") + "L";
  }
  if (n >= 1_000) {                // Thousand
    return (n / 1_000).toFixed(2).replace(/\.0+$/, "") + "K";
  }
  return n.toString();
}

/* ================= VIEW SWITCHER ================= */
function showView(id) {
startLoading();
document.querySelectorAll(".view").forEach(v => {
  v.classList.add("d-none");
  v.classList.remove("active-view");
  if (id === "compare") {
  const placeholder = document.getElementById("comparePlaceholder");
  if (placeholder) placeholder.style.display = "block";

  const chart = document.getElementById("compareChart");
  chart.classList.add(
    "d-flex",
    "align-items-center",
    "justify-content-center"
  );
}

});


  const view = document.getElementById(id);
view.classList.remove("d-none");

requestAnimationFrame(() => {
  view.classList.add("active-view");
});

// highlight current button only
document.querySelectorAll(".view-btn").forEach(btn => {
  btn.classList.remove("active-view-btn");
  btn.classList.remove("active-warning");
  btn.classList.remove("active-info");
});

const found = document.querySelector(`[data-view="${id}"]`);

if (found) {

  if (found.classList.contains("recs-btn")) {
    found.classList.add("active-warning");
  }

  else if (found.classList.contains("compare-btn")) {
    found.classList.add("active-info");
  }

  else {
    found.classList.add("active-view-btn");
  }
}


  if (!ACTIVE_CHANNEL && id !== "compare") return;

  switch (id) {
    case "overview":
    drawYearVsViews();
    drawSubscribersTrend();
    drawEngagementRate();
    break;

    case "growth": drawSubscribersTrend(); break;
    case "engagement": drawEngagementRate(); break;
    case "content": drawTopVideos(); break;
    case "uploads": drawMonthlyUploads(); break;
    case "daily": loadDailyPerformance(); break;
    case "correlation": drawLikesComments(); break;
    case "trends": loadTrends(); break;
    case "recs":
  loadRecommendations();

  // wait until the view becomes visible
  setTimeout(() => {
    drawBestPostingDay();
    drawBestPostingHour();
  }, 300);

  break;

    case "compare":

  // hide all result cards initially
  document.getElementById("compareTableCard")?.classList.add("d-none");
  document.getElementById("compareMirrorCard")?.classList.add("d-none");
  document.getElementById("compareGrowthCard")?.classList.add("d-none");


  const chart = document.getElementById("compareChart");
  chart.classList.add(
    "d-flex",
    "align-items-center",
    "justify-content-center"
  );
   const primaryInput = document.getElementById("primaryInput");
  if (primaryInput && ACTIVE_CHANNEL) {
    primaryInput.value = ACTIVE_CHANNEL;
  }

  break;

    case "insights":
  drawMonthlyUploads();
  drawLikesComments();
  loadTrends();
  break;

  }
  stopLoading();
}
async function connectMyChannel() {
  const msg = document.getElementById("googleMsg");
  msg.classList.add("d-none");

  const btn = document.getElementById("connectBtn");

  // use global loading system
  startLoading();

  if (btn) btn.disabled = true;

  try {
    const res = await fetch("/api/my-channel");
    const data = await res.json();

    if (data.error === "not_authenticated") {
      msg.classList.remove("d-none");
      return;
    }

    if (data.error === "no_channel") {
      msg.textContent = "No YouTube channel found on this Google account.";
      msg.classList.remove("d-none");
      return;
    }

    if (data.channel_id) {
      document.getElementById("channelInput").value = data.channel_id;

      // ⭐ DO NOT stop loader here — analysis will handle it
      await analyzeChannel();
    }

  } catch (err) {
    console.error(err);
    msg.textContent = "Something went wrong. Try again.";
    msg.classList.remove("d-none");

  } finally {
    if (btn) btn.disabled = false;

    // only stop loading if analyzeChannel did NOT continue it
    stopLoading();
  }
}async function loadKpiProfile() {
  if (!ACTIVE_CHANNEL) return;

  const profile = await safeFetch(`/api/channel/${ACTIVE_CHANNEL}`);

  const box = document.getElementById("kpiProfile");
  const name = document.getElementById("kpiChannelName");
  const avatar = document.getElementById("kpiAvatar");

  if (profile?.channel_name) {
    name.textContent = profile.channel_name;
    box.classList.remove("d-none");
  }

  if (profile?.avatar) {
    avatar.src = profile.avatar;
  }
}


/* ================= KPIs ================= */
async function loadKpis() {
  const box = document.getElementById("kpiSection");
  box.innerHTML = "";

  const data = await safeFetch(`/api/kpis/${ACTIVE_CHANNEL}`);

  if (!data || data.error) return;

  // Priority order
  const priority = [
    "Est. Monthly Earnings ($)",
    "Subscribers",
    "Total Videos"
  ];

// Convert object to array and sort
  const entries = Object.entries(data).sort(([a], [b]) => {
    const ia = priority.indexOf(a);
    const ib = priority.indexOf(b);

    if (ia === -1 && ib === -1) return 0;   // both not priority → keep order
    if (ia === -1) return 1;                // a goes after
    if (ib === -1) return -1;               // b goes after
    return ia - ib;                         // priority order
  });

  // Remove Channel Name first
const visibleEntries = entries.filter(
  ([k]) => k !== "Channel Name" && k !== "Avg Video Length (min)"
);

// Render KPIs
visibleEntries.forEach(([k, v], index) => {
  box.innerHTML += `
    <div class="col-12 col-sm-6 col-md-4 ${index === 6 ? "offset-md-4" : ""}">
      <div class="kpi-card">
        <div class="kpi-title" style="text-align: center;">
          ${KPI_ICONS[k] ?? "📊"} &nbsp; ${k}
        </div>

        <div class="kpi-value" style="text-align: center;">
          ${
            k === "Est. Monthly Earnings ($)"
              ? "$" + Number(v).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })
              : ["Subscribers", "Total Views", "Avg Views / Day"].includes(k)
              ? formatNumber(v)
              : v ?? "--"
          }
        </div>
      </div>
    </div>
  `;
});}
function drawCompareSingleMetric(chartId, title, nameA, nameB, valueA, valueB, yLabel) {
  drawPlot(
    chartId,
    [
      {
        x: [nameA, nameB],
        y: [valueA, valueB],
        type: "bar"
      }
    ],
    {
      title: title,
      xaxis: { title: "Channel" },
      yaxis: { title: yLabel }
    }
  );
}



/* ================= DECLINING vs IMPROVING ================= */
async function loadTrends() {

  const data = await safeFetch(`/api/trends/${ACTIVE_CHANNEL}`);

  const declining = document.getElementById("decliningList");
  const improving = document.getElementById("improvingList");

  declining.innerHTML = "";
  improving.innerHTML = "";

  (data.declining || []).forEach(v => {
    declining.innerHTML += `
  <li>
    <div class="video-title">${v.title}</div>
    <div class="video-meta">
      Views: ${v.views} — Engagement: ${v.engagement}%
    </div>
  </li>`;

  });

  (data.improving || []).forEach(v => {
    improving.innerHTML += `
  <li>
    <div class="video-title">${v.title}</div>
    <div class="video-meta">
      Views: ${v.views} — Engagement: ${v.engagement}%
    </div>
  </li>`;

  });
}


/* ================= LIKES VS COMMENTS ================= */
async function drawLikesComments() {

  const el = document.getElementById("correlationChart");
  if (!el) return;

  const msg = el.parentElement.querySelector(".lc-empty-msg");
  if (msg) msg.remove();

  const data = await safeFetch(`/api/likes-comments/${ACTIVE_CHANNEL}`);
  const points = data.points || [];

  if (!points.length) {
    el.parentElement.insertAdjacentHTML(
      "afterbegin",
      `<p class="text-muted lc-empty-msg p-2">
        Not enough engagement data yet.
      </p>`
    );
    return;
  }

  if (CHARTS.correlation) {
    try { CHARTS.correlation.destroy(); } catch {}
  }

  CHARTS.correlation = new Chart(el, {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Likes vs Comments",

          data: points,

          // 🎨 Same feel as overview charts
          backgroundColor: "rgba(37, 99, 235, .55)",   // soft blue glass
          borderWidth: 0,                              // <-- NO BORDER
          pointRadius: 4,
          pointHoverRadius: 7,
          pointHoverBackgroundColor: "rgba(37, 99, 235, .9)"
        }
      ]
    },

    options: {
      maintainAspectRatio: false,

      plugins: {
        legend: { display: false },
        title: {
          display: true,
          text: "Likes vs Comments Correlation",
          color: "#facc15"
        },
        tooltip: {
          callbacks: {
            label: function(ctx) {
              return `👍 ${ctx.raw.x.toLocaleString()} | 💬 ${ctx.raw.y.toLocaleString()}`;
            }
          }
        }
      },

      layout: { padding: 10 },
      backgroundColor: "#000",

      scales: {
        x: {
          title: { display: true, text: "Likes", color: "#ffffff" },
          ticks: { color: "#ffffff" },
          grid: { color: "rgba(255,255,255,.10)" }
        },
        y: {
          title: { display: true, text: "Comments", color: "#ffffff" },
          ticks: { color: "#ffffff" },
          grid: { color: "rgba(255,255,255,.10)" }
        }
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // connect button
  const btn = document.getElementById("connectBtn");
  if (btn) btn.addEventListener("click", connectMyChannel);

  // AUTO CHANNEL (landing + url support)
  const params = new URLSearchParams(window.location.search);

  let autoChannel = params.get("channel");

  if (!autoChannel) {
    autoChannel = localStorage.getItem("channel_query");
  }

  if (autoChannel) {
    const input = document.getElementById("channelInput");

    if (input) {
      input.value = autoChannel;
      localStorage.removeItem("channel_query");

      showLoader();
      document.getElementById("welcomeBox")?.classList.add("d-none");
      document.getElementById("dashboardArea")?.classList.remove("d-none");

      analyzeChannel();
    }
  }
});


/* ================= MONTHLY REPORT ================= */
async function loadMonthlyReport() {

  const val = document.getElementById("monthYear").value;
  if (!val) return;

  let [year, month] = val.split("-");

  const data = await safeFetch(
    `/api/monthly-report/${ACTIVE_CHANNEL}?year=${year}&month=${month}`
  );

  const box = document.getElementById("monthlyBox");
  box.innerHTML = "";

  if (data.empty) {
    box.innerHTML = `
      <div class="p-3 rounded bg-dark text-light border border-secondary">
        <p class="text-warning m-0">No uploads this month.</p>
      </div>
    `;
    return;
  }

  box.innerHTML = `
    <div class="p-3 rounded bg-dark text-light border border-secondary">

      <h5 class="fw-bold mb-3 text-white">📅 Monthly Performance Summary</h5>

      <div class="row mb-3">

        <div class="col-md-4 mb-2">
          <div class="p-3 rounded bg-secondary text-dark fw-bold">
            Total Videos<br>
            <span class="fs-4">${data.total_videos}</span>
          </div>
        </div>

        <div class="col-md-4 mb-2">
          <div class="p-3 rounded bg-primary text-white fw-bold">
            Total Views<br>
            <span class="fs-4">${data.total_views}</span>
          </div>
        </div>

        <div class="col-md-4 mb-2">
          <div class="p-3 rounded bg-success text-white fw-bold">
            Average Views<br>
            <span class="fs-4">${data.avg_views.toFixed(2)}</span>
          </div>
        </div>

      </div>

      <hr class="border-secondary">

      <h6 class="mt-2 text-warning fw-bold">🔥 Top Videos</h6>
      <ul style="color:white">
        ${data.top_videos
          .map(v => `<li><span class="fw-semibold">${v.title}</span> — <span class="text-info">${v.views}</span></li>`)
          .join("")}
      </ul>

      <h6 class="mt-3 text-danger fw-bold">⚠️ Underperforming</h6>
      <ul style="color:white">
        ${data.worst_videos
          .map(v => `<li><span class="fw-semibold">${v.title}</span> — <span class="text-danger">${v.views}</span></li>`)
          .join("")}
      </ul>

      <h6 class="mt-3 text-info fw-bold">💡 Highest Engagement</h6>
      <ul style="color:white">
        ${data.best_engagement
          .map(v => `<li><span class="fw-semibold">${v.title}</span> — <span class="text-success">${(v.engagement*100).toFixed(2)}%</span></li>`)
          .join("")}
      </ul>

    </div>
  `;
}

async function loadDailyPerformance() {

  const data = await safeFetch(`/api/daily-performance/${ACTIVE_CHANNEL}`);

  let dates = data.labels || [];
  let views = data.views || [];
  let change = data.change || [];

  const from = document.getElementById("fromDate").value;
  const to   = document.getElementById("toDate").value;

  let filterUsed = false;

  if (from || to) {
    filterUsed = true;

    const filteredDates = [];
    const filteredViews = [];
    const filteredChange = [];

    dates.forEach((d, i) => {
      const dt = new Date(d);

      if (from && dt < new Date(from)) return;
      if (to && dt > new Date(to)) return;

      filteredDates.push(d);
      filteredViews.push(views[i]);
      filteredChange.push(change[i]);
    });

    dates = filteredDates;
    views = filteredViews;
    change = filteredChange;
  }

  drawPlot(
    "dailyChart",
    [{
      x: dates,
      y: views,
      type: "scatter",
      name: "Views per Day",
      line: {
        shape: "spline",
        color: "#8b5cf6",
        width: 3
      },
      fill: "tozeroy",
      fillcolor: "rgba(139,92,246,0.25)"
    }],
    {
      title: "Daily Views Trend",
      xaxis: { title: "Date" },
      yaxis: { title: "Views" }
    }
  );
async function loadDailyPerformance() {

  const data = await safeFetch(`/api/daily-performance/${ACTIVE_CHANNEL}`);

  let dates = data.labels || [];
  let views  = data.views  || [];

  const from = document.getElementById("fromDate").value;
  const to   = document.getElementById("toDate").value;

  // Filter only for chart
  if (from || to) {
    const fDates = [];
    const fViews = [];

    dates.forEach((d, i) => {
      const dt = new Date(d);
      if (from && dt < new Date(from)) return;
      if (to && dt > new Date(to)) return;

      fDates.push(d);
      fViews.push(views[i]);
    });

    dates = fDates;
    views = fViews;
  }

  // Draw chart only
  drawPlot(
    "dailyChart",
    [{
      x: dates,
      y: views,
      type: "scatter",
      name: "Views per Day",
      line: {
        shape: "spline",
        color: "#10b981",     // green instead of blue
        width: 3
      },
      fill: "tozeroy",
      fillcolor: "rgba(16,185,129,0.25)"
    }],
    {
      title: "Daily Views Trend",
      xaxis: { title: "Date" },
      yaxis: { title: "Views" }
    }
  );
}
}


/* ================= OVERVIEW ================= */
async function drawYearVsViews() {

  const data = await safeFetch(`/api/year-vs-views/${ACTIVE_CHANNEL}`);

  drawPlot(
    "overviewChart",
    [
      {
  x: data.labels,
  y: data.values,
  type: "scatter",
  mode: "lines",
  fill: "tozeroy",

  line: {
    color: "#2f6bff",
    width: 3,
    shape: "spline"
  },

  fillcolor: "rgba(47,107,255,0.25)"
}

    ],
    { title: "Year vs Views" }
  );
  
}
/* ================= LOGIN OVERLAY POPUP ================= */
function openLoginOverlay(message = "Login required") {
  let overlay = document.getElementById("loginOverlay");
  if (overlay) return;

  overlay = document.createElement("div");
  overlay.id = "loginOverlay";

  overlay.style.cssText = `
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 100vw !important;
    height: 100vh !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    background: rgba(0,0,0,.65) !important;
    z-index: 999999999 !important;
    transform: none !important;
  `;

  overlay.innerHTML = `
    <div style="
      background:#111;
      color:white;
      padding:22px;
      border-radius:14px;
      max-width:380px;
      width:90%;
      border:1px solid #333;
      box-shadow:0 25px 60px rgba(0,0,0,.7);
      transform: none !important;
    ">
      <h5 style="margin:0 0 10px">🔐 Login Required</h5>
      <p style="color:#aaa">${message}</p>
      <div style="display:flex;justify-content:flex-end;gap:10px">
        <button onclick="closeLoginOverlay()"
          style="background:#444;border:none;padding:6px 14px;border-radius:8px;color:white">
          Close
        </button>
        <a href="/login"
          style="background:#3b82f6;padding:6px 14px;border-radius:8px;color:white;text-decoration:none">
          Login
        </a>
      </div>
    </div>
  `;

  // Append to <html>, not body
  document.documentElement.appendChild(overlay);
  document.documentElement.style.overflow = "hidden";
}

function closeLoginOverlay() {
  const overlay = document.getElementById("loginOverlay");
  if (overlay) overlay.remove();
  document.documentElement.style.overflow = "";
}


/* ================= GROWTH ================= */
async function drawSubscribersTrend() {

  const data = await safeFetch(`/api/growth-trend/${ACTIVE_CHANNEL}`);

  drawPlot(
    "growthChart",
    [
      {
        x: data.labels || [],
        y: data.values || [],
        type: "scatter",
        mode: "lines",
        line: { color: COLORS.secondary, width: 2.5, shape: "spline" }

      }
    ],
    { title: "Growth of Views Over Time" }
  );
}


/* ================= ENGAGEMENT ================= */
async function drawEngagementRate() {
  try {
    const data = await safeFetch(`/api/engagement/${ACTIVE_CHANNEL}`);

    console.log("engagement data:", data);

    const labels = data.labels || [];
    const values = data.values || [];

    const engagementRate = Number(data.avg_engagement || 0);

  const COLORS = {
    "High Views + Low Engagement": "#facc15",
    "Low Views + High Engagement": "#38bdf8",
    "Viral Content": "#22c55e",
    "Underperforming Content": "#ef4444"
  };

    // Show friendly message when empty
    if (!values.length || values.every(v => v === 0)) {
      document.getElementById("engagementChart").innerHTML =
        `<p class="text-muted p-3">
          Not enough engagement data yet.
        </p>`;
      return;
    }

  drawPlot(
    "engagementChart",
    [
      {
        labels,
        values,
        type: "pie",
        hole: 0.35,
        marker: { colors: labels.map(l => COLORS[l] || "#888") },
        textinfo: "label+percent",
        textposition: "outside",
        automargin: true,
        pull: 0
      }
    ],
    {
      title: "Engagement Analysis",
      showlegend: false,

      annotations: [
  {
    text: `Avg<br><b>${engagementRate.toFixed(2)}%</b>`,
    showarrow: false,
    x: 0.5,
    y: 0.51,              // move slightly down
    font: {
      size: 12,
      color: "#ffffff"    // white text
    }
  }
]

    }
  );
  } catch (err) {
    console.error("Failed to load engagement data:", err);
    const el = document.getElementById("engagementChart");
    if (el) el.innerHTML = `<p class="text-muted p-3">Unable to load engagement data.</p>`;
  }
}




/* ================= TOP VIDEOS ================= */
function extractId(raw) {
  if (!raw) return null;

  if (raw.includes("watch?v=")) return raw.split("watch?v=")[1].split("&")[0];
  if (raw.includes("/shorts/")) return raw.split("/shorts/")[1].split("?")[0];
  if (raw.includes("/embed/")) return raw.split("/embed/")[1].split("?")[0];

  return raw.trim();
}

async function drawTopVideos() {

  const wrap = document.getElementById("videoScroll");
  wrap.innerHTML = "";

  const data = await safeFetch(`/api/top-videos/${ACTIVE_CHANNEL}`);

  const titles = data.titles || [];
  const views  = data.views || [];
  const ids    = (data.video_ids || data.video_links || []).map(extractId);

  titles.forEach((t, i) => {
    const id = ids[i];

    wrap.innerHTML += `
      <a 
        href="https://www.youtube.com/watch?v=${id}"
        target="_blank"
        class="video-card"
      >

        <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg">

        <div class="meta">
          <div class="title">${t}</div>

          <div class="views">
            ${Number(views[i]).toLocaleString("en-US")} views

          </div>
        </div>

      </a>
    `;
  });
}

function playVideo(id) {
  window.open(`https://www.youtube.com/watch?v=${id}`, "_blank");
}


/* ================= UPLOADS VS VIEWS ================= */
async function drawMonthlyUploads() {

  const data = await safeFetch(`/api/monthly-uploads/${ACTIVE_CHANNEL}`);

  drawPlot(
    "uploadsChart",
    [
      {
        x: data.labels,
        y: data.uploads,
        type: "bar",
        name: "Uploads",
        marker: { color: COLORS.barPrimary }

      },
      {
        x: data.labels,
        y: data.views,
        type: "scatter",
        name: "Views",line: { color: COLORS.accent, width: 3 },
        yaxis: "y2"
      }
    ],
    {
  title: {
    text: "Uploads vs Views",
    font: { color: "#facc15" }
  },

  // LEFT grid (Uploads)
  yaxis: {
    title: {
      text: "Uploads",
      font: { color: "#ffffff" }
    },

    tickfont: { color: "#ffffff" },
    gridcolor: "rgba(250, 204, 21, 0.25)",   // softer & consistent
    zeroline: false
  },

  // RIGHT grid (Views) → disable extra bright lines
  yaxis2: {
    overlaying: "y",
    side: "right",

    title: {
      text: "Views",
      font: { color: "#ffffff" }
    },

    tickfont: { color: "#ffffff" },
    gridcolor: "rgba(250, 204, 21, 0.25)"      // <-- IMPORTANT
  }
}

 

  );
}


/* ================= RECOMMENDATIONS ================= */
/* ================= RECOMMENDATIONS ================= */
async function loadRecommendations() {

  if (!USER_LOGGED_IN) {
    openLoginOverlay("Login to see personalized YouTube recommendations");
    return;
  }

  const list = document.getElementById("recommendations");
  list.innerHTML = "";

  const data = await safeFetch(`/api/recommendations/${ACTIVE_CHANNEL}`);

  // remove duplicate lines
  const unique = [...new Set(data || [])];

  if (!unique.length) {
    list.innerHTML = `<li class="list-group-item text-muted">
      No recommendations available yet.
    </li>`;
    return;
  }

  unique.forEach(item => {
    list.innerHTML += `<li class="list-group-item">${item}</li>`;
  });
}

function compareValue(a, b) {
  if (a > b) return "A";
  if (b > a) return "B";
  return "TIE";
}
function getNumber(...values) {
  for (const v of values) {
    if (v !== undefined && v !== null) return Number(v);
  }
  return 0;
}
function renderCompareTable(data, nameA, nameB) {

  const a = data.primary;
  const b = data.secondary;

  const stats = [
    {
      label: "Subscribers",
      a: a.kpis?.["Subscribers"],
      b: b.kpis?.["Subscribers"]
    },
    {
      label: "Total Views",
      a: a.kpis?.["Total Views"],
      b: b.kpis?.["Total Views"]
    },
    {
      label: "Engagement Rate",
      a: a.engagement_distribution?.avg_engagement,
      b: b.engagement_distribution?.avg_engagement,
      suffix: "%"
    }
  ];

  const rows = stats.map(s => {

    // missing data safety
    if (s.a == null || s.b == null) {
      return `
        <tr>
          <td>${s.label}</td>
          <td>—</td>
          <td>—</td>
          <td>N/A</td>
        </tr>
      `;
    }

    const winner =
      s.a > s.b ? nameA :
      s.b > s.a ? nameB :
      "Tie";

    return `
      <tr>
        <td>${s.label}</td>
        <td class="${s.a > s.b ? "winner" : s.a < s.b ? "loser" : "tie"}">
          ${Number(s.a).toLocaleString()}${s.suffix || ""}
        </td>
        <td class="${s.b > s.a ? "winner" : s.b < s.a ? "loser" : "tie"}">
          ${Number(s.b).toLocaleString()}${s.suffix || ""}
        </td>
        <td class="winner">${winner}</td>
      </tr>
    `;
  }).join("");

  document.getElementById("compareTableWrap").innerHTML = `
    <h6 class="mb-2">Comparison Summary</h6>
    <table class="compare-table">
      <thead>
        <tr>
          <th>Metric</th>
          <th>${nameA}</th>
          <th>${nameB}</th>
          <th>Upper Hand</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}
function drawMirrorCompareChart(nameA, nameB, a, b) {

  const COLOR_A = "#3b82f6"; // Blue → Channel A
  const COLOR_B = "#ef4444"; // Red  → Channel B

  /* ---------------- Subscribers ---------------- */
  drawPlot(
    "compareSubsChart",
    [
      {
        x: [nameA, nameB],
        y: [
          a.kpis["Subscribers"] || 0,
          b.kpis["Subscribers"] || 0
        ],
        type: "bar",
        marker: { color: [COLOR_A, COLOR_B] }
      }
    ],
    {
      title: "👥 Subscribers",
      xaxis: { title: "Channel" },
      yaxis: { title: "Subscribers" }
    }
  );

  /* ---------------- Engagement ---------------- */
  drawPlot(
    "compareEngagementChart",
    [
      {
        x: [nameA, nameB],
        y: [
          a.engagement_distribution?.avg_engagement || 0,
          b.engagement_distribution?.avg_engagement || 0
        ],
        type: "bar",
        marker: { color: [COLOR_A, COLOR_B] }
      }
    ],
    {
      title: "🔥 Engagement Rate",
      xaxis: { title: "Channel" },
      yaxis: { title: "Engagement (%)" }
    }
  );

  /* ---------------- Monthly Earnings ---------------- */
  drawPlot(
    "compareEarningsChart",
    [
      {
        x: [nameA, nameB],
        y: [
          a.kpis["Est. Monthly Earnings ($)"] || 0,
          b.kpis["Est. Monthly Earnings ($)"] || 0
        ],
        type: "bar",
        marker: { color: [COLOR_A, COLOR_B] }
      }
    ],
    {
      title: "💰 Monthly Earnings",
      xaxis: { title: "Channel" },
      yaxis: { title: "USD ($)" }
    }
  );
}

/* ================= COMPARE ================= */
async function runCompare() {

  // 🔓 Show result cards when Compare is clicked
  document.getElementById("compareTableCard")?.classList.remove("d-none");
  document.getElementById("compareMirrorCard")?.classList.remove("d-none");
  document.getElementById("compareGrowthCard")?.classList.remove("d-none");



  const placeholder = document.getElementById("comparePlaceholder");
  if (placeholder) placeholder.style.display = "none";

  const chart = document.getElementById("compareChart");
  chart.classList.remove(
    "d-flex",
    "align-items-center",
    "justify-content-center"
  );

  if (!USER_LOGGED_IN) {
    openLoginOverlay("Login to compare channels");
    return;
  }

 const channelA = document.getElementById("primaryInput").value.trim();
const channelB = document.getElementById("secondaryInput").value.trim();


const data = await safeFetch(
  `/api/compare?a=${channelA}&b=${channelB}`
);


  const nameA = data.primary?.channel_name || "ChannelA";
  const nameB = data.secondary?.channel_name || "ChannelB";
drawMirrorCompareChart(
  nameA,
  nameB,
  data.primary,
  data.secondary
);

  drawPlot("compareChart", [
    {
      x: data.primary.growth_trend.labels,
      y: data.primary.growth_trend.values,
      name: nameA,
      type: "scatter",
      mode: "lines+markers",
      line: { color: "#3b82f6", width: 3 },
      marker: { size: 6 }
    },
    {
      x: data.secondary.growth_trend.labels,
      y: data.secondary.growth_trend.values,
      name: nameB,
      type: "scatter",
      mode: "lines+markers",
      line: { color: "#ef4444", width: 3 },
      marker: { size: 6 }
    }
  ], {
    title: `${nameA} vs ${nameB} — Growth Comparison`,
    hovermode: "x unified",
    margin: { t: 70, r: 20, b: 40, l: 55 },
    xaxis: { title: "Date", gridcolor: "#333" },
    yaxis: { title: "Subscribers / Growth Trend", rangemode: "tozero", gridcolor: "#333" }
  });

  renderCompareTable(data, nameA, nameB);

  setTimeout(() => {
    Plotly.Plots.resize("compareChart");
  }, 100);
}
