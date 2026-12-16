function debouncedFetch(urlStr, ms, onData, onError) {
  let timeoutId;
  let abortController;
  let currentVersion = 0;

  async function performFetch(version, params) {
    const controller = new AbortController();
    abortController = controller;

    const url = new URL(urlStr);
    url.search = new URLSearchParams(params).toString();

    try {
      const response = await fetch(url, {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(
          `Http error: ${response.status} ${response.statusText}`,
        );
      }

      const json = await response.json();

      if (version === currentVersion) {
        onData(json);
      }
    } catch (e) {
      if (e.name !== "AbortError" && version === currentVersion) {
        onError(e);
      }
    } finally {
      if (abortController === controller) {
        abortController = null;
      }
    }
  }

  return function (params) {
    clearTimeout(timeoutId);

    if (abortController) {
      abortController.abort();
    }

    currentVersion++;
    timeoutId = setTimeout(() => performFetch(currentVersion, params), ms);
  };
}

export { debouncedFetch };
