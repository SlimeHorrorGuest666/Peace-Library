(() => {
  const buttons = Array.from(document.querySelectorAll(".category-button"));
  const rows = Array.from(document.querySelectorAll("tbody tr[data-category]"));
  const emptyRow = document.querySelector(".empty-catalog-row");
  const count = document.querySelector("#object-count");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedCategory = button.dataset.category;
      let visibleCount = 0;

      buttons.forEach((item) => {
        const isSelected = item === button;
        item.classList.toggle("active", isSelected);
        item.setAttribute("aria-pressed", String(isSelected));
      });

      rows.forEach((row) => {
        const isVisible = selectedCategory === "all" || row.dataset.category === selectedCategory;
        row.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      if (emptyRow) emptyRow.hidden = visibleCount > 0;
      if (count) {
        count.textContent = `${visibleCount} ${visibleCount === 1 ? "Object" : "Objects"} Found`;
      }
    });
  });
})();
