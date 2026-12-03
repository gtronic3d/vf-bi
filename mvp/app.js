(function () {
  const STORAGE_KEY = "vf_bi_mvp_data_v1";

  const state = {
    data: loadData(),
    view: "owner",
    selectedProjectId: null,
    clientProjectId: null,
    activeSpecialist: null,
    search: "",
    statusFilter: "Todas",
    clientSearch: ""
  };

  state.clientProjectId = state.data.projects[0]?.id || null;
  state.activeSpecialist = getSpecialistProfiles()[0]?.key || "";

  const appEl = document.getElementById("app");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalForm = document.getElementById("modalForm");

  function loadData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return structuredClone(window.VF_BI_DEFAULT_DATA);
  }

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
    } catch (_) {}
  }

  function resetData() {
    state.data = structuredClone(window.VF_BI_DEFAULT_DATA);
    saveData();
    state.selectedProjectId = null;
    state.clientProjectId = state.data.projects[0]?.id || null;
    render();
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDatePt(iso) {
    if (!iso) return "-";
    const parts = iso.split("-");
    if (parts.length !== 3) return iso;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function computeMetrics(projects) {
    let totalSpecialties = 0;
    let totalMaterials = 0;
    const specialistsSet = new Set();
    const statusCounts = { "Em curso": 0, "Concluída": 0, "Em garantia": 0 };
    const specialtyMaterialCounts = {};

    for (const p of projects) {
      statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
      for (const s of p.specialties) {
        totalSpecialties += 1;
        if (s.specialist?.name) specialistsSet.add(s.specialist.name);
        const count = s.materials.length;
        totalMaterials += count;
        specialtyMaterialCounts[s.name] = (specialtyMaterialCounts[s.name] || 0) + count;
      }
    }

    return {
      totalProjects: projects.length,
      activeProjects: statusCounts["Em curso"] || 0,
      totalSpecialties,
      totalSpecialists: specialistsSet.size,
      totalMaterials,
      statusCounts,
      specialtyMaterialCounts
    };
  }

  function matchesQuery(project, q) {
    if (!q) return true;
    const term = q.toLowerCase();
    if (
      project.name.toLowerCase().includes(term) ||
      project.location.toLowerCase().includes(term) ||
      project.clientName.toLowerCase().includes(term)
    ) {
      return true;
    }
    return project.specialties.some((s) => {
      if (
        s.name.toLowerCase().includes(term) ||
        s.specialist.name.toLowerCase().includes(term) ||
        s.specialist.company.toLowerCase().includes(term)
      ) {
        return true;
      }
      return s.materials.some(
        (m) =>
          m.type.toLowerCase().includes(term) ||
          m.reference.toLowerCase().includes(term) ||
          m.specs.toLowerCase().includes(term)
      );
    });
  }

  function renderBars(entries, total) {
    const max = Math.max(1, ...entries.map(([, v]) => v));
    return entries
      .map(([label, val]) => {
        const pct = Math.round((val / max) * 100);
        return `
          <div class="bar-row">
            <span class="bar-label" title="${esc(label)}">${esc(label)}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
            <span class="bar-count">${val}</span>
          </div>
        `;
      })
      .join("");
  }

  function getSpecialistProfiles() {
    const map = new Map();
    for (const p of state.data.projects) {
      for (const s of p.specialties) {
        if (!s.specialist?.name) continue;
        const key = `${s.name}::${s.specialist.name}`;
        if (!map.has(key)) {
          map.set(key, { key, specialty: s.name, name: s.specialist.name, label: `${s.name} · ${s.specialist.name}` });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label, "pt"));
  }

  function getVisibleProjects(isSpecialist) {
    if (!isSpecialist) return state.data.projects;
    const [specName, personName] = (state.activeSpecialist || "").split("::");
    return state.data.projects
      .map((p) => ({
        ...p,
        specialties: p.specialties.filter((s) => s.name === specName && s.specialist.name === personName)
      }))
      .filter((p) => p.specialties.length > 0);
  }

  function renderDashboard(isSpecialist) {
    const profiles = getSpecialistProfiles();
    if (isSpecialist && !profiles.some((pr) => pr.key === state.activeSpecialist)) {
      state.activeSpecialist = profiles[0]?.key || "";
    }
    const activeProfile = profiles.find((pr) => pr.key === state.activeSpecialist);
    const projects = getVisibleProjects(isSpecialist);
    const m = computeMetrics(projects);
    const filtered = projects.filter((p) => {
      const statusOk = state.statusFilter === "Todas" || p.status === state.statusFilter;
      return statusOk && matchesQuery(p, state.search.trim());
    });

    const statusEntries = Object.entries(m.statusCounts);
    const specEntries = Object.entries(m.specialtyMaterialCounts).sort((a, b) => b[1] - a[1]);

    appEl.innerHTML = `
      <div class="section-head">
        <div>
          <h1 class="section-title">${isSpecialist && activeProfile ? `${esc(activeProfile.specialty)} · ${esc(activeProfile.name)}` : "BI das Obras"}</h1>
          <p class="section-subtitle">${
            isSpecialist
              ? "Apenas as obras e registos da sua especialidade, com edição de contacto e materiais."
              : "Visão consolidada por obra, especialidade, especialista e materiais aplicados."
          }</p>
        </div>
        <div class="actions-row">
          ${
            isSpecialist
              ? `<select id="activeSpecialistSelect" class="client-select" aria-label="Selecionar especialidade e especialista">
                  ${profiles
                    .map((pr) => `<option value="${esc(pr.key)}" ${state.activeSpecialist === pr.key ? "selected" : ""}>${esc(pr.label)}</option>`)
                    .join("")}
                </select>`
              : `<button type="button" class="btn" id="btnResetDemo">Repor dados demo</button>
                 <button type="button" class="btn btn-primary" id="btnNewProject">+ Nova obra</button>`
          }
        </div>
      </div>

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${isSpecialist ? "As minhas obras" : "Obras registadas"}</div>
          <div class="kpi-value">${m.totalProjects}</div>
          <div class="kpi-meta">${m.activeProjects} em curso</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Especialidades</div>
          <div class="kpi-value">${m.totalSpecialties}</div>
          <div class="kpi-meta">${isSpecialist ? "Sob sua responsabilidade" : "Registos técnicos por obra"}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Especialistas</div>
          <div class="kpi-value">${m.totalSpecialists}</div>
          <div class="kpi-meta">Com contacto direto</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Materiais aplicados</div>
          <div class="kpi-value">${m.totalMaterials}</div>
          <div class="kpi-meta">Com referência e ficha</div>
        </div>
      </section>

      <section class="bi-charts-grid">
        <div class="panel">
          <div class="panel-title">Obras por estado</div>
          <div class="bar-list">${renderBars(statusEntries, m.totalProjects)}</div>
        </div>
        <div class="panel">
          <div class="panel-title">Materiais registados por especialidade</div>
          <div class="bar-list">${specEntries.length ? renderBars(specEntries, m.totalMaterials) : '<p class="section-subtitle">Sem registos.</p>'}</div>
        </div>
      </section>

      <div class="toolbar">
        <div class="search-box">
          <input id="ownerSearch" type="search" class="search-input" placeholder="Pesquisar obra, especialidade, material ou referência..." value="${esc(state.search)}">
        </div>
        <div class="filter-chips">
          ${["Todas", "Em curso", "Concluída", "Em garantia"]
            .map(
              (st) =>
                `<button type="button" class="chip ${state.statusFilter === st ? "active" : ""}" data-status="${esc(st)}">${esc(st)}</button>`
            )
            .join("")}
        </div>
      </div>

      ${
        filtered.length
          ? `<section class="projects-grid">
              ${filtered
                .map((p) => {
                  const matCount = p.specialties.reduce((acc, s) => acc + s.materials.length, 0);
                  return `
                    <article class="project-card" data-open-project="${esc(p.id)}">
                      <div>
                        <div class="project-card-top">
                          <h2 class="project-name">${esc(p.name)}</h2>
                          <span class="badge ${p.status === "Em curso" ? "badge-dark" : ""}">${esc(p.status)}</span>
                        </div>
                        <div class="project-meta">${esc(p.location)} · ${esc(p.clientName)} · ${formatDatePt(p.workDate)}</div>
                      </div>
                      <div class="project-stats">
                        <span><strong>${p.specialties.length}</strong> ${p.specialties.length === 1 ? "especialidade" : "especialidades"}</span>
                        <span><strong>${matCount}</strong> materiais</span>
                      </div>
                    </article>
                  `;
                })
                .join("")}
            </section>`
          : `<div class="empty-state">Nenhuma obra encontrada para os critérios selecionados.</div>`
      }
    `;

    if (isSpecialist) {
      document.getElementById("activeSpecialistSelect")?.addEventListener("change", (e) => {
        state.activeSpecialist = e.target.value;
        state.selectedProjectId = null;
        render();
      });
    } else {
      document.getElementById("btnResetDemo").addEventListener("click", resetData);
      document.getElementById("btnNewProject").addEventListener("click", openNewProjectModal);
    }

    document.getElementById("ownerSearch").addEventListener("input", (e) => {
      state.search = e.target.value;
      render();
      const input = document.getElementById("ownerSearch");
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    });

    appEl.querySelectorAll("[data-status]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.statusFilter = btn.dataset.status;
        render();
      });
    });

    appEl.querySelectorAll("[data-open-project]").forEach((card) => {
      card.addEventListener("click", () => {
        state.selectedProjectId = card.dataset.openProject;
        render();
      });
    });
  }

  function renderSpecialtyCard(spec, projectId, canEdit, projectLabel = "") {
    return `
      <article class="specialty-card">
        <div class="specialty-head">
          <div>
            <div class="specialty-name">${esc(spec.name)}</div>
            ${projectLabel ? `<div class="spec-card-sub">${esc(projectLabel)}</div>` : ""}
            <div class="specialist-info">
              <span>Especialista: <strong>${esc(spec.specialist.name)}</strong> (${esc(spec.specialist.company)})</span>
              <a href="tel:${esc(spec.specialist.phone)}">${esc(spec.specialist.phone)}</a>
              <a href="mailto:${esc(spec.specialist.email)}">${esc(spec.specialist.email)}</a>
            </div>
          </div>
          ${
            canEdit
              ? `<div class="actions-row">
                  <button type="button" class="btn btn-sm" data-edit-specialist="${esc(spec.id)}" data-project="${esc(projectId)}">Editar contacto</button>
                  <button type="button" class="btn btn-sm btn-primary" data-add-material="${esc(spec.id)}" data-project="${esc(projectId)}">+ Material</button>
                </div>`
              : ""
          }
        </div>
        ${
          spec.materials.length
            ? `<table class="materials-table">
                <thead>
                  <tr>
                    <th>Tipo</th>
                    <th>Referência</th>
                    <th>Características</th>
                    <th>Qtd.</th>
                    ${canEdit ? "<th>Ações</th>" : ""}
                  </tr>
                </thead>
                <tbody>
                  ${spec.materials
                    .map(
                      (mat, idx) => `
                    <tr>
                      <td data-label="Tipo"><strong>${esc(mat.type)}</strong></td>
                      <td data-label="Referência"><span class="ref-code">${esc(mat.reference)}</span></td>
                      <td data-label="Características">${esc(mat.specs)}</td>
                      <td data-label="Qtd.">${esc(mat.quantity)}</td>
                      ${
                        canEdit
                          ? `<td data-label="Ações"><button type="button" class="btn btn-sm" data-edit-material="${idx}" data-spec="${esc(spec.id)}" data-project="${esc(projectId)}">Editar</button></td>`
                          : ""
                      }
                    </tr>
                  `
                    )
                    .join("")}
                </tbody>
              </table>`
            : `<div style="padding:14px 18px;font-size:13px;color:var(--text-muted);">Sem materiais registados nesta especialidade.</div>`
        }
      </article>
    `;
  }

  function bindSpecialtyEditActions() {
    appEl.querySelectorAll("[data-add-material]").forEach((btn) => {
      btn.addEventListener("click", () => openMaterialModal(btn.dataset.project, btn.dataset.addMaterial, null));
    });
    appEl.querySelectorAll("[data-edit-material]").forEach((btn) => {
      btn.addEventListener("click", () =>
        openMaterialModal(btn.dataset.project, btn.dataset.spec, Number(btn.dataset.editMaterial))
      );
    });
    appEl.querySelectorAll("[data-edit-specialist]").forEach((btn) => {
      btn.addEventListener("click", () => openEditSpecialistModal(btn.dataset.project, btn.dataset.editSpecialist));
    });
  }

  function renderProjectDetail(project, isSpecialist) {
    const mgr = state.data.manager;
    appEl.innerHTML = `
      <div class="section-head">
        <div class="actions-row">
          <button type="button" class="btn" id="btnBackList">← Voltar ${isSpecialist ? "às minhas obras" : "ao BI das Obras"}</button>
        </div>
        ${
          isSpecialist
            ? ""
            : `<div class="actions-row">
                 <button type="button" class="btn" id="btnPreviewClient">Ver como Cliente da Obra</button>
                 <button type="button" class="btn btn-primary" id="btnAddSpecialty">+ Especialidade</button>
               </div>`
        }
      </div>

      <section class="detail-header">
        <div>
          <span class="badge ${project.status === "Em curso" ? "badge-dark" : ""}">${esc(project.status)}</span>
          <h1 class="section-title" style="margin-top:8px;">${esc(project.name)}</h1>
          <div class="detail-meta-grid">
            <div>
              <div class="meta-item-label">Localização</div>
              <div class="meta-item-value">${esc(project.location)}</div>
            </div>
            <div>
              <div class="meta-item-label">Cliente da Obra</div>
              <div class="meta-item-value">${esc(project.clientName)}</div>
            </div>
            <div>
              <div class="meta-item-label">Data da Obra</div>
              <div class="meta-item-value">${formatDatePt(project.workDate)}</div>
            </div>
          </div>
        </div>

        <div class="manager-box">
          <div class="manager-box-title">${esc(mgr.role)}</div>
          <div class="manager-box-name">${esc(mgr.name)}</div>
          <div class="manager-box-links">
            <a href="tel:${esc(mgr.phone)}">${esc(mgr.phone)}</a>
            <a href="mailto:${esc(mgr.email)}">${esc(mgr.email)}</a>
          </div>
        </div>
      </section>

      <section class="specialties-list">
        ${
          project.specialties.length
            ? project.specialties.map((s) => renderSpecialtyCard(s, project.id, true)).join("")
            : `<div class="empty-state">Sem especialidades registadas nesta obra. Adicione a primeira especialidade.</div>`
        }
      </section>
    `;

    document.getElementById("btnBackList").addEventListener("click", () => {
      state.selectedProjectId = null;
      render();
    });

    if (!isSpecialist) {
      document.getElementById("btnPreviewClient").addEventListener("click", () => {
        state.clientProjectId = project.id;
        setView("client");
      });
      document.getElementById("btnAddSpecialty").addEventListener("click", () => openNewSpecialtyModal(project.id));
    }
    bindSpecialtyEditActions();
  }

  function renderClientView() {
    const projects = state.data.projects;
    const project = projects.find((p) => p.id === state.clientProjectId) || projects[0];
    if (!project) {
      appEl.innerHTML = `<div class="empty-state">Sem obras disponíveis.</div>`;
      return;
    }

    const mgr = state.data.manager;
    const term = state.clientSearch.trim().toLowerCase();
    const specs = project.specialties.filter((s) => {
      if (!term) return true;
      if (s.name.toLowerCase().includes(term) || s.specialist.name.toLowerCase().includes(term)) return true;
      return s.materials.some(
        (m) =>
          m.type.toLowerCase().includes(term) ||
          m.reference.toLowerCase().includes(term) ||
          m.specs.toLowerCase().includes(term)
      );
    });

    appEl.innerHTML = `
      <div class="section-head">
        <div>
          <h1 class="section-title">Ficha Técnica da Obra</h1>
          <p class="section-subtitle">Consulte os materiais instalados, especialidades e contactos para suporte.</p>
        </div>
        <div>
          <select id="clientProjectSelect" class="client-select" aria-label="Selecionar obra">
            ${projects
              .map((p) => `<option value="${esc(p.id)}" ${p.id === project.id ? "selected" : ""}>${esc(p.name)} (${esc(p.location)})</option>`)
              .join("")}
          </select>
        </div>
      </div>

      <section class="client-banner">
        <div>
          <span class="badge">${esc(project.status)}</span>
          <h2 style="font-size:20px;font-weight:600;margin-top:8px;">${esc(project.name)}</h2>
          <div class="detail-meta-grid">
            <div>
              <div class="meta-item-label">Localização</div>
              <div class="meta-item-value">${esc(project.location)}</div>
            </div>
            <div>
              <div class="meta-item-label">Data da Obra</div>
              <div class="meta-item-value">${formatDatePt(project.workDate)}</div>
            </div>
          </div>
        </div>

        <div class="manager-box">
          <div class="manager-box-title">Representante Principal · Gerente VF</div>
          <div class="manager-box-name">${esc(mgr.name)}</div>
          <div class="manager-box-links">
            <a href="tel:${esc(mgr.phone)}">${esc(mgr.phone)}</a>
            <a href="mailto:${esc(mgr.email)}">${esc(mgr.email)}</a>
          </div>
        </div>
      </section>

      <div class="toolbar">
        <div class="search-box">
          <input id="clientSearchInput" type="search" class="search-input" placeholder="Procurar equipamento, material ou especialidade (ex: disjuntor, torneira)..." value="${esc(state.clientSearch)}">
        </div>
      </div>

      <section class="specialties-list">
        ${
          specs.length
            ? specs.map((s) => renderSpecialtyCard(s, project.id, false)).join("")
            : `<div class="empty-state">Sem resultados para "${esc(state.clientSearch)}".</div>`
        }
      </section>
    `;

    document.getElementById("clientProjectSelect").addEventListener("change", (e) => {
      state.clientProjectId = e.target.value;
      render();
    });

    document.getElementById("clientSearchInput").addEventListener("input", (e) => {
      state.clientSearch = e.target.value;
      render();
      const input = document.getElementById("clientSearchInput");
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    });
  }

  function openModal(title, fieldsHtml, onSubmit) {
    modalTitle.textContent = title;
    modalForm.innerHTML = `
      ${fieldsHtml}
      <div class="modal-actions">
        <button type="button" class="btn" id="modalCancel">Cancelar</button>
        <button type="submit" class="btn btn-primary">Guardar</button>
      </div>
    `;
    modalBackdrop.classList.add("open");
    document.getElementById("modalCancel").addEventListener("click", closeModal);
    modalForm.onsubmit = (e) => {
      e.preventDefault();
      onSubmit(new FormData(modalForm));
      closeModal();
    };
  }

  function closeModal() {
    modalBackdrop.classList.remove("open");
    modalForm.onsubmit = null;
  }

  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  function openNewProjectModal() {
    openModal(
      "Nova Obra",
      `
        <div class="form-field"><label>Nome da obra</label><input name="name" required placeholder="Ex: Moradia Matosinhos Sul"></div>
        <div class="form-field"><label>Localização</label><input name="location" required placeholder="Ex: Matosinhos"></div>
        <div class="form-field"><label>Cliente da obra</label><input name="clientName" required placeholder="Ex: Família Santos"></div>
        <div class="form-field"><label>Data da obra</label><input name="workDate" type="date" required value="2026-12-02"></div>
        <div class="form-field">
          <label>Estado</label>
          <select name="status">
            <option value="Em curso">Em curso</option>
            <option value="Concluída">Concluída</option>
            <option value="Em garantia">Em garantia</option>
          </select>
        </div>
      `,
      (fd) => {
        const id = "obra-" + Date.now();
        state.data.projects.unshift({
          id,
          name: fd.get("name").trim(),
          location: fd.get("location").trim(),
          clientName: fd.get("clientName").trim(),
          workDate: fd.get("workDate"),
          status: fd.get("status"),
          specialties: []
        });
        saveData();
        state.selectedProjectId = id;
        render();
      }
    );
  }

  function openNewSpecialtyModal(projectId) {
    openModal(
      "Adicionar Especialidade",
      `
        <div class="form-field"><label>Especialidade</label><input name="name" required placeholder="Ex: Domótica, Serralharia, Impermeabilização"></div>
        <div class="form-field"><label>Nome do especialista</label><input name="specName" required placeholder="Ex: Pedro Sousa"></div>
        <div class="form-field"><label>Empresa / Equipa</label><input name="company" required placeholder="Ex: Sousa Instalações"></div>
        <div class="form-field"><label>Telefone</label><input name="phone" required placeholder="+351 910 000 000"></div>
        <div class="form-field"><label>E-mail</label><input name="email" type="email" required placeholder="contacto@exemplo.pt"></div>
      `,
      (fd) => {
        const project = state.data.projects.find((p) => p.id === projectId);
        if (!project) return;
        project.specialties.push({
          id: "esp-" + Date.now(),
          name: fd.get("name").trim(),
          specialist: {
            name: fd.get("specName").trim(),
            company: fd.get("company").trim(),
            phone: fd.get("phone").trim(),
            email: fd.get("email").trim()
          },
          materials: []
        });
        saveData();
        render();
      }
    );
  }

  function openEditSpecialistModal(projectId, specId) {
    const project = state.data.projects.find((p) => p.id === projectId);
    const spec = project?.specialties.find((s) => s.id === specId);
    if (!spec) return;
    openModal(
      `Editar Contacto - ${spec.name}`,
      `
        <div class="form-field"><label>Nome do especialista</label><input name="specName" required value="${esc(spec.specialist.name)}"></div>
        <div class="form-field"><label>Empresa / Equipa</label><input name="company" required value="${esc(spec.specialist.company)}"></div>
        <div class="form-field"><label>Telefone</label><input name="phone" required value="${esc(spec.specialist.phone)}"></div>
        <div class="form-field"><label>E-mail</label><input name="email" type="email" required value="${esc(spec.specialist.email)}"></div>
      `,
      (fd) => {
        spec.specialist.name = fd.get("specName").trim();
        spec.specialist.company = fd.get("company").trim();
        spec.specialist.phone = fd.get("phone").trim();
        spec.specialist.email = fd.get("email").trim();
        saveData();
        render();
      }
    );
  }

  function openMaterialModal(projectId, specId, editIndex) {
    const project = state.data.projects.find((p) => p.id === projectId);
    const spec = project?.specialties.find((s) => s.id === specId);
    if (!spec) return;
    const isEdit = editIndex !== null && editIndex >= 0 && spec.materials[editIndex];
    const current = isEdit ? spec.materials[editIndex] : { type: "", reference: "", specs: "", quantity: "" };
    openModal(
      isEdit ? "Editar Material Aplicado" : "Registar Material Aplicado",
      `
        <div class="form-field"><label>Tipo de material</label><input name="type" required value="${esc(current.type)}" placeholder="Ex: Quadro Elétrico, Tubagem, Torneira"></div>
        <div class="form-field"><label>Referência</label><input name="reference" required value="${esc(current.reference)}" placeholder="Ex: Schneider R9H13402"></div>
        <div class="form-field"><label>Características</label><input name="specs" required value="${esc(current.specs)}" placeholder="Ex: 24 módulos, IP40, branco"></div>
        <div class="form-field"><label>Quantidade</label><input name="quantity" required value="${esc(current.quantity)}" placeholder="Ex: 2 un"></div>
      `,
      (fd) => {
        const entry = {
          type: fd.get("type").trim(),
          reference: fd.get("reference").trim(),
          specs: fd.get("specs").trim(),
          quantity: fd.get("quantity").trim()
        };
        if (isEdit) {
          spec.materials[editIndex] = entry;
        } else {
          spec.materials.push(entry);
        }
        saveData();
        render();
      }
    );
  }

  function setView(view) {
    state.view = view;
    state.selectedProjectId = null;
    document.querySelectorAll(".view-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === view);
    });
    render();
  }

  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });

  function render() {
    if (state.view === "client") {
      renderClientView();
      return;
    }
    const isSpecialist = state.view === "specialist";
    const visible = getVisibleProjects(isSpecialist);
    if (state.selectedProjectId) {
      const p = visible.find((x) => x.id === state.selectedProjectId);
      if (p) {
        renderProjectDetail(p, isSpecialist);
        return;
      }
      state.selectedProjectId = null;
    }
    renderDashboard(isSpecialist);
  }

  render();
})();
