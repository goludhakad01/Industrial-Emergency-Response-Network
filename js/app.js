/* =========================================================
   Shared UI Helpers & Navigation
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");

  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });

    document.addEventListener("click", (e) => {
      if (
        sidebar.classList.contains("open") &&
        !sidebar.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        sidebar.classList.remove("open");
      }
    });
  }
});

function showToast(message) {
  let toast = document.getElementById("appToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "appToast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function getSeverityBadge(severity) {
  const map = {
    Critical: "badge-critical",
    High: "badge-high",
    Medium: "badge-medium",
    Low: "badge-low"
  };
  return `<span class="badge ${map[severity] || "badge-neutral"}">${severity}</span>`;
}

function getStatusBadge(status) {
  const map = {
    Pending: "badge-critical",
    Open: "badge-critical",
    Assigned: "badge-medium",
    Dispatched: "badge-medium",
    "In Progress": "badge-high",
    Completed: "badge-success",
    Resolved: "badge-success"
  };
  return `<span class="badge ${map[status] || "badge-neutral"}">${status}</span>`;
}

function formatTime(isoString) {
  const d = new Date(isoString);
  return d.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}
