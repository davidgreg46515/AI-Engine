
export function renderTemplate(tpl: string, ctx: Record<string, any>): string {
  return tpl.replace(/\{\{\s*([\w.$\-\[\]]+)\s*\}\}/g, (_, path) => {
    const val = path.split(".").reduce((acc, key) => (acc ? (acc as any)[key] : undefined), ctx);
    return String(val ?? "");
  });
}
