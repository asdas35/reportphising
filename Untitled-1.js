// =============== REGEX UPGRADE: SMART URL EXTRACTOR ===============
function extractURLs(text) {
  const entries = [];

  // 1. Regex label seperti biasa (PHISING, AMP, TUJUAN, DIRECT)
  const labeledRegex = /(URL PHISING|LINK PHISING|URL AMP|URL TUJUAN|URL DIRECT)\s*:\s*(https?:\/\/[^\s]+(?:https?:\/\/[^\s]+)?)/gi;
  let match;

  while ((match = labeledRegex.exec(text)) !== null) {
      let label = match[1];
      let url = match[2].replace(/[.,]+$/, "");

      entries.push({ type: label, url });
  }

  // 2. Regex auto-detect URL tanpa label
  const autoRegex = /(https?:\/\/[^\s]+(?:https?:\/\/[^\s]+)?)/gi;
  let rawURLs = text.match(autoRegex) || [];

  rawURLs.forEach(url => {
    url = url.replace(/[.,]+$/, "");
    // Hindari duplikasi dengan data yang sudah ada
    if (!entries.some(e => e.url === url)) {
      entries.push({ type: "UNKNOWN", url });
    }
  });

  // 3. Hapus duplikat final
  const unique = [];
  const used = new Set();

  entries.forEach(e => {
    if (!used.has(e.url)) {
      used.add(e.url);
      unique.push(e);
    }
  });

  return unique;
}

// =============== RENDER TABLE ===============
function renderTable(list) {
  const tbody = document.querySelector('#resultTable tbody');
  tbody.innerHTML = '';

  list.forEach(item => {
    let row = document.createElement('tr');
    row.innerHTML = `
      <td><span class="url-type">${item.type}</span></td>
      <td>${item.url}</td>
      <td class="btn-row">
        <button onclick="window.open('${item.url}', '_blank')">Open</button>
        <button onclick="navigator.clipboard.writeText('${item.url}')">Copy</button>
        <button onclick="report('${item.url}')">Report</button>
      </td>`;
    tbody.appendChild(row);
  });
}

// =============== REPORT ===============
function report(url){
  window.open('https://phish.report/scan?url=' + encodeURIComponent(url), '_blank');
}

// =============== EXTRACT BUTTON ===============
document.getElementById("btnExtract").addEventListener("click", () => {
  const raw = document.getElementById("inputData").value.trim();
  const list = extractURLs(raw);
  if(list.length === 0){ alert("Tidak ditemukan URL."); return; }
  renderTable(list);
});

// =============== OPEN ALL ===============
document.getElementById("openAll").onclick = () => {
  document.querySelectorAll('#resultTable tbody tr').forEach(row => {
    let url = row.children[1].innerText;
    window.open(url, '_blank');
  });
};

// =============== COPY ALL ===============
document.getElementById("copyAll").onclick = () => {
  let all = [];
  document.querySelectorAll('#resultTable tbody tr').forEach(row => {
    all.push(row.children[1].innerText);
  });
  navigator.clipboard.writeText(all.join("\n"));
  alert("Semua URL disalin!");
};

// =============== CLEAR TABLE ===============
document.getElementById("clearTable").onclick = () => {
  document.querySelector('#resultTable tbody').innerHTML = '';
};

// =============== EXPORT TXT ===============
function exportTXT() {
  let all = [];
  document.querySelectorAll('#resultTable tbody tr').forEach(row => {
    all.push(row.children[1].innerText);
  });
  const blob = new Blob([all.join("\n")], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "urls.txt";
  a.click();
}

// =============== EXPORT CSV ===============
function exportCSV() {
  let rows = [["Jenis","URL"]];
  document.querySelectorAll('#resultTable tbody tr').forEach(row => {
    rows.push([
      row.children[0].innerText,
      row.children[1].innerText
    ]);
  });

  let csv = rows.map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "urls.csv";
  a.click();
}
