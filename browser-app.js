(() => {
  const form = document.querySelector("#internet-form");
  const address = document.querySelector("#internet-address");
  if (!form || !address) return;

  form.addEventListener("submit", (event) => {
    const value = address.value.trim();
    if (!value) {
      event.preventDefault();
      address.focus();
      return;
    }

    let destination;
    try {
      destination = new URL(value);
    } catch {
      if (/^(?:[\w-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#].*)?$/i.test(value)) {
        destination = new URL(`https://${value}`);
      }
    }

    if (destination && (destination.protocol === "http:" || destination.protocol === "https:")) {
      event.preventDefault();
      window.open(destination.href, "_blank", "noopener,noreferrer");
    }
  });
})();
