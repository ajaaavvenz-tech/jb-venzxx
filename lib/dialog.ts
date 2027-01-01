export function tanya(pesan: string) {
  return new Promise<boolean>(jawab => {
    const latar = document.createElement("div"); latar.className = "tanya"; latar.setAttribute("role", "dialog");
    const kotak = document.createElement("div"); kotak.className = "panel"; const p = document.createElement("p"); p.textContent = pesan; kotak.append(p);
    for (const [teks, nilai, kelas] of [["Ya, lanjutkan", true, "btn"], ["Batal", false, "menu"]] as const) {
      const b = document.createElement("button"); b.className = kelas; b.textContent = teks; b.style.marginTop = "12px"; b.style.width = "100%";
      b.onclick = () => { latar.remove(); jawab(nilai); }; kotak.append(b);
    }
    latar.append(kotak); document.body.append(latar);
  });
}
