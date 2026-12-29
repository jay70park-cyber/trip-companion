// Telegram notice for the maintenance reports (weekly check, monthly rebuild, new candidates).
//   TELEGRAM_BOT_TOKEN  – bot token from @BotFather (GitHub Secret)
//   TELEGRAM_CHAT_ID    – optional; when missing, the chat that last sent /start to the bot is used
// Never throws: a failed notice must not fail the job (the report is still on the data branch).
export async function notify(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN || "";
  if (!token) { console.log("ℹ TELEGRAM_BOT_TOKEN not set — notice skipped"); return false; }
  const api = (m, body) => fetch(`https://api.telegram.org/bot${token}/${m}`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(20000),
  }).then((r) => r.json()).catch((e) => ({ ok: false, description: String(e) }));
  let chat = process.env.TELEGRAM_CHAT_ID || "";
  // 12/29: Telegram forgets /start after 24 hours, so the 12/28 weekly notice found no chat and was not sent.
  // When the chat is found that way, tell its owner the number (only in that private chat, never in the public log) to save as a secret.
  let hint = "";
  if (!chat) {
    const u = await api("getUpdates", { limit: 100 });
    const chats = (u.result || []).map((x) => (x.message || x.my_chat_member || x.edited_message || {}).chat).filter((c) => c && c.type === "private");
    chat = chats.length ? String(chats[chats.length - 1].id) : "";
    if (chat) hint = `\n\n🔧 한 번만 설정해 주세요\nGitHub Secrets에 Name = TELEGRAM_CHAT_ID, Secret = ${chat} 를 등록하면 알림이 끊기지 않습니다.`;
    if (!chat) { console.log("⚠ No chat found: open the bot in Telegram and send /start, then run again"); return false; }
  }
  // Telegram allows 4096 characters per message: split on line breaks
  const parts = []; let cur = "";
  for (const line of (String(text) + hint).split("\n")) {
    if ((cur + "\n" + line).length > 3800) { parts.push(cur); cur = line; } else cur = cur ? cur + "\n" + line : line;
  }
  if (cur) parts.push(cur);
  let ok = true;
  for (const p of parts) {
    const r = await api("sendMessage", { chat_id: chat, text: p, disable_web_page_preview: true });
    if (!r.ok) { ok = false; console.log("⚠ Telegram:", r.description); }
  }
  if (ok) console.log(`✓ Telegram notice sent (${parts.length} message${parts.length > 1 ? "s" : ""})`);
  return ok;
}
