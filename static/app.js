/**
 * FlowPlan - Enterprise Project & Use Case Manager
 * 4-Layer Hierarchy: Project -> Use Cases -> Features -> Comments
 * With Drag and Drop Kanban Board
 */

const API_BASE = '/api';

class FlowPlanApp {
  constructor() {
    this.projects = [];
    this.activeProject = null;
    this.usecases = [];
    this.activeUseCase = null;
    this.features = [];
    this.activeFeature = null;
    this.draggedFeatureId = null;

    this.currentView = 'kanban'; // 'kanban' | 'list'
    this.filterPriority = 'all';
    this.searchTerm = '';

    this.initElements();
    this.bindEvents();
    this.bindDragAndDrop();
    this.loadSavedAuthor();
    this.fetchProjects();
  }

  // ==========================================
  // ELEMENT REFERENCES & INIT
  // ==========================================
  initElements() {
    // Project Elements (Layer 1)
    this.btnOpenNewProject = document.getElementById('btn-open-new-project');
    this.projectSelectorBtn = document.getElementById('project-selector-btn');
    this.projectDropdownList = document.getElementById('project-dropdown-list');
    this.projectDropdownItems = document.getElementById('project-dropdown-items');
    this.btnDropdownCreateProj = document.getElementById('btn-dropdown-create-proj');
    this.activeProjIndicator = document.getElementById('active-proj-indicator');
    this.activeProjName = document.getElementById('active-proj-name');
    this.activeProjStats = document.getElementById('active-proj-stats');

    // Breadcrumbs
    this.crumbProject = document.getElementById('crumb-project');
    this.crumbUseCase = document.getElementById('crumb-usecase');

    // Use Case Elements (Layer 2)
    this.usecasesContainer = document.getElementById('usecases-container');
    this.usecaseTotalBadge = document.getElementById('usecase-total-badge');
    this.usecaseSearchInput = document.getElementById('usecase-search-input');
    this.btnOpenNewUseCase = document.getElementById('btn-open-new-usecase');

    // Main Header & Options
    this.activeUseCaseHeader = document.getElementById('active-usecase-header');
    this.btnOpenNewFeature = document.getElementById('btn-open-new-feature');
    this.btnUseCaseOptions = document.getElementById('btn-usecase-options');
    this.useCaseDropdownMenu = document.getElementById('usecase-dropdown-menu');
    this.btnEditActiveUseCase = document.getElementById('btn-edit-active-usecase');
    this.btnDeleteActiveUseCase = document.getElementById('btn-delete-active-usecase');
    this.btnEditActiveProject = document.getElementById('btn-edit-active-project');
    this.btnDeleteActiveProject = document.getElementById('btn-delete-active-project');

    // Controls Bar & Filter
    this.controlsBar = document.getElementById('controls-bar');
    this.featureSearchInput = document.getElementById('feature-search-input');
    this.featurePriorityFilter = document.getElementById('feature-priority-filter');
    this.statsSummary = document.getElementById('stats-summary');

    // Workspace & Views (Layer 3: Features)
    this.workspace = document.getElementById('workspace');
    this.emptyWorkspace = document.getElementById('empty-workspace');
    this.emptyTitle = document.getElementById('empty-title');
    this.emptyDesc = document.getElementById('empty-desc');
    this.emptyActions = document.getElementById('empty-actions');
    this.btnEmptyCreateProject = document.getElementById('btn-empty-create-project');

    this.kanbanBoard = document.getElementById('kanban-board');
    this.listView = document.getElementById('list-view');
    this.featuresTableBody = document.getElementById('features-table-body');
    this.viewKanbanBtn = document.getElementById('view-kanban-btn');
    this.viewListBtn = document.getElementById('view-list-btn');

    // Column Cards & Containers
    this.kanbanColumns = document.querySelectorAll('.kanban-column');
    this.colCardsBacklog = document.getElementById('column-cards-backlog');
    this.colCardsInProgress = document.getElementById('column-cards-in_progress');
    this.colCardsReview = document.getElementById('column-cards-review');
    this.colCardsDone = document.getElementById('column-cards-done');

    this.countBacklog = document.getElementById('count-backlog');
    this.countInProgress = document.getElementById('count-in_progress');
    this.countReview = document.getElementById('count-review');
    this.countDone = document.getElementById('count-done');

    // Modals
    this.modalNewProject = document.getElementById('new-project-modal');
    this.formCreateProject = document.getElementById('form-create-project');
    this.modalEditProject = document.getElementById('edit-project-modal');
    this.formEditProject = document.getElementById('form-edit-project');

    this.modalNewUseCase = document.getElementById('new-usecase-modal');
    this.formCreateUseCase = document.getElementById('form-create-usecase');
    this.modalEditUseCase = document.getElementById('edit-usecase-modal');
    this.formEditUseCase = document.getElementById('form-edit-usecase');

    this.modalNewFeature = document.getElementById('new-feature-modal');
    this.formCreateFeature = document.getElementById('form-create-feature');
    this.modalFeatureDetail = document.getElementById('feature-detail-modal');

    // Feature Detail Modal Elements (Layer 4: Comments)
    this.modalFeatureTitle = document.getElementById('modal-feature-title');
    this.modalFeatureDesc = document.getElementById('modal-feature-desc');
    this.modalFeatureTag = document.getElementById('modal-feature-tag');
    this.modalFeatureDate = document.getElementById('modal-feature-date');
    this.modalFeatureStatusSelect = document.getElementById('modal-feature-status-select');
    this.modalFeaturePrioritySelect = document.getElementById('modal-feature-priority-select');
    this.modalCommentsCount = document.getElementById('modal-comments-count');
    this.commentsFeedContainer = document.getElementById('comments-feed-container');
    this.commentAuthorInput = document.getElementById('comment-author-input');
    this.commentContentInput = document.getElementById('comment-content-input');
    this.btnPostComment = document.getElementById('btn-post-comment');
    this.btnDeleteFeature = document.getElementById('btn-delete-feature');

    // Seed Data
    this.btnSeedData = document.getElementById('btn-seed-data');

    // Color Swatches
    this.projColorInput = document.getElementById('proj-color');
    this.ucColorInput = document.getElementById('uc-color');
  }

