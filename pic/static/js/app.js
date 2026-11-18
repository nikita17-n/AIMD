document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("mobileToggle");
  const nav = document.getElementById("mainNav");
  if (toggle && nav) toggle.addEventListener("click", () => nav.classList.toggle("open"));
  const file = document.getElementById("id_image");
  const drop = document.getElementById("dropzone");
  const name = document.getElementById("fileName");
  if (file && name) file.addEventListener("change", () => {
    name.textContent = file.files.length ? file.files[0].name : "JPG · PNG · WEBP / UP TO 10 MB";
  });
  if (drop && file) {
    ["dragenter", "dragover"].forEach(evt => drop.addEventListener(evt, e => { e.preventDefault(); drop.classList.add("dragging"); }));
    ["dragleave", "drop"].forEach(evt => drop.addEventListener(evt, e => { e.preventDefault(); drop.classList.remove("dragging"); }));
    drop.addEventListener("drop", e => { if (e.dataTransfer.files.length) { file.files = e.dataTransfer.files; file.dispatchEvent(new Event("change")); } });
  }
  const form = document.getElementById("scanForm");
  const submit = document.getElementById("scanSubmit");
  if (form && submit) form.addEventListener("submit", () => { submit.disabled = true; submit.textContent = "Analyzing image…"; });
});
