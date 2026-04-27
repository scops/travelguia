export const isTableMissingError = (error: unknown, tableName?: string): boolean => {
  if (!error || typeof error !== "object") {
    return false;
  }

  const code = (error as { code?: string }).code;
  const meta = (error as { meta?: { code?: string; message?: string } }).meta;
  const message = (error as { message?: string }).message;
  const tableSnippet = tableName ? tableName.toLowerCase() : undefined;

  if (code === "42P01") {
    if (!tableSnippet) {
      return true;
    }
    return Boolean(message?.toLowerCase().includes(tableSnippet));
  }

  if (code === "P2010") {
    if (meta?.code === "42P01") {
      if (!tableSnippet) {
        return true;
      }
      return Boolean(meta?.message?.toLowerCase().includes(tableSnippet));
    }
    if (meta?.message && meta.message.includes("42P01")) {
      if (!tableSnippet) {
        return true;
      }
      return Boolean(meta.message.toLowerCase().includes(tableSnippet));
    }
  }

  if (message && message.includes("does not exist")) {
    if (!tableSnippet) {
      return true;
    }
    return message.toLowerCase().includes(tableSnippet);
  }

  return false;
};
