// script.js
// Confidence = how risky the item is (higher = more risky).
// Safety = 100 - Confidence.

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(v, a = 0, b = 100) {
  return Math.max(a, Math.min(b, v));
}

function getThreatLevelFromRisk(risk) {
  // risk: 0..100 (higher = more risky)
  if (risk >= 75) return "High";
  if (risk >= 40) return "Medium";
  return "Low";
}

function getPhishyStatus(risk) {
  // threshold: >=50 -> phishy
  return risk >= 50 ? "Phishy" : "Not Phishy";
}

// Accuracy: how sure the system is about this prediction (simulated).
function simulateAccuracy(risk) {
  // For higher risk we simulate slightly lower accuracy (realistic: adversarial cases harder)
  if (risk >= 75) return clamp(randomBetween(60, 85));
  if (risk >= 40) return clamp(randomBetween(70, 90));
  return clamp(randomBetween(80, 95));
}

// ---- EMAIL CHECKER ----
function checkEmail() {
  const email = document.getElementById("emailInput").value.trim().toLowerCase();
  const resultDiv = document.getElementById("emailResult");

  if (!email) {
    resultDiv.innerHTML = "⚠️ Please enter an email ID!";
    resultDiv.style.color = "red";
    return;
  }

  // basic format check
  const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  if (!emailPattern.test(email)) {
    resultDiv.innerHTML = `
      ❌ Invalid email format! <br>
      Accuracy: 0% <br>
      Confidence (Risk): 100% <br>
      Safety: 0% <br>
      Threat Level: High <br>
      Status: Phishy
    `;
    resultDiv.style.color = "red";
    return;
  }

  // demo suspicious domain list
  const scamDomains = ["freemoney.com", "lotterywin.net", "claimprize.org", "bank-secure-login.co"];
  const domain = email.split("@")[1];

  // Determine risk: scam domains -> high risk; otherwise low-to-medium
  let risk;
  if (scamDomains.includes(domain)) {
    // strongly risky
    risk = randomBetween(65, 95);
  } else {
    // likely safe
    risk = randomBetween(5, 45);
  }

  risk = clamp(risk);
  const confidence = risk;              // as you requested: higher = riskier
  const safety = clamp(100 - risk);
  const accuracy = simulateAccuracy(risk);
  const threat = getThreatLevelFromRisk(risk);
  const phishy = getPhishyStatus(risk);

  // color result
  resultDiv.style.color = phishy === "Phishy" ? "red" : "green";

  // display nicely
  resultDiv.innerHTML = `
    📧 <strong>Email Analysis</strong><br>
    • Accuracy Level: <b>${accuracy}%</b><br>
    • Confidence (Risk %): <b>${confidence}%</b><br>
    • Safety: <b>${safety}%</b><br>
    • Threat Level: <b>${threat}</b><br>
    • Final Status: <b>${phishy}</b>
  `;
}

// ---- URL CHECKER ----
function checkURL() {
  const url = document.getElementById("urlInput").value.trim();
  const resultDiv = document.getElementById("urlResult");

  if (!url) {
    resultDiv.innerHTML = "⚠️ Please enter a website URL!";
    resultDiv.style.color = "red";
    return;
  }

  // validate URL format
  let parsed;
  try {
    parsed = new URL(url);
  } catch (e) {
    // if user forgot scheme, try adding http://
    try {
      parsed = new URL("http://" + url);
    } catch (err) {
      resultDiv.innerHTML = `
        ❌ Invalid URL format! <br>
        Accuracy: 0% <br>
        Confidence (Risk): 100% <br>
        Safety: 0% <br>
        Threat Level: High <br>
        Status: Phishy
      `;
      resultDiv.style.color = "red";
      return;
    }
  }

  let domain = parsed.hostname.replace(/^www\./, "").toLowerCase();

  // demo suspicious domain list
  const scamDomains = ["lotterywin.net", "claimprize.org", "bank-secure-login.co", "freemoney.com"];

  // Determine risk
  let risk;
  if (scamDomains.includes(domain)) {
    risk = randomBetween(65, 96);
  } else {
    // also add small heuristics: IP-hosted sites or long/odd hostnames raise risk slightly
    const isIp = /^\d+\.\d+\.\d+\.\d+$/.test(domain);
    if (isIp) {
      risk = randomBetween(45, 75);
    } else if (domain.length > 30 || domain.includes("--") || domain.split("-").length > 4) {
      risk = randomBetween(50, 80);
    } else {
      risk = randomBetween(5, 45);
    }
  }

  risk = clamp(risk);
  const confidence = risk; // higher = more risky
  const safety = clamp(100 - risk);
  const accuracy = simulateAccuracy(risk);
  const threat = getThreatLevelFromRisk(risk);
  const phishy = getPhishyStatus(risk);

  resultDiv.style.color = phishy === "Phishy" ? "red" : "green";
  resultDiv.innerHTML = `
    🌐 <strong>Website Analysis</strong><br>
    • Accuracy Level: <b>${accuracy}%</b><br>
    • Confidence (Risk %): <b>${confidence}%</b><br>
    • Safety: <b>${safety}%</b><br>
    • Threat Level: <b>${threat}</b><br>
    • Final Status: <b>${phishy}</b>
  `;
}
