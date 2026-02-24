// ================= PAGE NAVIGATION =================

const landingPage = document.getElementById("landing-page");
const builderPage = document.getElementById("builder-page");
const myTeamsPage = document.getElementById("my-teams-page");

document.getElementById("start-btn").addEventListener("click", () => {
    landingPage.classList.remove("active");
    builderPage.classList.add("active");
});

document.getElementById("my-teams-btn").addEventListener("click", () => {
    landingPage.classList.remove("active");
    myTeamsPage.classList.add("active");
    renderSavedTeams();
});

document.getElementById("back-btn").addEventListener("click", () => {
    builderPage.classList.remove("active");
    landingPage.classList.add("active");
});

document.getElementById("back-btn-2").addEventListener("click", () => {
    myTeamsPage.classList.remove("active");
    landingPage.classList.add("active");
});

// ================= CHARACTER DATA =================

const characters = [
    { name: "Raiden Shogun", element: "Electro", weapon: "Polearm", image: "images/raiden.jpg" },
    { name: "Nahida", element: "Dendro", weapon: "Catalyst", image: "images/nahida.jpg" },
    { name: "Furina", element: "Hydro", weapon: "Sword", image: "images/furina.jpg" },
    { name: "Lauma", element: "Dendro", weapon: "Catalyst", image: "images/lauma.jpg" }
];

const elementColors = {
    Electro: "electro",
    Hydro: "hydro",
    Pyro: "pyro",
    Dendro: "dendro",
    Cryo: "cryo",
    Anemo: "anemo",
    Geo: "geo"
};


// ================= RENDER CHARACTERS =================

function renderCharacters() {

    const container = document.getElementById("character-list");
    container.innerHTML = "";

    const searchValue = document.getElementById("search-input").value.toLowerCase();
    const elementValue = document.getElementById("element-filter").value;
    const weaponValue = document.getElementById("weapon-filter").value;
    const sortValue = document.getElementById("sort-filter").value;

    let filtered = [...characters];

    if (searchValue) {
        filtered = filtered.filter(char =>
            char.name.toLowerCase().includes(searchValue)
        );
    }

    if (elementValue !== "all") {
        filtered = filtered.filter(char =>
            char.element === elementValue
        );
    }

    if (weaponValue !== "all") {
        filtered = filtered.filter(char =>
            char.weapon === weaponValue
        );
    }

    if (sortValue === "az") {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sortValue === "za") {
        filtered.sort((a, b) => b.name.localeCompare(a.name));
    }

    filtered.forEach(char => {

        const card = document.createElement("div");
        card.classList.add("character-card");
        card.draggable = true;
        card.dataset.name = char.name;

        card.innerHTML = `
            <img src="${char.image}">
            <p>${char.name}</p>
        `;

        container.appendChild(card);
        addDragEvents(card);
        addTapEvents(card);
    });
}

renderCharacters();

let selectedCharacter = null;

function addTapEvents(card) {
    card.addEventListener("click", () => {
        selectedCharacter = card.dataset.name;

        document.querySelectorAll(".character-card")
            .forEach(c => c.classList.remove("selected"));

        card.classList.add("selected");
    });
}


// ================= DRAG FUNCTION =================

function addDragEvents(card) {
    card.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("type", "character");
        e.dataTransfer.setData("text/plain", card.dataset.name);
    });
}

// ================= SLOT SYSTEM =================

const slots = document.querySelectorAll(".slot");

