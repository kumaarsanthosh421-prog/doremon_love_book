// Downloads the PDF made by the Python API. Returns false if the API is not reachable,
// so callers can fall back to the browser's print dialog.
export async function downloadPdf(slug: string, token?: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/py/proposals/${slug}/pdf`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok || !(res.headers.get("content-type") || "").includes("pdf")) return false;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return true;
  } catch {
    return false;
  }
}
