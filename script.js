// app.js — funcional completo
const STORAGE_KEY = "crm_v2_data";
let data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

// DOM refs
const refs = {
  fecha: document.getElementById("fecha"),
  hora: document.getElementById("hora"),
  proyecto: document.getElementById("proyecto"),
  actividad: document.getElementById("actividad"),
  valor: document.getElementById("valor"),
  probabilidad: document.getElementById("probabilidad"),
  estatusProyecto: document.getElementById("estatusProyecto"),
  statusTarea: document.getElementById("statusTarea"),
  modo: document.getElementById("modo"),
  btnAgregar: document.getElementById("btnAgregar"),
  btnLimpiar: document.getElementById("btnLimpiar"),
  btnVaciar: document.getElementById("btnVaciar"),
  btnExportXLS: document.getElementById("btnExportXLS"),
  btnExportCSV: document.getElementById("btnExportCSV"),
  tbody: document.querySelector("#tablaMain tbody"),
  filterStatus: document.getElementById("filterStatus"),
  filterModo: document.getElementById("filterModo"),
  filterEstatusProyecto: document.getElementById("filterEstatusProyecto"),
  q: document.getElementById("q"),
  kpiTotal: document.getElementById("kpiTotal"),
  kpiDone: document.getElementById("kpiDone"),
  kpiRate: document.getElementById("kpiRate"),
  kpiPipeline: document.getElementById("kpiPipeline"),
  chartStatusEl: document.getElementById("chartStatus"),
  chartPipelineEl: document.getElementById("chartPipeline")
};

// Charts instances
let chartStatus = null;
let chartPipeline = null;

// Events
refs.btnAgregar.addEventListener("click", onAdd);
refs.btnLimpiar.addEventListener("click", onClearForm);
refs.btnVaciar.addEventListener("click", onClearAll);
refs.btnExportXLS.addEventListener("click", onExportXLS);
refs.btnExportCSV.addEventListener("click", onExportCSV);
refs.filterStatus.addEventListener("change", renderTable);
refs.filterModo.addEventListener("change", renderTable);
refs.filterEstatusProyecto.addEventListener("change", renderTable);
refs.q.addEventListener("input", renderTable);

// init
renderTable();
updateAll();

// FUNCTIONS
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function onAdd() {
  const fecha = refs.fecha.value || new Date().toISOString().slice(0,10);
  const hora = refs.hora.value || "";
  const proyecto = refs.proyecto.value.trim();
  const actividad = refs.actividad.value.trim();
  const valor = parseFloat(refs.valor?.value || 0) || 0;
  const prob = parseFloat(refs.probabilidad?.value || 0) || 0;
  const estatusProyecto = refs.estatusProyecto.value;
  const status = refs.statusTarea.value;
  const modo = refs.modo.value;
  const id = Date.now() + Math.floor(Math.random()*999);

  if (!proyecto || !actividad) { alert("Completa Proyecto y Actividad"); return; }

  const pipeline = +(valor * (prob/100));

  const obj = { id, fecha, hora, proyecto, actividad, estatusProyecto, prob, valor, pipeline, tipo:"", modo, status, notas:"" };

  data.unshift(obj);
  save();
  renderTable();
  updateAll();
  onClearForm();
}

function onClearForm() {
  refs.fecha.value = "";
  refs.hora.value = "";
  refs.proyecto.value = "";
  refs.actividad.value = "";
  if (refs.valor) refs.valor.value = 0;
  refs.probabilidad.value = "50";
  refs.estatusProyecto.selectedIndex = 0;
  refs.statusTarea.selectedIndex = 0;
  refs.modo.selectedIndex = 0;
}

function onClearAll() {
  if (!confirm("Eliminar TODOS los registros?")) return;
  data = [];
  save();
  renderTable();
  updateAll();
}

