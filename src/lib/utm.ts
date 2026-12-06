export function extractUtmParams(input?: string | null) {
  if (!input) {
    return {
      source: null,
      medium: null,
      campaign: null,
      term: null,
      content: null,
    };
  }

  try {
    const url = new URL(input, "http://localhost");
    const query = url.searchParams;
    return {
      source: query.get("utm_source"),
      medium: query.get("utm_medium"),
      campaign: query.get("utm_campaign"),
      term: query.get("utm_term"),
      content: query.get("utm_content"),
    };
  } catch {
    return {
      source: null,
      medium: null,
      campaign: null,
      term: null,
      content: null,
    };
  }
}