  // ==========================================
  // EVENT LISTENERS
  // ==========================================
  bindEvents() {
    // Project Selector Toggle
    this.projectSelectorBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.projectDropdownList.classList.toggle('show');
    });

    document.addEventListener('click', () => {
      this.projectDropdownList.classList.remove('show');
      this.useCaseDropdownMenu.classList.remove('show');
    });

    // Create Project Buttons
    this.btnOpenNewProject.addEventListener('click', (e) => {
      e.stopPropagation();
      this.openModal('new-project-modal');
    });
    this.btnDropdownCreateProj.addEventListener('click', () => {
      this.projectDropdownList.classList.remove('show');
      this.openModal('new-project-modal');
    });
    if (this.btnEmptyCreateProject) {
      this.btnEmptyCreateProject.addEventListener('click', () => this.openModal('new-project-modal'));
    }

    // Create & Edit Project Forms
    this.formCreateProject.addEventListener('submit', (e) => this.handleCreateProject(e));
    this.formEditProject.addEventListener('submit', (e) => this.handleEditProject(e));

    // Create & Edit Use Case Buttons & Forms
    this.btnOpenNewUseCase.addEventListener('click', () => {
      if (!this.activeProject) {
        this.showToast('Please select a Project first', 'warning');
        return;
      }
      this.openModal('new-usecase-modal');
    });
    this.formCreateUseCase.addEventListener('submit', (e) => this.handleCreateUseCase(e));
    this.formEditUseCase.addEventListener('submit', (e) => this.handleEditUseCase(e));

    // Color Swatches Selection
    document.querySelectorAll('#proj-color-palette .color-swatch').forEach(swatch => {
      swatch.addEventListener('click', () => {
        document.querySelectorAll('#proj-color-palette .color-swatch').forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        this.projColorInput.value = swatch.dataset.color;
      });
    });

    document.querySelectorAll('#uc-color-palette .color-swatch').forEach(swatch => {
      swatch.addEventListener('click', () => {
        document.querySelectorAll('#uc-color-palette .color-swatch').forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        this.ucColorInput.value = swatch.dataset.color;
      });
    });

    // Seed Data
    if (this.btnSeedData) {
      this.btnSeedData.addEventListener('click', () => this.seedData());
    }

    // Search Use Cases
    this.usecaseSearchInput.addEventListener('input', (e) => this.renderUseCaseList(e.target.value));

    // View Switching
    this.viewKanbanBtn.addEventListener('click', () => this.switchView('kanban'));
    this.viewListBtn.addEventListener('click', () => this.switchView('list'));

    // Options Menu
    this.btnUseCaseOptions.addEventListener('click', (e) => {
      e.stopPropagation();
      this.useCaseDropdownMenu.classList.toggle('show');
    });

    this.btnEditActiveUseCase.addEventListener('click', () => this.openEditUseCaseModal());
    this.btnDeleteActiveUseCase.addEventListener('click', () => this.deleteActiveUseCase());
    this.btnEditActiveProject.addEventListener('click', () => this.openEditProjectModal());
    this.btnDeleteActiveProject.addEventListener('click', () => this.deleteActiveProject());

    // Features
    this.btnOpenNewFeature.addEventListener('click', () => this.openNewFeatureModal());
    this.formCreateFeature.addEventListener('submit', (e) => this.handleCreateFeature(e));

    this.featureSearchInput.addEventListener('input', (e) => {
      this.searchTerm = e.target.value.toLowerCase();
      this.renderFeatures();
    });

    this.featurePriorityFilter.addEventListener('change', (e) => {
      this.filterPriority = e.target.value;
      this.renderFeatures();
    });

    // Feature Detail Modal
    this.modalFeatureStatusSelect.addEventListener('change', (e) => this.updateFeatureStatus(e.target.value));
    this.modalFeaturePrioritySelect.addEventListener('change', (e) => this.updateFeaturePriority(e.target.value));
    this.btnDeleteFeature.addEventListener('click', () => this.deleteActiveFeature());

    // Comments
    this.btnPostComment.addEventListener('click', () => this.handlePostComment());
    this.commentContentInput.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        this.handlePostComment();
      }
    });

    this.commentAuthorInput.addEventListener('change', (e) => {
      localStorage.setItem('flowplan_author_name', e.target.value);
    });

    // Close modals on backdrop click
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          backdrop.classList.remove('active');
        }
      });
    });
  }

  // ==========================================
  // DRAG AND DROP HANDLERS (KANBAN)
  // ==========================================
  bindDragAndDrop() {
    this.kanbanColumns.forEach(column => {
      column.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        column.classList.add('drag-over');
      });

      column.addEventListener('dragenter', (e) => {
        e.preventDefault();
        column.classList.add('drag-over');
      });

      column.addEventListener('dragleave', (e) => {
        // Remove only if we left the column itself
        if (!column.contains(e.relatedTarget)) {
          column.classList.remove('drag-over');
        }
      });

      column.addEventListener('drop', (e) => {
        e.preventDefault();
        column.classList.remove('drag-over');
        const targetStatus = column.dataset.status;
        this.handleFeatureDrop(targetStatus);
      });
    });
  }

  handleDragStart(e, featureId) {
    this.draggedFeatureId = featureId;
    e.dataTransfer.setData('text/plain', String(featureId));
    e.dataTransfer.effectAllowed = 'move';

    // Delay class to keep drag ghost sharp
    setTimeout(() => {
      const card = document.querySelector(`.feature-card[data-id="${featureId}"]`);
      if (card) card.classList.add('dragging');
    }, 0);
  }

  handleDragEnd(e) {
    document.querySelectorAll('.feature-card.dragging').forEach(card => card.classList.remove('dragging'));
    document.querySelectorAll('.kanban-column.drag-over').forEach(col => col.classList.remove('drag-over'));
    this.draggedFeatureId = null;
  }

  async handleFeatureDrop(targetStatus) {
    if (!this.draggedFeatureId) return;

    const feature = this.features.find(f => f.id === this.draggedFeatureId);
    if (!feature || feature.status === targetStatus) return;

    const oldStatus = feature.status;
    // 1. Optimistic UI update
    feature.status = targetStatus;
    this.renderFeatures();
    this.renderStats();

    const statusDisplayNames = {
      backlog: 'Backlog',
      in_progress: 'In Progress',
      review: 'In Review',
      done: 'Completed'
    };

    const statusName = statusDisplayNames[targetStatus] || targetStatus;
    this.showToast(`"${feature.title}" moved to ${statusName}`, 'info');

    // 2. Persist to API
    try {
      const res = await fetch(`${API_BASE}/features/${feature.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus })
      });

      if (!res.ok) throw new Error('Failed to update status on server');
    } catch (err) {
      console.error(err);
      // Revert if failed
      feature.status = oldStatus;
      this.renderFeatures();
      this.renderStats();
      this.showToast('Failed to save move, reverted', 'error');
    } finally {
      this.draggedFeatureId = null;
    }
  }

  loadSavedAuthor() {
    const saved = localStorage.getItem('flowplan_author_name');
    if (saved) {
      this.commentAuthorInput.value = saved;
    }
  }

  // ==========================================
  // 1. PROJECTS (LAYER 1)
  // ==========================================
  async fetchProjects(autoSelectId = null) {
    try {
      const res = await fetch(`${API_BASE}/projects`);
      if (!res.ok) throw new Error('Failed to fetch projects');
      this.projects = await res.json();
      this.renderProjectDropdown();

      if (autoSelectId) {
        await this.selectProject(autoSelectId);
      } else if (this.projects.length > 0 && !this.activeProject) {
        await this.selectProject(this.projects[0].id);
      } else if (this.activeProject) {
        const stillExists = this.projects.find(p => p.id === this.activeProject.id);
        if (stillExists) {
          await this.selectProject(stillExists.id);
        } else if (this.projects.length > 0) {
          await this.selectProject(this.projects[0].id);
        } else {
          this.clearActiveProject();
        }
      } else {
        this.clearActiveProject();
      }
    } catch (err) {
      console.error(err);
      this.showToast('Failed to load projects', 'error');
    }
  }

  renderProjectDropdown() {
    if (this.projects.length === 0) {
      this.projectDropdownItems.innerHTML = `
        <div style="padding: 10px; font-size: 12px; color: var(--text-dim); text-align:center;">
          No projects found. Create one!
        </div>
      `;
      return;
    }

    this.projectDropdownItems.innerHTML = this.projects.map(p => `
      <div class="proj-dropdown-item ${this.activeProject && this.activeProject.id === p.id ? 'active' : ''}" 
           onclick="app.selectProject(${p.id})">
        <div class="proj-dropdown-item-left">
          <span class="proj-color-indicator" style="background:${p.color || '#6366f1'}; box-shadow:0 0 6px ${p.color || '#6366f1'};"></span>
          <span class="proj-dropdown-item-title" title="${this.escapeHtml(p.title)}">${this.escapeHtml(p.title)}</span>
        </div>
        <span class="proj-dropdown-item-badge">${p.usecases_count || 0} UC</span>
      </div>
    `).join('');
  }

  async selectProject(projectId) {
    const proj = this.projects.find(p => p.id === projectId);
    if (!proj) return;

    this.activeProject = proj;
    this.activeProjName.textContent = proj.title;
    this.activeProjStats.textContent = `${proj.usecases_count || 0} use cases`;
    this.activeProjIndicator.style.background = proj.color || '#6366f1';
    this.activeProjIndicator.style.boxShadow = `0 0 8px ${proj.color || '#6366f1'}`;
    this.crumbProject.textContent = proj.title;

    this.btnOpenNewUseCase.disabled = false;
    this.projectDropdownList.classList.remove('show');
    this.renderProjectDropdown();

    // Fetch Use Cases under this Project
    await this.fetchUseCases();
  }

  clearActiveProject() {
    this.activeProject = null;
    this.activeProjName.textContent = 'Select Project...';
    this.activeProjStats.textContent = '0 use cases';
    this.crumbProject.textContent = 'No Project';
    this.btnOpenNewUseCase.disabled = true;
    this.clearActiveUseCase();
    this.usecases = [];
    this.renderUseCaseList();
  }

  async handleCreateProject(e) {
    e.preventDefault();
    const title = document.getElementById('proj-title').value.trim();
    const description = document.getElementById('proj-desc').value.trim();
    const color = this.projColorInput.value || '#6366f1';

    if (!title) return;

    try {
      const res = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, color })
      });

      if (!res.ok) throw new Error('Failed to create project');
      const newProj = await res.json();
      this.showToast(`Project "${newProj.title}" created!`, 'success');
      this.closeModal('new-project-modal');
      this.formCreateProject.reset();
      await this.fetchProjects(newProj.id);
    } catch (err) {
      console.error(err);
      this.showToast('Failed to create project', 'error');
    }
  }

  openEditProjectModal() {
    if (!this.activeProject) return;
    document.getElementById('edit-proj-title').value = this.activeProject.title;
    document.getElementById('edit-proj-desc').value = this.activeProject.description || '';
    this.openModal('edit-project-modal');
  }

  async handleEditProject(e) {
    e.preventDefault();
    if (!this.activeProject) return;

    const title = document.getElementById('edit-proj-title').value.trim();
    const description = document.getElementById('edit-proj-desc').value.trim();

    try {
      const res = await fetch(`${API_BASE}/projects/${this.activeProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
      });
      if (!res.ok) throw new Error('Failed to update project');
      const updated = await res.json();
      this.showToast('Project updated', 'success');
      this.closeModal('edit-project-modal');
      await this.fetchProjects(updated.id);
    } catch (err) {
      console.error(err);
      this.showToast('Failed to update project', 'error');
    }
  }

  async deleteActiveProject() {
    if (!this.activeProject) return;
    if (!confirm(`Are you sure you want to delete project "${this.activeProject.title}" and ALL its use cases, features, and comments?`)) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/projects/${this.activeProject.id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete project');
      this.showToast('Project deleted', 'info');
      this.activeProject = null;
      await this.fetchProjects();
    } catch (err) {
      console.error(err);
      this.showToast('Failed to delete project', 'error');
    }
  }

  // ==========================================
  // 2. USE CASES (LAYER 2)
  // ==========================================
  async fetchUseCases(selectId = null) {
    if (!this.activeProject) {
      this.usecases = [];
      this.renderUseCaseList();
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/projects/${this.activeProject.id}/usecases`);
      if (!res.ok) throw new Error('Failed to fetch use cases');
      this.usecases = await res.json();
      this.usecaseTotalBadge.textContent = this.usecases.length;
      this.renderUseCaseList();

      if (selectId) {
        await this.selectUseCase(selectId);
      } else if (this.usecases.length > 0 && !this.activeUseCase) {
        await this.selectUseCase(this.usecases[0].id);
      } else if (this.activeUseCase) {
        const exists = this.usecases.find(u => u.id === this.activeUseCase.id);
        if (exists) {
          await this.selectUseCase(exists.id);
        } else if (this.usecases.length > 0) {
          await this.selectUseCase(this.usecases[0].id);
        } else {
          this.clearActiveUseCase();
        }
      } else {
        this.clearActiveUseCase();
      }
    } catch (err) {
      console.error(err);
      this.showToast('Failed to load use cases', 'error');
    }
  }

  renderUseCaseList(query = '') {
    if (!this.activeProject) {
      this.usecasesContainer.innerHTML = `
        <div class="loading-state">
          <span>Select a project first</span>
        </div>
      `;
      this.usecaseTotalBadge.textContent = '0';
      return;
    }

    const filtered = this.usecases.filter(u => 
      u.title.toLowerCase().includes(query.toLowerCase()) || 
      (u.description && u.description.toLowerCase().includes(query.toLowerCase()))
    );

    if (filtered.length === 0) {
      this.usecasesContainer.innerHTML = `
        <div class="loading-state">
          <span>${query ? 'No matching use cases' : 'No use cases in this project yet'}</span>
        </div>
      `;
      return;
    }

    this.usecasesContainer.innerHTML = filtered.map(u => `
      <div class="usecase-item ${this.activeUseCase && this.activeUseCase.id === u.id ? 'active' : ''}" 
           data-id="${u.id}" 
           onclick="app.selectUseCase(${u.id})">
        <div class="usecase-item-left">
          <span class="usecase-tag-indicator" style="background:${u.color || '#38bdf8'}; color:${u.color || '#38bdf8'};"></span>
          <span class="usecase-item-title" title="${this.escapeHtml(u.title)}">${this.escapeHtml(u.title)}</span>
        </div>
        <span class="usecase-item-badge">${u.features_count || 0}</span>
      </div>
    `).join('');
  }

  async selectUseCase(usecaseId) {
    if (!usecaseId) {
      this.clearActiveUseCase();
      return;
    }

    const uc = this.usecases.find(u => u.id === usecaseId);
    if (!uc) return;

    this.activeUseCase = uc;
    this.crumbUseCase.textContent = uc.title;
    this.btnOpenNewFeature.disabled = false;
    this.btnUseCaseOptions.disabled = false;
    this.controlsBar.style.display = 'flex';
    this.emptyWorkspace.style.display = 'none';

    // Update active class in sidebar
    document.querySelectorAll('.usecase-item').forEach(el => {
      el.classList.toggle('active', parseInt(el.dataset.id) === usecaseId);
    });

    this.renderHeader();
    await this.fetchFeatures();
  }

  clearActiveUseCase() {
    this.activeUseCase = null;
    this.features = [];
    this.crumbUseCase.textContent = 'No Use Case';
    this.btnOpenNewFeature.disabled = true;
    this.btnUseCaseOptions.disabled = true;
    this.controlsBar.style.display = 'none';
    this.emptyWorkspace.style.display = 'flex';
    this.kanbanBoard.style.display = 'none';
    this.listView.style.display = 'none';

    if (this.activeProject) {
      this.emptyTitle.textContent = 'No Use Case Selected';
      this.emptyDesc.textContent = `Select a Use Case from the left under "${this.activeProject.title}" or create a new one.`;
    } else {
      this.emptyTitle.textContent = 'Select a Project & Use Case';
      this.emptyDesc.textContent = 'Create or choose a Project from the left sidebar to manage its Use Cases and Features.';
    }

    this.renderHeader();
    this.renderFeatures();
  }

  renderHeader() {
    if (!this.activeUseCase) {
      this.activeUseCaseHeader.innerHTML = `<h1>FlowPlan Project Manager</h1><p>Select a use case to view features</p>`;
      return;
    }

    this.activeUseCaseHeader.innerHTML = `
      <h1>
        <span style="display:inline-block; width:12px; height:12px; border-radius:50%; background:${this.activeUseCase.color || '#38bdf8'}; box-shadow:0 0 10px ${this.activeUseCase.color || '#38bdf8'};"></span>
        ${this.escapeHtml(this.activeUseCase.title)}
      </h1>
      <p title="${this.escapeHtml(this.activeUseCase.description || 'No description')}">${this.escapeHtml(this.activeUseCase.description || 'No description provided for this use case.')}</p>
    `;
  }

  async handleCreateUseCase(e) {
    e.preventDefault();
    if (!this.activeProject) return;

    const title = document.getElementById('uc-title').value.trim();
    const description = document.getElementById('uc-desc').value.trim();
    const color = this.ucColorInput.value || '#38bdf8';

    if (!title) return;

    try {
      const res = await fetch(`${API_BASE}/projects/${this.activeProject.id}/usecases`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, color })
      });

      if (!res.ok) throw new Error('Error creating use case');
      const newUc = await res.json();
      this.showToast(`Use Case "${newUc.title}" created!`, 'success');
      this.closeModal('new-usecase-modal');
      this.formCreateUseCase.reset();

      await this.fetchUseCases(newUc.id);
      await this.fetchProjects(this.activeProject.id); // update UC counter
    } catch (err) {
      console.error(err);
      this.showToast('Failed to create Use Case', 'error');
    }
  }

  openEditUseCaseModal() {
    if (!this.activeUseCase) return;
    document.getElementById('edit-uc-title').value = this.activeUseCase.title;
    document.getElementById('edit-uc-desc').value = this.activeUseCase.description || '';
    this.openModal('edit-usecase-modal');
  }

  async handleEditUseCase(e) {
    e.preventDefault();
    if (!this.activeUseCase) return;

    const title = document.getElementById('edit-uc-title').value.trim();
    const description = document.getElementById('edit-uc-desc').value.trim();

    try {
      const res = await fetch(`${API_BASE}/usecases/${this.activeUseCase.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
      });
      if (!res.ok) throw new Error('Failed to update');
      const updated = await res.json();
      this.showToast('Use Case updated', 'success');
      this.closeModal('edit-usecase-modal');
      await this.fetchUseCases(updated.id);
    } catch (err) {
      console.error(err);
      this.showToast('Failed to update Use Case', 'error');
    }
  }

  async deleteActiveUseCase() {
    if (!this.activeUseCase) return;
    if (!confirm(`Are you sure you want to delete Use Case "${this.activeUseCase.title}" and all its features and comments?`)) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/usecases/${this.activeUseCase.id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete');
      this.showToast('Use Case deleted', 'info');
      this.activeUseCase = null;
      await this.fetchUseCases();
      if (this.activeProject) {
        await this.fetchProjects(this.activeProject.id);
      }
    } catch (err) {
      console.error(err);
      this.showToast('Failed to delete Use Case', 'error');
    }
  }

  // ==========================================
  // 3. FEATURES (LAYER 3)
  // ==========================================
  async fetchFeatures() {
    if (!this.activeUseCase) return;

    try {
      const res = await fetch(`${API_BASE}/usecases/${this.activeUseCase.id}/features`);
      if (!res.ok) throw new Error('Failed to fetch features');
      this.features = await res.json();
      this.renderFeatures();
      this.renderStats();
    } catch (err) {
      console.error(err);
      this.showToast('Failed to load features', 'error');
    }
  }

  renderStats() {
    const total = this.features.length;
    const done = this.features.filter(f => f.status === 'done').length;
    const inProg = this.features.filter(f => f.status === 'in_progress').length;
    const commentsTotal = this.features.reduce((sum, f) => sum + (f.comments_count || 0), 0);
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;

    this.statsSummary.innerHTML = `
      <div class="stat-pill" title="Total Features in this Use Case">
        <i class="ri-stack-line"></i> <span>Features: <b>${total}</b></span>
      </div>
      <div class="stat-pill" title="In Progress">
        <i class="ri-loader-4-line" style="color:var(--accent);"></i> <span>In Progress: <b>${inProg}</b></span>
      </div>
      <div class="stat-pill" title="Completed">
        <i class="ri-checkbox-circle-line" style="color:var(--success);"></i> <span>Done: <b>${done} (${percent}%)</b></span>
      </div>
      <div class="stat-pill" title="Total Comments">
        <i class="ri-chat-3-line" style="color:var(--primary);"></i> <span>Comments: <b>${commentsTotal}</b></span>
      </div>
    `;
  }

  renderFeatures() {
    if (!this.activeUseCase) return;

    let filtered = this.features;

    // Search filter
    if (this.searchTerm) {
      filtered = filtered.filter(f => 
        f.title.toLowerCase().includes(this.searchTerm) ||
        (f.description && f.description.toLowerCase().includes(this.searchTerm)) ||
        (f.tag && f.tag.toLowerCase().includes(this.searchTerm))
      );
    }

    // Priority filter
    if (this.filterPriority !== 'all') {
      filtered = filtered.filter(f => f.priority === this.filterPriority);
    }

    if (this.currentView === 'kanban') {
      this.kanbanBoard.style.display = 'grid';
      this.listView.style.display = 'none';
      this.renderKanbanColumns(filtered);
    } else {
      this.kanbanBoard.style.display = 'none';
      this.listView.style.display = 'block';
      this.renderListView(filtered);
    }
  }

  renderKanbanColumns(featuresList) {
    const columns = {
      backlog: featuresList.filter(f => f.status === 'backlog'),
      in_progress: featuresList.filter(f => f.status === 'in_progress'),
      review: featuresList.filter(f => f.status === 'review'),
      done: featuresList.filter(f => f.status === 'done')
    };

    this.countBacklog.textContent = columns.backlog.length;
    this.countInProgress.textContent = columns.in_progress.length;
    this.countReview.textContent = columns.review.length;
    this.countDone.textContent = columns.done.length;

    this.colCardsBacklog.innerHTML = this.buildCardsHtml(columns.backlog);
    this.colCardsInProgress.innerHTML = this.buildCardsHtml(columns.in_progress);
    this.colCardsReview.innerHTML = this.buildCardsHtml(columns.review);
    this.colCardsDone.innerHTML = this.buildCardsHtml(columns.done);
  }

  buildCardsHtml(cards) {
    if (cards.length === 0) {
      return `<div class="empty-column-dropzone">
        <i class="ri-drag-drop-line" style="font-size:18px; margin-bottom:4px; opacity:0.6;"></i>
        <span>Drag & drop features here</span>
      </div>`;
    }

    return cards.map(f => {
      const priorityClass = `priority-${f.priority || 'medium'}`;
      const commentsCount = f.comments_count || 0;
      return `
        <div class="feature-card" 
             draggable="true"
             data-id="${f.id}"
             ondragstart="app.handleDragStart(event, ${f.id})"
             ondragend="app.handleDragEnd(event)"
             onclick="app.openFeatureModal(${f.id})">
          <div class="card-top">
            <span class="tag-badge">${this.escapeHtml(f.tag || 'Feature')}</span>
            <span class="priority-pill ${priorityClass}">${f.priority || 'medium'}</span>
          </div>
          <h4>${this.escapeHtml(f.title)}</h4>
          <p>${this.escapeHtml(f.description || 'No description provided')}</p>
          <div class="card-bottom">
            <span class="card-comments-count ${commentsCount > 0 ? 'has-comments' : ''}">
              <i class="ri-chat-1-line"></i> ${commentsCount} ${commentsCount === 1 ? 'comment' : 'comments'}
            </span>
            <span class="card-drag-handle" title="Drag to move column">
              <i class="ri-draggable"></i>
            </span>
          </div>
        </div>
      `;
    }).join('');
  }

  renderListView(featuresList) {
    if (featuresList.length === 0) {
      this.featuresTableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center; padding:30px; color:var(--text-dim);">No matching features found</td>
        </tr>
      `;
      return;
    }

    this.featuresTableBody.innerHTML = featuresList.map(f => {
      const priorityClass = `priority-${f.priority || 'medium'}`;
      return `
        <tr onclick="app.openFeatureModal(${f.id})" style="cursor:pointer;">
          <td style="font-weight:600; color:#fff;">${this.escapeHtml(f.title)}</td>
          <td><span class="badge" style="text-transform:capitalize;">${f.status.replace('_', ' ')}</span></td>
          <td><span class="priority-pill ${priorityClass}">${f.priority}</span></td>
          <td><span class="tag-badge">${this.escapeHtml(f.tag || 'Feature')}</span></td>
          <td><span class="card-comments-count ${f.comments_count > 0 ? 'has-comments' : ''}"><i class="ri-chat-1-line"></i> ${f.comments_count || 0}</span></td>
          <td style="color:var(--text-dim); font-size:12px;">${this.formatDate(f.created_at)}</td>
          <td>
            <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation(); app.openFeatureModal(${f.id})">
              <i class="ri-external-link-line"></i> Open
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  switchView(viewName) {
    this.currentView = viewName;
    this.viewKanbanBtn.classList.toggle('active', viewName === 'kanban');
    this.viewListBtn.classList.toggle('active', viewName === 'list');
    this.renderFeatures();
  }

  openNewFeatureModal(initialStatus = 'backlog') {
    if (!this.activeUseCase) {
      this.showToast('Please select a Use Case first', 'warning');
      return;
    }
    document.getElementById('feat-status').value = initialStatus;
    this.openModal('new-feature-modal');
  }

  openNewFeatureModalWithStatus(status) {
    this.openNewFeatureModal(status);
  }

  async handleCreateFeature(e) {
    e.preventDefault();
    if (!this.activeUseCase) return;

    const title = document.getElementById('feat-title').value.trim();
    const description = document.getElementById('feat-desc').value.trim();
    const status = document.getElementById('feat-status').value;
    const priority = document.getElementById('feat-priority').value;
    const tag = document.getElementById('feat-tag').value.trim() || 'Feature';

    if (!title) return;

    try {
      const res = await fetch(`${API_BASE}/usecases/${this.activeUseCase.id}/features`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, status, priority, tag })
      });

      if (!res.ok) throw new Error('Failed to create feature');
      const newFeat = await res.json();
      this.showToast(`Feature "${newFeat.title}" added!`, 'success');
      this.closeModal('new-feature-modal');
      this.formCreateFeature.reset();

      // Refresh features & update badge count in use case list
      await this.fetchFeatures();
      await this.fetchUseCases();
    } catch (err) {
      console.error(err);
      this.showToast('Failed to create feature', 'error');
    }
  }

  // ==========================================
  // FEATURE DETAIL & COMMENTS MODAL
  // ==========================================
  async openFeatureModal(featureId) {
    try {
      const res = await fetch(`${API_BASE}/features/${featureId}`);
      if (!res.ok) throw new Error('Feature not found');
      this.activeFeature = await res.json();

      this.modalFeatureTitle.textContent = this.activeFeature.title;
      this.modalFeatureDesc.textContent = this.activeFeature.description || 'No additional details provided.';
      this.modalFeatureTag.textContent = this.activeFeature.tag || 'Feature';
      this.modalFeatureDate.textContent = `Created ${this.formatDate(this.activeFeature.created_at)}`;
      this.modalFeatureStatusSelect.value = this.activeFeature.status || 'backlog';
      this.modalFeaturePrioritySelect.value = this.activeFeature.priority || 'medium';

      this.openModal('feature-detail-modal');
      await this.fetchComments(featureId);
    } catch (err) {
      console.error(err);
      this.showToast('Could not open feature details', 'error');
    }
  }

  closeFeatureModal() {
    this.closeModal('feature-detail-modal');
    this.activeFeature = null;
  }

  async updateFeatureStatus(newStatus) {
    if (!this.activeFeature) return;
    try {
      const res = await fetch(`${API_BASE}/features/${this.activeFeature.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error('Update failed');
      this.activeFeature.status = newStatus;
      this.showToast(`Status updated to ${newStatus.replace('_', ' ')}`, 'info');
      await this.fetchFeatures();
    } catch (err) {
      console.error(err);
      this.showToast('Failed to update status', 'error');
    }
  }

  async updateFeaturePriority(newPriority) {
    if (!this.activeFeature) return;
    try {
      const res = await fetch(`${API_BASE}/features/${this.activeFeature.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priority: newPriority })
      });
      if (!res.ok) throw new Error('Update failed');
      this.activeFeature.priority = newPriority;
      this.showToast(`Priority updated to ${newPriority}`, 'info');
      await this.fetchFeatures();
    } catch (err) {
      console.error(err);
      this.showToast('Failed to update priority', 'error');
    }
  }

  async deleteActiveFeature() {
    if (!this.activeFeature) return;
    if (!confirm(`Are you sure you want to delete "${this.activeFeature.title}"?`)) return;

    try {
      const res = await fetch(`${API_BASE}/features/${this.activeFeature.id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete feature');
      this.showToast('Feature deleted', 'info');
      this.closeFeatureModal();
      await this.fetchFeatures();
      await this.fetchUseCases();
    } catch (err) {
      console.error(err);
      this.showToast('Failed to delete feature', 'error');
    }
  }

  // ==========================================
  // 4. COMMENTS (LAYER 4)
  // ==========================================
  async fetchComments(featureId) {
    try {
      const res = await fetch(`${API_BASE}/features/${featureId}/comments`);
      if (!res.ok) throw new Error('Failed to fetch comments');
      const comments = await res.json();
      this.renderComments(comments);
    } catch (err) {
      console.error(err);
      this.commentsFeedContainer.innerHTML = `<div class="loading-state"><span>Failed to load comments</span></div>`;
    }
  }

  renderComments(comments) {
    this.modalCommentsCount.textContent = `${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}`;

    if (comments.length === 0) {
      this.commentsFeedContainer.innerHTML = `
        <div style="text-align:center; padding:30px; color:var(--text-dim); font-size:13px;">
          <i class="ri-chat-smile-2-line" style="font-size:28px; display:block; margin-bottom:6px; opacity:0.5;"></i>
          No comments yet. Start the conversation!
        </div>
      `;
      return;
    }

    this.commentsFeedContainer.innerHTML = comments.map(c => {
      const initials = this.getInitials(c.author_name);
      const avatarColor = this.getAvatarColor(c.author_name);
      return `
        <div class="comment-bubble">
          <div class="comment-avatar" style="background: ${avatarColor};">${initials}</div>
          <div class="comment-content-wrap">
            <div class="comment-meta">
              <span class="comment-author">${this.escapeHtml(c.author_name)}</span>
              <span class="comment-time">${this.formatDate(c.created_at)}</span>
            </div>
            <div class="comment-text">${this.escapeHtml(c.content)}</div>
          </div>
          <button class="btn-delete-comment" onclick="app.deleteComment(${c.id})" title="Delete Comment">
            <i class="ri-delete-bin-line"></i>
          </button>
        </div>
      `;
    }).join('');

    // Auto-scroll comments to bottom
    this.commentsFeedContainer.scrollTop = this.commentsFeedContainer.scrollHeight;
  }

  async handlePostComment() {
    if (!this.activeFeature) return;

    const author_name = this.commentAuthorInput.value.trim() || 'Team Member';
    const content = this.commentContentInput.value.trim();

    if (!content) {
      this.commentContentInput.focus();
      return;
    }

    try {
      this.btnPostComment.disabled = true;
      const res = await fetch(`${API_BASE}/features/${this.activeFeature.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author_name, content })
      });

      if (!res.ok) throw new Error('Failed to post comment');
      this.commentContentInput.value = '';
      this.showToast('Comment posted', 'success');

      // Refresh comments and feature list counters
      await this.fetchComments(this.activeFeature.id);
      await this.fetchFeatures();
    } catch (err) {
      console.error(err);
      this.showToast('Failed to post comment', 'error');
    } finally {
      this.btnPostComment.disabled = false;
    }
  }

  async deleteComment(commentId) {
    if (!this.activeFeature) return;
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      const res = await fetch(`${API_BASE}/comments/${commentId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete comment');
      this.showToast('Comment removed', 'info');
      await this.fetchComments(this.activeFeature.id);
      await this.fetchFeatures();
    } catch (err) {
      console.error(err);
      this.showToast('Failed to delete comment', 'error');
    }
  }

  // ==========================================
  // UTILITIES & HELPERS
  // ==========================================
  async seedData() {
    try {
      const res = await fetch(`${API_BASE}/seed`, { method: 'POST' });
      const data = await res.json();
      this.showToast(data.message, 'success');
      await this.fetchProjects();
    } catch (err) {
      console.error(err);
      this.showToast('Failed to seed demo data', 'error');
    }
  }

  openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  }

  closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = 'ri-information-line';
    if (type === 'success') icon = 'ri-checkbox-circle-line';
    if (type === 'error') icon = 'ri-error-warning-line';
    if (type === 'warning') icon = 'ri-alert-line';

    toast.innerHTML = `<i class="${icon}"></i> <span>${this.escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  getInitials(name) {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  getAvatarColor(name) {
    const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#14b8a6'];
    let hash = 0;
    for (let i = 0; i < (name || '').length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const idx = Math.abs(hash) % colors.length;
    return colors[idx];
  }
}

// Global instance initialization
const app = new FlowPlanApp();
window.app = app;
