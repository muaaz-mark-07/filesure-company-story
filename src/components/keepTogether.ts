/** Keeps amounts, minus signs and financial years from splitting across lines. */
export const keepTogether = (text: string) =>
  text.replace(/(\d) (lakh|crore)/g, "$1\u00a0$2").replace(/(\d)–(\d)/g, "$1\u2060–\u2060$2").replaceAll("-₹", "-\u2060₹");
