async function callAPI(
  urlStr,
  params = {},
  { onLoading, onData, onError, signal, shouldUpdate = () => true } = {},
  isBlob = false,
) {
  onLoading?.(true);
  onError?.(null);

  try {
    const response = await fetch(buildURLWParams(urlStr, params), { signal });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status} ${response.statusText}`);
    }

    let data;

    if (isBlob) {
      data = await response.blob();
    } else {
      data = await response.json();
    }

    if (shouldUpdate()) {
      onData?.(data, params);
    }
  } catch (e) {
    if (e.name !== "AbortError" && shouldUpdate()) {
      onError?.(e);
    }
  } finally {
    if (shouldUpdate()) {
      onLoading?.(false);
    }
  }
}

function callAPIDebounced(urlStr, callbacks, ms = 1000) {
  let timeoutId;
  let abortController;
  let currentVersion = 0;

  function debounced(params) {
    clearTimeout(timeoutId);
    abortController?.abort();

    const version = ++currentVersion;

    timeoutId = setTimeout(() => {
      abortController = new AbortController();

      callAPI(urlStr, params, {
        ...callbacks,
        signal: abortController.signal,
        shouldUpdate: () => version === currentVersion,
      });
    }, ms);
  }

  debounced.cancel = () => {
    clearTimeout(timeoutId);
    abortController?.abort();
    currentVersion++;
  };

  return debounced;
}

function buildURLWParams(urlStr, params = {}) {
  const url = new URL(urlStr);

  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) {
      url.searchParams.append(k, v);
    }
  });

  return url;
}

export { callAPI, callAPIDebounced };
