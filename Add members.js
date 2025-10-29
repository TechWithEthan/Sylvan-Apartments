    // Logout function
    function logout() {
      localStorage.removeItem('sylvan_logged_in');
      window.location.href = 'login.html';
    }

    const TOTAL_FLOORS = 5;
    const FLATS_PER_FLOOR = 3;
    const STORAGE_KEY = "sylvan_apartment_residents_v1";
    const BUILDING_KEY = "sylvan_apartment_building_v1";

    function loadData() {
      const raw = localStorage.getItem(STORAGE_KEY);
      try { return raw ? JSON.parse(raw) : {}; } catch { return {}; }
    }
    function saveData(obj) { localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); }

    function escapeHtml(text) {
      if (!text && text !== 0) return "";
      return String(text).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
    }

    function renderFloors() {
      const container = document.getElementById("floorsContainer");
      container.innerHTML = "";
      const data = loadData();
      for (let f = 1; f <= TOTAL_FLOORS; f++) {
        const floorDiv = document.createElement("div");
        floorDiv.innerHTML = `<div class="floor-title">${f} Floor</div>
          <table class="table table-bordered table-striped mb-3">
            <thead class="table-light">
              <tr><th>Flat No</th><th>Owner Name</th><th>Members</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${[...Array(FLATS_PER_FLOOR)].map((_, i) => {
                const flatNo = f*100 + (i+1);
                const item = data[flatNo] || {};
                return `<tr>
                  <td>Flat ${flatNo}</td>
                  <td>${escapeHtml(item.owner) || '—'}</td>
                  <td>${item.members !== undefined && item.members !== "" ? escapeHtml(String(item.members)) : '—'}</td>
                  <td><button class="btn btn-sm btn-outline-primary" onclick="openEditModal('${flatNo}')">Edit</button></td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>`;
        container.appendChild(floorDiv);
      }
    }

    function openEditModal(flatNo) {
      const data = loadData();
      const item = data[flatNo] || {};
      document.getElementById("editFlatNo").value = flatNo;
      document.getElementById("editFlatNoDisplay").value = "Flat " + flatNo;
      document.getElementById("editOwner").value = item.owner || "";
      document.getElementById("editMembers").value = item.members || "";
      document.getElementById("editNotes").value = item.notes || "";
      new bootstrap.Modal(document.getElementById("editModal")).show();
    }

    document.getElementById("saveRowBtn").addEventListener("click", () => {
      const flatNo = document.getElementById("editFlatNo").value;
      const owner = document.getElementById("editOwner").value.trim();
      const membersRaw = document.getElementById("editMembers").value;
      const members = membersRaw === "" ? "" : Number(membersRaw);
      const notes = document.getElementById("editNotes").value.trim();
      const data = loadData();
      data[flatNo] = { owner, members, notes };
      saveData(data);
      renderFloors();
      bootstrap.Modal.getInstance(document.getElementById("editModal")).hide();
    });

    document.getElementById("exportCsvBtn").addEventListener("click", () => {
      const data = loadData();
      const rows = [["FlatNo","Owner","Members","Notes"]];
      for (let f = 1; f <= TOTAL_FLOORS; f++) {
        for (let i = 1; i <= FLATS_PER_FLOOR; i++) {
          const flatNo = f*100 + i;
          const item = data[flatNo] || {};
          rows.push([flatNo, item.owner||"", item.members||"", item.notes||""]);
        }
      }
      const csvContent = rows.map(r=>r.map(c=>`"${String(c).replaceAll('"','""')}"`).join(",")).join("\n");
      const blob = new Blob([csvContent],{type:"text/csv;charset=utf-8;"});
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href=url; a.download="sylvan_residents.csv"; a.click(); a.remove(); URL.revokeObjectURL(url);
    });

    document.getElementById("clearAllBtn").addEventListener("click", () => {
      if(!confirm("Are you sure? This will clear all saved residents data.")) return;
      localStorage.removeItem(STORAGE_KEY);
      renderFloors();
      alert("All local data cleared.");
    });

    function loadBuildingName() {
      const name = localStorage.getItem(BUILDING_KEY) || "Sylvan Apartment Pitamber Mahim";
      document.getElementById("buildingName").textContent = name;
      document.getElementById("pageTitle").textContent = name + " — Manager";
      document.getElementById("buildingInput").value = name;
    }

    document.getElementById("saveBuildingBtn").addEventListener("click", () => {
      const val = document.getElementById("buildingInput").value.trim() || "Sylvan Apartment Pitamber Mahim";
      localStorage.setItem(BUILDING_KEY,val);
      loadBuildingName();
      bootstrap.Modal.getInstance(document.getElementById("settingsModal")).hide();
    });

    document.addEventListener("DOMContentLoaded", () => { loadBuildingName(); renderFloors(); });
    window.openEditModal = openEditModal;
