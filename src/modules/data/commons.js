const FILE_PATH = "https://commons.wikimedia.org/wiki/Special:FilePath/";
const FILE_REDIRECT = "https://commons.wikimedia.org/wiki/Special:Redirect/file/";

/** Primary Commons URL (redirects to a resized copy of the file). */
export function commons(file, width = 500) {
  return `${FILE_PATH}${encodeURIComponent(file)}?width=${width}`;
}

/**
 * <img> resilient to Commons hiccups: retries with the Redirect endpoint
 * and finally falls back to a decorative emoji block.
 */
export function createCommonsImage(
  file,
  { width = 500, alt = "", fallbackEmoji = "🖼️", className = "quiz-media__image" } = {}
) {
  const img = document.createElement("img");
  img.className = className;
  img.alt = alt;
  img.loading = "lazy";
  img.decoding = "async";
  img.referrerPolicy = "no-referrer";
  let attempt = 0;

  const sources = [
    commons(file, width),
    `${FILE_REDIRECT}${encodeURIComponent(file)}?width=${width}`,
  ];
  img.src = sources[0];

  img.addEventListener("error", () => {
    attempt += 1;
    if (attempt < sources.length) {
      img.src = sources[attempt];
    } else {
      const fallback = document.createElement("p");
      fallback.className = "quiz-media__emoji";
      fallback.setAttribute("role", "img");
      fallback.setAttribute("aria-label", `${alt} (imagen no disponible)`);
      fallback.textContent = fallbackEmoji;
      img.replaceWith(fallback);
    }
  });

  return img;
}
