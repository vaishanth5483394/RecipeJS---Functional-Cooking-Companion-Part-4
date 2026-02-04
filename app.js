const RecipeApp = (function () {
    console.log("RecipeApp initializing...");

    /* ---------- STATE ---------- */
    let searchQuery = "";
    let showFavoritesOnly = false;

    const favorites = new Set(
        JSON.parse(localStorage.getItem("favorites")) || []
    );

    const recipes = [
        {
            id: 1,
            title: "Pasta",
            ingredients: ["Pasta", "Salt", "Tomato", "Garlic"],
            steps: [
                "Boil water",
                {
                    text: "Prepare sauce",
                    substeps: [
                        "Heat oil",
                        "Add garlic",
                        {
                            text: "Cook tomatoes",
                            substeps: ["Add tomatoes", "Simmer"]
                        }
                    ]
                },
                "Mix pasta and sauce"
            ]
        },
        {
            id: 2,
            title: "Sandwich",
            ingredients: ["Bread", "Butter", "Vegetables"],
            steps: ["Toast bread", "Apply butter", "Add veggies", "Serve"]
        },
        {
            id: 3,
            title: "Salad",
            ingredients: ["Lettuce", "Tomato", "Cucumber"],
            steps: ["Chop veggies", "Mix", "Serve"]
        }
    ];

    const container = document.getElementById("recipe-container");
    const countEl = document.getElementById("recipe-count");
    const searchInput = document.getElementById("search-input");
    const favCheckbox = document.getElementById("favorites-only");

    /* ---------- RECURSION ---------- */
    const renderSteps = (steps) => {
        let html = "<ol>";
        steps.forEach(step => {
            if (typeof step === "string") {
                html += `<li class="step">${step}</li>`;
            } else {
                html += `<li class="step">${step.text}`;
                html += `<div class="substep">${renderSteps(step.substeps)}</div>`;
                html += `</li>`;
            }
        });
        html += "</ol>";
        return html;
    };

    /* ---------- RENDER ---------- */
    const createRecipeCard = (recipe) => {
        const isFav = favorites.has(recipe.id);

        return `
            <div class="recipe-card">
                <span class="favorite-btn ${isFav ? "favorite" : ""}"
                      data-id="${recipe.id}">
                    ${isFav ? "❤️" : "🤍"}
                </span>

                <h3>${recipe.title}</h3>

                <button class="toggle-btn" data-id="${recipe.id}" data-type="steps">
                    Show Steps
                </button>

                <button class="toggle-btn" data-id="${recipe.id}" data-type="ingredients">
                    Show Ingredients
                </button>

                <div class="steps-container" data-id="${recipe.id}">
                    ${renderSteps(recipe.steps)}
                </div>

                <div class="ingredients-container" data-id="${recipe.id}">
                    <ul>
                        ${recipe.ingredients.map(i => `<li>${i}</li>`).join("")}
                    </ul>
                </div>
            </div>
        `;
    };

    const getFilteredRecipes = () => {
        return recipes.filter(recipe => {
            const matchesSearch =
                recipe.title.toLowerCase().includes(searchQuery) ||
                recipe.ingredients.some(i =>
                    i.toLowerCase().includes(searchQuery)
                );

            const matchesFav =
                !showFavoritesOnly || favorites.has(recipe.id);

            return matchesSearch && matchesFav;
        });
    };

    const renderRecipes = () => {
        const filtered = getFilteredRecipes();
        container.innerHTML = filtered.map(createRecipeCard).join("");
        countEl.textContent = `Showing ${filtered.length} of ${recipes.length} recipes`;
    };

    /* ---------- EVENTS ---------- */
    const handleClick = (e) => {
        if (e.target.classList.contains("toggle-btn")) {
            const id = e.target.dataset.id;
            const type = e.target.dataset.type;
            const section = document.querySelector(
                `.${type}-container[data-id="${id}"]`
            );

            section.classList.toggle("visible");
            e.target.textContent = section.classList.contains("visible")
                ? `Hide ${type}`
                : `Show ${type}`;
        }

        if (e.target.classList.contains("favorite-btn")) {
            const id = Number(e.target.dataset.id);
            favorites.has(id) ? favorites.delete(id) : favorites.add(id);
            localStorage.setItem("favorites", JSON.stringify([...favorites]));
            renderRecipes();
        }
    };

    /* ---------- DEBOUNCED SEARCH ---------- */
    const debounce = (fn, delay = 300) => {
        let timer;
        return (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => fn(...args), delay);
        };
    };

    const handleSearch = debounce((e) => {
        searchQuery = e.target.value.toLowerCase();
        renderRecipes();
    });

    const init = () => {
        renderRecipes();
        container.addEventListener("click", handleClick);
        searchInput.addEventListener("input", handleSearch);
        favCheckbox.addEventListener("change", (e) => {
            showFavoritesOnly = e.target.checked;
            renderRecipes();
        });
        console.log("RecipeApp ready!");
    };

    return { init };
})();

RecipeApp.init();