slots.forEach((slot, index) => {

    slot.dataset.index = index;
    slot.draggable = true;

    slot.addEventListener("click", () => {

    if (!selectedCharacter) return;

    const char = characters.find(c => c.name === selectedCharacter);
    if (!char) return;

    const isDuplicate = Array.from(slots).some(s =>
        s.dataset.character === char.name
    );

    if (isDuplicate) {
        showToast("Character already in team!", "error");
        return;
    }

    slot.innerHTML = `
        <img src="${char.image}"
        style="width:100%;height:100%;
        object-fit:cover;border-radius:18px;">
    `;

    slot.dataset.character = char.name;

    slot.classList.remove(
        "electro","hydro","pyro",
        "dendro","cryo","anemo","geo"
    );

    slot.classList.add(elementColors[char.element]);

    selectedCharacter = null;
});


    // DRAG START (dari slot)
    slot.addEventListener("dragstart", (e) => {
        if (!slot.dataset.character) return;

        e.dataTransfer.setData("type", "slot");
        e.dataTransfer.setData("slotIndex", index);
    });

    // DRAG OVER
    slot.addEventListener("dragover", (e) => {
        e.preventDefault();
        slot.style.border = "2px solid #f5c542";
    });

    slot.addEventListener("dragleave", () => {
        slot.style.border = "none";
    });

    // DROP
    slot.addEventListener("drop", (e) => {
        e.preventDefault();
        slot.style.border = "none";

        const type = e.dataTransfer.getData("type");

        // =============================
        // DROP DARI SLOT (SWAP)
        // =============================
        if (type === "slot") {

    const fromIndex = e.dataTransfer.getData("slotIndex");
    const fromSlot = slots[fromIndex];

    if (!fromSlot.dataset.character) return;

    // Simpan data
    const tempHTML = slot.innerHTML;
    const tempChar = slot.dataset.character;
    const tempClasses = [...slot.classList];

    // Reset class dulu
    slot.className = "slot";
    fromSlot.className = "slot";

    // Tukar HTML & data
    slot.innerHTML = fromSlot.innerHTML;
    slot.dataset.character = fromSlot.dataset.character;

    fromSlot.innerHTML = tempHTML || "+";

    if (tempChar) {
        fromSlot.dataset.character = tempChar;
    } else {
        delete fromSlot.dataset.character;
    }

    // Tukar warna element
    const char1 = characters.find(c => c.name === slot.dataset.character);
    const char2 = characters.find(c => c.name === fromSlot.dataset.character);

    if (char1) slot.classList.add(elementColors[char1.element]);
    if (char2) fromSlot.classList.add(elementColors[char2.element]);

    return;
}

        // =============================
        // DROP DARI CHARACTER LIST
        // =============================

        const charName = e.dataTransfer.getData("text/plain");
        const char = characters.find(c => c.name === charName);
        if (!char) return;

        const isDuplicate = Array.from(slots).some(s =>
            s.dataset.character === char.name
        );

        if (isDuplicate) {
            alert("Character already in team!");
            return;
        }

        slot.innerHTML = `
            <img src="${char.image}"
                 style="width:100%;height:100%;
                 object-fit:cover;border-radius:18px;">
        `;

        slot.dataset.character = char.name;

        slot.classList.remove(
            "electro","hydro","pyro",
            "dendro","cryo","anemo","geo"
        );

        slot.classList.add(elementColors[char.element]);
    });

    // REMOVE
    slot.addEventListener("dblclick", () => {
        slot.innerHTML = "+";
        delete slot.dataset.character;

        slot.classList.remove(
            "electro","hydro","pyro",
            "dendro","cryo","anemo","geo"
        );
    });

});




// ================= SAVE TEAM =================

document.getElementById("save-team").addEventListener("click", () => {

    const teamName = document.getElementById("team-name").value.trim();

    if (!teamName) {
        alert("Please enter a team name!");
        return;
    }

    const selectedCharacters = [];

    slots.forEach(slot => {
        if (slot.dataset.character) {
            selectedCharacters.push(slot.dataset.character);
        }
    });

    if (selectedCharacters.length !== 4) {
        showToast("Team must have 4 characters!", "error");
        return;
    }

    const existingTeams = JSON.parse(localStorage.getItem("teams")) || [];

    // ✅ CEK DUPLICATE NAME
    const nameExists = existingTeams.some(team => 
        team.name.toLowerCase() === teamName.toLowerCase()
    );

    if (nameExists) {
        showToast("Team name already exists!", "error");
        return;
    }

    const newTeam = {
        name: teamName,
        members: selectedCharacters
    };

    existingTeams.push(newTeam);
    localStorage.setItem("teams", JSON.stringify(existingTeams));

    showToast("Team Saved!", "success");
    document.getElementById("team-name").value = "";

    // CLEAR SLOT SETELAH SAVE
    slots.forEach(slot => {
        slot.innerHTML = "+";
        delete slot.dataset.character;

        slot.classList.remove(
            "electro","hydro","pyro",
            "dendro","cryo","anemo","geo"
        );
    });
});