function renderTable() {
  const tbody = refs.tbody;
  tbody.innerHTML = "";

  const fStatus = refs.filterStatus.value;
  const fModo = refs.filterModo.value;
  const fEstatusP = refs.filterEstatusProyecto.value;
  const q = refs.q.value.trim().toLowerCase();

  const rows = data.filter(item => {
    if (fStatus && item.status !== fStatus) return false;
    if (fModo && item.modo !== fModo) return false;
    if (fEstatusP && item.estatusProyecto !== fEstatusP) return false;
    if (q) {
      const hay = (item.proyecto + " " + item.actividad + " " + (item.notas||"")).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  rows.forEach((r, idx) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${escapeHtml(r.fecha)}</td>
      <td>${escapeHtml(r.hora)}</td>
      <td>${escapeHtml(r.proyecto)}</td>
      <td>${escapeHtml(r.actividad)}</td>

      <td>
        <select class="form-select form-select-sm sel-estatus-proy" data-id="${r.id}">
          <option ${r.estatusProyecto==="Prospecto"?"selected":""}>Prospecto</option>
          <option ${r.estatusProyecto==="En Negociación"?"selected":""}>En Negociación</option>
          <option ${r.estatusProyecto==="Ganado"?"selected":""}>Ganado</option>
          <option ${r.estatusProyecto==="Perdido"?"selected":""}>Perdido</option>
          <option ${r.estatusProyecto==="On Hold"?"selected":""}>On Hold</option>
        </select>
      </td>

      <td>
        <select class="form-select form-select-sm sel-prob" data-id="${r.id}">
          <option ${r.prob===10?"selected":""} value="10">10%</option>
          <option ${r.prob===25?"selected":""} value="25">25%</option>
          <option ${r.prob===50?"selected":""} value="50">50%</option>
          <option ${r.prob===75?"selected":""} value="75">75%</option>
          <option ${r.prob===90?"selected":""} value="90">90%</option>
          <option ${r.prob===100?"selected":""} value="100">100%</option>
        </select>
      </td>

      <td style="text-align:right">${Number(r.valor).toLocaleString('es-MX',{minimumFractionDigits:2})}</td>
      <td style="text-align:right">${Number(r.pipeline).toLocaleString('es-MX',{minimumFractionDigits:2})}</td>

      <td>${escapeHtml(r.tipo || "")}</td>

      <td>${escapeHtml(r.modo)}</td>

      <td>
        <select class="form-select form-select-sm sel-status" data-id="${r.id}">
          <option ${r.status==="To Do"?"selected":""}>To Do</option>
          <option ${r.status==="In Progress"?"selected":""}>In Progress</option>
          <option ${r.status==="Done"?"selected":""}>Done</option>
          <option ${r.status==="Blocked"?"selected":""}>Blocked</option>
        </select>
      </td>

      <td>${escapeHtml(r.notas||"")}</td>

      <td><button class="btn btn-sm btn-danger btn-delete" data-id="${r.id}"><i class="fa fa-trash"></i></button></td>
    `;

    tbody.appendChild(tr);
  });

  // attach handlers
  document.querySelectorAll(".sel-status").forEach(s => s.onchange = onChangeStatus);
  document.querySelectorAll(".sel-estatus-proy").forEach(s => s.onchange = onChangeEstatusProyecto);
  document.querySelectorAll(".sel-prob").forEach(s => s.onchange = onChangeProb);
  document.querySelectorAll(".btn-delete").forEach(b => b.onclick = onDeleteRow);
}

function onChangeStatus(e) {
  const id = Number(e.target.dataset.id);
  const v = e.target.value;
  const idx = data.findIndex(x=>x.id===id);
  if (idx>=0) { data[idx].status = v; save(); updateAll(); }
}

function onChangeEstatusProyecto(e) {
  const id = Number(e.target.dataset.id);
  const v = e.target.value;
  const idx = data.findIndex(x=>x.id===id);
  if (idx>=0) { data[idx].estatusProyecto = v; save(); renderTable(); updateAll(); }
}

function onChangeProb(e) {
  const id = Number(e.target.dataset.id);
  const v = Number(e.target.value);
  const idx = data.findIndex(x=>x.id===id);
  if (idx>=0) {
    data[idx].prob = v;
    data[idx].pipeline = +(Number(data[idx].valor) * (v/100));
    save();
    renderTable();
    updateAll();
  }
}

function onDeleteRow(e) {
  const id = Number(e.target.dataset.id);
  if (!confirm("Eliminar registro?")) return;
  data = data.filter(x=>x.id!==id);
  save();
  renderTable();
  updateAll();
}

// KPIs & charts
function updateAll() {
  updateKPIs();
  updateCharts();
}

function updateKPIs() {
  const total = data.length;
  const done = data.filter(x=>x.status==="Done").length;
  const rate = total===0?0:Math.round((done/total)*100);
  const pipeline = data.reduce((s,x)=>s + (Number(x.pipeline)||0), 0);

  refs.kpiTotal.textContent = total;
  refs.kpiDone.textContent = done;
  refs.kpiRate.textContent = rate + "%";
  refs.kpiPipeline.textContent = pipeline.toLocaleString('es-MX',{minimumFractionDigits:2});
}

function updateCharts() {
  const statuses = ["To Do","In Progress","Done","Blocked"];
  const counts = statuses.map(s => data.filter(x=>x.status===s).length);

  if (!chartStatus) {
    chartStatus = new Chart(refs.chartStatusEl.getContext("2d"), {
      type:'pie',
      data:{labels:statuses,datasets:[{data:counts, backgroundColor:['#f59e0b','#60a5fa','#16a34a','#ef4444']}]},
      options:{plugins:{legend:{position:'bottom'}}}
    });
  } else { chartStatus.data.datasets[0].data = counts; chartStatus.update(); }

  const modos = ["Oficina","Visita en Campo","Videoconferencia","Llamada Telefónica"];
  const pipelineByModo = modos.map(m => data.filter(x=>x.modo===m).reduce((s,x)=>s + (Number(x.pipeline)||0),0));

  if (!chartPipeline) {
    chartPipeline = new Chart(refs.chartPipelineEl.getContext("2d"), {
      type:'bar',
      data:{labels:modos,datasets:[{label:'Pipeline (MXN)', data:pipelineByModo, backgroundColor:'#0b6fa4'}]},
      options:{scales:{y:{beginAtZero:true}}}
    });
  } else { chartPipeline.data.datasets[0].data = pipelineByModo; chartPipeline.update(); }
}

// Export
function onExportCSV() {
  if (!data.length) { alert("No hay datos para exportar"); return; }
  const headers = ["Fecha","Hora","Proyecto","Actividad","EstatusProyecto","Prob","Valor","Pipeline","Tipo","Modo","Status","Notas"];
  const rows = data.map(r => [r.fecha,r.hora,r.proyecto,r.actividad,r.estatusProyecto,r.prob,r.valor,r.pipeline,r.tipo,r.modo,r.status,r.notas]);
  const csv = [headers, ...rows].map(r => r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
  downloadBlob(csv, `crm_data_${new Date().toISOString().slice(0,10)}.csv`, "text/csv");
}

function onExportXLS() {
  if (!data.length) { alert("No hay datos para exportar"); return; }
  const aoa = [["Fecha","Hora","Proyecto","Actividad","EstatusProyecto","Prob","Valor","Pipeline","Tipo","Modo","Status","Notas"], ...data.map(r=>[r.fecha,r.hora,r.proyecto,r.actividad,r.estatusProyecto,r.prob,r.valor,r.pipeline,r.tipo,r.modo,r.status,r.notas])];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "CRM");
  XLSX.writeFile(wb, `CRM_Agenda_${new Date().toISOString().slice(0,10)}.xlsx`);
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
}

function escapeHtml(s){ if (s===undefined||s===null) return ""; return String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

// helpers for initial load
function renderInitial() { renderTable(); updateAll(); }
renderInitial();
