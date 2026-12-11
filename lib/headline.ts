/** "Mailpool | The ultimate…" → "The ultimate…"; "Cold email … | Icemail" → "Cold email …". */
export function pageHeadline(company: string, title: string) {
  const parts = title.split(/\s+\|\s+/).map(p => p.trim()).filter(Boolean);
  const rest = parts.filter(p => p.toLowerCase() !== String(company).toLowerCase());
  return (rest.sort((a, b) => b.length - a.length)[0] || title).slice(0, 140);
}
