import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDw160Mc1qJVBd7lqgrpnyWNdFM5OMypLI",
  authDomain: "painel-estudos-1c24c.firebaseapp.com",
  projectId: "painel-estudos-1c24c",
  storageBucket: "painel-estudos-1c24c.firebasestorage.app",
  messagingSenderId: "1015161307236",
  appId: "1:1015161307236:web:85dd0d0a481b1d9d775f71",
  measurementId: "G-820L2N8K6J"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

const btnLogin = document.getElementById("btn-login-google-tela");
const btnLogin = document.getElementById("btn-login-google");
const statusLogin = document.getElementById("login-status");
const barraConta = document.getElementById("barra-conta");
const contaFoto = document.getElementById("conta-foto");
const contaNome = document.getElementById("conta-nome");
const syncIndicador = document.getElementById("sync-indicador");
const btnSair = document.getElementById("btn-sair-google");

let usuarioAtual = null;
let timerSync = null;

const originalSetItem = Storage.prototype.setItem;
const originalRemoveItem = Storage.prototype.removeItem;
const originalClear = Storage.prototype.clear;

function coletarDadosLocais() {
  const dados = {};
  for (let i = 0; i < localStorage.length; i++) {
    const chave = localStorage.key(i);
    const valor = localStorage.getItem(chave);
    if (!chave.startsWith("firebase:") && valor && valor.length < 400000) {
      dados[chave] = valor;
    }
  }
  return dados;
}

function dadosIguais(a, b) {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => a[k] === b[k]);
}

async function enviarParaNuvem() {
  if (!usuarioAtual) return;
  try {
    syncIndicador.textContent = "⏳ Salvando...";
    const ref = doc(db, "usuarios", usuarioAtual.uid);
    await setDoc(ref, {
      dados: coletarDadosLocais(),
      atualizadoEm: new Date().toISOString()
    });
    syncIndicador.textContent = "☁️ Salvo";
  } catch (erro) {
    console.error("Erro ao salvar na nuvem:", erro);
    syncIndicador.textContent = "⚠️ Offline";
  }
}

function agendarSincronizacao() {
  if (!usuarioAtual) return;
  clearTimeout(timerSync);
  timerSync = setTimeout(enviarParaNuvem, 1000);
}

Storage.prototype.setItem = function (chave, valor) {
  originalSetItem.call(this, chave, valor);
  if (this === window.localStorage && !chave.startsWith("firebase:")) {
    agendarSincronizacao();
  }
};

Storage.prototype.removeItem = function (chave) {
  originalRemoveItem.call(this, chave);
  if (this === window.localStorage && !chave.startsWith("firebase:")) {
    agendarSincronizacao();
  }
};

Storage.prototype.clear = function () {
  originalClear.call(this);
  if (this === window.localStorage) {
    agendarSincronizacao();
  }
};

btnLogin.addEventListener("click", async () => {
  btnLogin.disabled = true;
  statusLogin.textContent = "Abrindo janela do Google...";
  try {
    await signInWithPopup(auth, provider);
  } catch (erro) {
    btnLogin.disabled = false;
    statusLogin.textContent = "Não foi possível entrar: " + erro.message;
  }
});

btnSair.addEventListener("click", async () => {
  await signOut(auth);
  sessionStorage.removeItem("painel_sync_ok");
  window.location.reload();
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    usuarioAtual = null;
    btnLogin.disabled = false;
    statusLogin.textContent = "Faça login para continuar.";
    telaLogin.classList.remove("oculto");
    barraConta.style.display = "none";
    return;
  }

  usuarioAtual = user;
  statusLogin.textContent = "Sincronizando seus dados...";

  try {
    const ref = doc(db, "usuarios", user.uid);
    const snap = await getDoc(ref);
    const dadosLocais = coletarDadosLocais();

    if (snap.exists() && snap.data().dados) {
      const dadosNuvem = snap.data().dados;
      if (!dadosIguais(dadosLocais, dadosNuvem) && !sessionStorage.getItem("painel_sync_ok")) {
        Object.keys(dadosLocais).forEach((k) => originalRemoveItem.call(localStorage, k));
        Object.entries(dadosNuvem).forEach(([k, v]) => originalSetItem.call(localStorage, k, v));
        sessionStorage.setItem("painel_sync_ok", "1");
        window.location.reload();
        return;
      }
    } else if (Object.keys(dadosLocais).length > 0) {
      await enviarParaNuvem();
    }
  } catch (erro) {
    console.error("Erro na sincronização inicial:", erro);
  }

  sessionStorage.removeItem("painel_sync_ok");
  contaFoto.src = user.photoURL || "icon-192.png";
  contaNome.textContent = user.displayName || user.email;
  barraConta.style.display = "flex";
  telaLogin.classList.add("oculto");
});
