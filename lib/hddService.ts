export async function fetchHDD(url: string, options: any = {}) {
  const TOKEN = process.env.HDDMASTER_TOKEN;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeout ?? 10000);

  try {
    const res = await fetch(url, {
      ...options,
      signal: options.signal || controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TOKEN}`,
        ...options.headers
      }
    });

    if (!res.ok) {
      const error: any = new Error(`HDDMaster API HTTP Error: ${res.status}`);
      error.httpStatus = res.status;
      throw error;
    }

    return await res.json();
  } catch (err) {
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}
