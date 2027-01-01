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

export function isian(judul: string, opsi?: { label: string; pilihan?: [number, string][] }) {
  return new Promise<{ alasan: string; nilai: number | null } | null>(jawab => {
    const el = (t: string, c = "") => { const e = document.createElement(t); e.className = c; return e; };
    const latar = el("div", "tanya"), kotak = el("div", "panel"), p = el("p"); latar.setAttribute("role", "dialog"); p.textContent = judul; kotak.append(p);
    let nilai: HTMLInputElement | HTMLSelectElement | null = null;
    if (opsi?.pilihan) { nilai = el("select", "chip") as HTMLSelectElement; for (const [v, t] of opsi.pilihan) nilai.append(new Option(t, String(v))); kotak.append(nilai); }
    else if (opsi) { nilai = el("input") as HTMLInputElement; nilai.type = "number"; nilai.min = "0"; nilai.placeholder = opsi.label; kotak.append(nilai); }
    const a = el("input") as HTMLInputElement; a.placeholder = "Alasan (wajib)";
    const ya = el("button", "btn") as HTMLButtonElement, tidak = el("button", "menu") as HTMLButtonElement; ya.textContent = "Konfirmasi"; tidak.textContent = "Batal"; ya.disabled = true;
    const cek = () => { ya.disabled = !a.value.trim() || (!!nilai && nilai.value === ""); };
    kotak.oninput = cek;
    ya.onclick = () => { latar.remove(); jawab({ alasan: a.value.trim(), nilai: nilai ? Number(nilai.value) : null }); };
    tidak.onclick = () => { latar.remove(); jawab(null); };
    kotak.append(a, ya, tidak); latar.append(kotak); document.body.append(latar);
  });
}
