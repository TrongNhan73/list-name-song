// app.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  query,
  where,
  orderBy,
  getDocs,
  addDoc,
  serverTimestamp,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// Firebase config (bạn đã cung cấp)
const firebaseConfig = {
  apiKey: "AIzaSyC3mpmCV-zh1b8gvyIAVRvHyRyxJ532JFg",
  authDomain: "list-of-song.firebaseapp.com",
  projectId: "list-of-song",
  storageBucket: "list-of-song.firebasestorage.app",
  messagingSenderId: "468255029918",
  appId: "1:468255029918:web:8c82fa159156e919e0198f",
};

// Init Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// UI refs
const googleSignInBtn = document.getElementById("googleSignInBtn");
const signOutBtn = document.getElementById("signOutBtn");
const appSection = document.getElementById("app");
const emptyState = document.getElementById("emptyState");
const songList = document.getElementById("songList");
const songInput = document.getElementById("songInput");
const addBtn = document.getElementById("addBtn");
const spinner = document.getElementById("spinner");
const searchInput = document.getElementById("searchInput"); // thêm ô search trong HTML

const showSpinner = (show) => {
  spinner.style.display = show ? "flex" : "none";
  [addBtn, googleSignInBtn, signOutBtn].forEach(
    (btn) => btn && (btn.disabled = show)
  );
};

// Debounce utility cho search
function debounce(fn, delay = 250) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

let unsubscribeSongs = null;
let allSongs = []; // { id, name, nameLower, createdAt }
let searchTerm = "";

// Render 1 item
function renderSongItem(id, data) {
  const li = document.createElement("li");

  const nameSpan = document.createElement("span");
  nameSpan.className = "name";
  nameSpan.textContent = data.name || "";

  const actions = document.createElement("div");
  actions.className = "actions";

  const editBtn = document.createElement("button");
  editBtn.textContent = "Edit";

  const delBtn = document.createElement("button");
  delBtn.textContent = "Delete";
  delBtn.className = "delete";

  // Edit
  editBtn.addEventListener("click", async () => {
    const user = auth.currentUser;
    if (!user) return alert("Please sign in first.");
    const currentName = data.name || "";
    const newName = prompt("Enter a new song name:", currentName);
    if (newName === null) return; // cancel
    const raw = newName.trim();
    if (!raw || raw === currentName) return;

    const nameLower = raw.toLowerCase();
    try {
      showSpinner(true);
      const songsCol = collection(db, "users", user.uid, "songs");
      const dupQ = query(songsCol, where("nameLower", "==", nameLower));
      const dupSnap = await getDocs(dupQ);
      const hasOtherDup = dupSnap.docs.some((d) => d.id !== id);
      if (hasOtherDup) {
        alert("This song name already exists (case-insensitive).");
        return;
      }
      await updateDoc(doc(db, "users", user.uid, "songs", id), {
        name: raw,
        nameLower,
      });
    } catch (e) {
      alert("Failed to update song: " + e.message);
    } finally {
      showSpinner(false);
    }
  });

  // Delete
  delBtn.addEventListener("click", async () => {
    const user = auth.currentUser;
    if (!user) return alert("Please sign in first.");
    if (!confirm(`Delete "${data.name}"?`)) return;
    try {
      showSpinner(true);
      await deleteDoc(doc(db, "users", user.uid, "songs", id));
    } catch (e) {
      alert("Failed to delete song: " + e.message);
    } finally {
      showSpinner(false);
    }
  });

  actions.appendChild(editBtn);
  actions.appendChild(delBtn);
  li.appendChild(nameSpan);
  li.appendChild(actions);
  return li;
}

// Render list theo items đã lọc
function renderList(items) {
  songList.innerHTML = "";
  if (items.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }
  emptyState.classList.add("hidden");
  items.forEach((item) => {
    const li = renderSongItem(item.id, item);
    songList.appendChild(li);
  });
}

// Áp dụng filter search
const applyFilter = () => {
  const term = (searchTerm || "").trim().toLowerCase();
  if (!term) {
    renderList(allSongs);
  } else {
    renderList(allSongs.filter((s) => s.nameLower.includes(term)));
  }
};
const applyFilterDebounced = debounce(applyFilter, 250);

// Auth state
onAuthStateChanged(auth, (user) => {
  if (unsubscribeSongs) {
    unsubscribeSongs();
    unsubscribeSongs = null;
  }
  songList.innerHTML = "";
  allSongs = [];
  searchTerm = "";
  if (searchInput) searchInput.value = "";

  if (user) {
    googleSignInBtn.classList.add("hidden");
    signOutBtn.classList.remove("hidden");
    appSection.classList.remove("hidden");

    const songsCol = collection(db, "users", user.uid, "songs");
    const q = query(songsCol, orderBy("createdAt", "asc"));
    showSpinner(true);
    unsubscribeSongs = onSnapshot(
      q,
      (snap) => {
        allSongs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        applyFilter(); // render theo searchTerm hiện tại
        showSpinner(false);
      },
      (err) => {
        console.error(err);
        alert("Failed to load songs: " + err.message);
        showSpinner(false);
      }
    );
  } else {
    googleSignInBtn.classList.remove("hidden");
    signOutBtn.classList.add("hidden");
    appSection.classList.add("hidden");
    emptyState.classList.add("hidden");
  }
});

// Sign in/out
googleSignInBtn.addEventListener("click", async () => {
  try {
    showSpinner(true);
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, provider);
  } catch (e) {
    alert("Sign-in failed: " + e.message);
  } finally {
    showSpinner(false);
  }
});

signOutBtn.addEventListener("click", async () => {
  try {
    showSpinner(true);
    await signOut(auth);
  } catch (e) {
    alert("Sign-out failed: " + e.message);
  } finally {
    showSpinner(false);
  }
});

// Add song
addBtn.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user) return alert("Please sign in first.");
  const raw = (songInput.value || "").trim();
  if (!raw) return;

  const nameLower = raw.toLowerCase();
  try {
    showSpinner(true);
    const songsCol = collection(db, "users", user.uid, "songs");
    const dupQ = query(songsCol, where("nameLower", "==", nameLower));
    const dupSnap = await getDocs(dupQ);
    if (!dupSnap.empty) {
      alert("This song name already exists (case-insensitive).");
      return;
    }
    await addDoc(songsCol, {
      name: raw,
      nameLower,
      createdAt: serverTimestamp(),
    });
    songInput.value = "";
  } catch (e) {
    alert("Failed to add song: " + e.message);
  } finally {
    showSpinner(false);
  }
});

// Search input handler
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    searchTerm = e.target.value || "";
    applyFilterDebounced();
  });
}



const clearSearchBtn = document.getElementById("clearSearchBtn");

if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    searchTerm = e.target.value || "";
    applyFilterDebounced();
  });
}

if (clearSearchBtn) {
  clearSearchBtn.addEventListener("click", () => {
    searchTerm = "";
    searchInput.value = "";
    applyFilter(); 
  });
}

