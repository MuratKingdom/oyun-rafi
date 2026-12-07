# Claude Code Game Studios (CCGS) — vendored kopya

Kaynak: https://github.com/Donchitos/Claude-Code-Game-Studios (MIT, framework v1.3.0).
Lisans: `.claude/CCGS-LICENSE`.

Bilerek **dahil edilmeyenler**: `.claude/settings.json` (hook/statusLine komutları), `.claude/hooks/`, `statusline.sh`.
Bu repoda hook çalıştırılmaz; Gamer rutini yalnızca skill/agent/doc içeriğini okur.

`project.yaml` otomasyonu `autonomous` yapar (gözetimsiz çalışma). Gamer rutini çıktıyı `oyun/<kısa-ad>` dalına MCP ile yazar; bu dizin `main`'e yalnızca insan onaylı PR ile girer.