let deleteIndex = null;

const confirmModal = document.getElementById("confirm-modal");
const confirmDeleteBtn = document.getElementById("confirm-delete");
const confirmCancelBtn = document.getElementById("confirm-cancel");

function openConfirm(index) {
    deleteIndex = index;
    confirmModal.classList.add("show");
}

function closeConfirm() {
    confirmModal.classList.remove("show");
    deleteIndex = null;
}

confirmCancelBtn.addEventListener("click", closeConfirm);

confirmDeleteBtn.addEventListener("click", () => {
    if (deleteIndex === null) return;

    const teams = JSON.parse(localStorage.getItem("teams")) || [];
    teams.splice(deleteIndex, 1);
    localStorage.setItem("teams", JSON.stringify(teams));

    renderSavedTeams();
    showToast("Team deleted!", "success");

    closeConfirm();
});

// ================= RENDER SAVED TEAMS =================

function renderSavedTeams() {

    const container = document.getElementById("saved-teams-container");
    container.innerHTML = "";

    const teams = JSON.parse(localStorage.getItem("teams")) || [];

    teams.forEach((team, index) => {

        const teamCard = document.createElement("div");
        teamCard.classList.add("team-card");

        let membersHTML = "";

        team.members.forEach(memberName => {
            const char = characters.find(c => c.name === memberName);
            if (char) {
                membersHTML += `<img src="${char.image}" class="team-mini-img">`;
            }
        });

        teamCard.innerHTML = `
            <div class="team-info">
                <h3>${team.name}</h3>
                <div class="team-members">
                    ${membersHTML}
                </div>
            </div>
            <button class="delete-btn" data-index="${index}">×</button>
        `;

        teamCard.addEventListener("click", (e) => {
            if (e.target.classList.contains("delete-btn")) return;
            loadTeamToBuilder(team);
        });

        container.appendChild(teamCard);
    });

    document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
        e.stopPropagation();

        const index = Number(e.currentTarget.dataset.index);
        openConfirm(index);
    });
});

}

function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");

    const toast = document.createElement("div");
    toast.classList.add("toast", type);
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("show");
    }, 10);

    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => {
            toast.remove();
        }, 400);
    }, 3000);
}


// ================= LOAD TEAM =================

function loadTeamToBuilder(team) {

    slots.forEach(slot => {
        slot.innerHTML = "+";
        delete slot.dataset.character;

        slot.classList.remove(
            "electro","hydro","pyro",
            "dendro","cryo","anemo","geo"
        );
    });

    team.members.forEach((memberName, index) => {
        const char = characters.find(c => c.name === memberName);

        if (char && slots[index]) {

            slots[index].innerHTML = `
                <img src="${char.image}" 
                style="width:100%;height:100%;object-fit:cover;border-radius:18px;">
            `;

            slots[index].dataset.character = char.name;

            // Tambahkan warna element
            slots[index].classList.add(elementColors[char.element]);
        }
    });

    myTeamsPage.classList.remove("active");
    builderPage.classList.add("active");
}


// ================= FILTER LISTENERS =================

document.getElementById("search-input").addEventListener("input", renderCharacters);
document.getElementById("element-filter").addEventListener("change", renderCharacters);
document.getElementById("weapon-filter").addEventListener("change", renderCharacters);
document.getElementById("sort-filter").addEventListener("change", renderCharacters);