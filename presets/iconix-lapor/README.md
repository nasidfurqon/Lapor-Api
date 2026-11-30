# Preset `iconix-lapor`

Preset lokal yang menyesuaikan Spec Kit dengan ICONIX Process tanpa mengedit berkas perintah bawaan. Dokumentasi Spec Kit melarang mengedit langsung command atau skill hasil generate; penyesuaian harus lewat preset atau project-local override.

| Kontribusi | Strategi | Hasil |
|---|---|---|
| `speckit.specify` | append | setelah spec.md, agen membuat robustness.puml dan robustness-notes.md |
| `speckit.clarify` | append | setelah clarify, robustness ikut disinkronkan |
| `speckit.design` | replace (perintah baru) | sequence dan class diagram (ICONIX detailed design) |

## Pemasangan (dari akar repositori, setelah `specify init`)
```bash
specify preset add --dev ./presets/iconix-lapor --priority 5
specify preset list
specify artifact info command:speckit.specify --json   # pastikan lapisan preset aktif
```
Di Claude Code, perintahnya muncul sebagai skill `/speckit-specify`, `/speckit-clarify`, dan `/speckit-design` di `.claude/skills/`.

Setelah mengubah isi preset, pasang ulang (opsi `--dev` tidak memantau perubahan):
```bash
specify preset remove iconix-lapor
specify preset add --dev ./presets/iconix-lapor --priority 5
```
Komit folder `presets/iconix-lapor/` sebagai bukti penyesuaian Spec Kit untuk Bab IV.
