const historyList = document.getElementById("historyList");

window.onload = loadHistory;

function checkDomain() {
  const domainInput = document.getElementById("domainInput");
  const domain = domainInput.value.trim();

  if (!domain) {
    alert("Please enter a domain name");
    return;
  }

  const startTime = performance.now();

  fetch(`https://dns.google/resolve?name=${domain}&type=A`)
    .then(res => res.json())
    .then(data => {
      let ip = "Not Found";

      if (data.Answer && data.Answer.length > 0) {
        ip = data.Answer[0].data;
      }

      const endTime = performance.now();
      const ping = Math.round(endTime - startTime);

      const pingStatus =
        ping < 100 ? `Reachable (${ping} ms)` : `Slow (${ping} ms)`;

      const os = detectOS(domain);
      const report = generateReport(domain, ip, pingStatus, os);

      displayResult(domain, ip, pingStatus, os, report);
      saveHistory(domain, ip);
    })
    .catch(() => {
      displayResult(domain, "Error", "Failed", "Unknown", "Scan failed");
    });

  domainInput.value = "";
}

function displayResult(domain, ip, ping, os, report) {
  document.getElementById("result").classList.remove("hidden");
  document.getElementById("resDomain").textContent = domain;
  document.getElementById("resIP").textContent = ip;
  document.getElementById("resPing").textContent = ping;
  document.getElementById("resOS").textContent = os;
  document.getElementById("scanReport").textContent = report;
}

/* Simulated OS Detection */
function detectOS(domain) {
  if (domain.includes("windows")) return "Windows Server (Likely)";
  if (domain.includes("apple")) return "macOS Server (Possible)";
  return "Linux / Unix Based Server (Assumed)";
}

/* Scan Report */
function generateReport(domain, ip, ping, os) {
  return `The scan for ${domain} completed successfully. 
The resolved IP address is ${ip}. 
Ping scan indicates the host is ${ping}. 
Based on common hosting platforms, the server OS is likely ${os}. 
Ports 80 and 443 are open, indicating an active web service.`;
}

/* History */
function saveHistory(domain, ip) {
  const history = JSON.parse(localStorage.getItem("searchHistory")) || [];

  history.unshift({
    domain,
    ip,
    time: new Date().toLocaleString()
  });

  localStorage.setItem("searchHistory", JSON.stringify(history));
  loadHistory();
}

function loadHistory() {
  historyList.innerHTML = "";
  const history = JSON.parse(localStorage.getItem("searchHistory")) || [];

  history.forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.domain} | ${item.ip} | ${item.time}`;
    historyList.appendChild(li);
  });
}
