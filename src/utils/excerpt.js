export const getExcerpt = (htmlContent, maxLength = 150) => {
  const doc = new DOMParser().parseFromString(htmlContent, "text/html");
  const text = doc.body.textContent || "";
  return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
};
