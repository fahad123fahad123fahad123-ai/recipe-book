const STORAGE_KEY = "my_kitchen_recipes_v1";

const DEFAULT_RECIPES = [
  {
    id: "kabsa-chicken",
    title: "كبسة دجاج",
    category: "أطباق رئيسية",
    time: "60 دقيقة",
    ingredients: [
      "دجاجة كاملة مقطعة",
      "3 أكواب أرز بسمتي مغسول",
      "2 حبة بصل مفروم",
      "3 حبات طماطم مطحونة",
      "ملعقتان معجون طماطم",
      "بهارات كبسة حب ومطحونة + ملح"
    ],
    steps: [
      "شوّح البصل في الزيت حتى يذبل، ثم أضف الدجاج والبهارات.",
      "أضف الطماطم ومعجون الطماطم والماء الساخن واسلق الدجاج حتى ينضج.",
      "ارفع الدجاج وادهنه بتتبيلة خفيفة وحمّره في الفرن.",
      "أضف الأرز إلى مرق الدجاج واتركه على نار هادئة حتى يتشرب وينضج."
    ]
  },
  {
    id: "tabbouleh",
    title: "تبولة",
    category: "مقبلات",
    time: "20 دقيقة",
    ingredients: [
      "حزمتان بقدونس مفروم ناعم",
      "3 حبات طماطم مفرومة ناعم",
      "ربع كوب برغل ناعم منقوع",
      "عصير ليمونتين",
      "4 ملاعق زيت زيتون + ملح"
    ],
    steps: [
      "اخلط البقدونس مع الطماطم والنعناع إن وجد.",
      "اعصر البرغل جيداً وأضفه إلى الخليط.",
      "تبّل بالملح وعصير الليمون وزيت الزيتون وقلّب قبل التقديم مباشرة."
    ]
  },
  {
    id: "basbousa",
    title: "بسبوسة بالقشطة",
    category: "حلويات",
    time: "40 دقيقة",
    ingredients: [
      "كوبان سميد",
      "علبة قشطة",
      "نصف كوب سكر",
      "نصف كوب زيت أو سمن",
      "ملعقة صغيرة بيكنج باودر + شيرة (قطر)"
    ],
    steps: [
      "اخلط السميد والسكر والبيكنج باودر والزيت جيداً.",
      "ضع نصف الخليط في صينية، ثم افرد طبقة قشطة، ثم غطّها بالنصف المتبقي.",
      "اخبزها على 180°م حتى يحمر الوجه، واسقِها بالشيرة الباردة فور خروجها."
    ]
  }
];

let recipes = loadRecipes();
let activeCategory = "الكل";
let currentRecipeId = null;

const recipesGrid = document.getElementById("recipesGrid");
const categoriesEl = document.getElementById("categories");
const searchInput = document.getElementById("searchInput");

const recipeModal = document.getElementById("recipeModal");
const addModal = document.getElementById("addModal");
const addRecipeForm = document.getElementById("addRecipeForm");

function loadRecipes() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {}
  return DEFAULT_RECIPES;
}

function saveRecipes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
}

function renderCategories() {
  const cats = ["الكل", ...new Set(recipes.map((r) => r.category))];
  categoriesEl.innerHTML = "";

  cats.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `chip ${cat === activeCategory ? "active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      activeCategory = cat;
      renderCategories();
      renderRecipes();
    });
    categoriesEl.appendChild(btn);
  });
}

function renderRecipes() {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = recipes.filter((r) => {
    const matchesCat = activeCategory === "الكل" || r.category === activeCategory;
    const matchesText =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.ingredients.some((ing) => ing.toLowerCase().includes(q));
    return matchesCat && matchesText;
  });

  recipesGrid.innerHTML = "";

  if (!filtered.length) {
    recipesGrid.innerHTML = `<p class="meta">لا توجد وصفات مطابقة لبحثك.</p>`;
    return;
  }

  filtered.forEach((recipe) => {
    const card = document.createElement("article");
    card.className = "recipe-card";
    card.innerHTML = `
      <span class="badge">${recipe.category}</span>
      <h2>${recipe.title}</h2>
      <p class="meta">⏱ ${recipe.time} • ${recipe.ingredients.length} مقادير</p>
    `;
    card.addEventListener("click", () => openRecipe(recipe.id));
    recipesGrid.appendChild(card);
  });
}

function openRecipe(id) {
  const recipe = recipes.find((r) => r.id === id);
  if (!recipe) return;

  currentRecipeId = id;
  document.getElementById("modalCategory").textContent = recipe.category;
  document.getElementById("modalTitle").textContent = recipe.title;
  document.getElementById("modalMeta").textContent = `وقت التحضير: ${recipe.time}`;

  const ingList = document.getElementById("modalIngredients");
  ingList.innerHTML = "";
  recipe.ingredients.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `<label><input type="checkbox" /> <span>${item}</span></label>`;
    ingList.appendChild(li);
  });

  const stepsList = document.getElementById("modalSteps");
  stepsList.innerHTML = "";
  recipe.steps.forEach((step) => {
    const li = document.createElement("li");
    li.textContent = step;
    stepsList.appendChild(li);
  });

  recipeModal.showModal();
}

searchInput.addEventListener("input", renderRecipes);
document.getElementById("closeModalBtn").addEventListener("click", () => recipeModal.close());
document.getElementById("printRecipeBtn").addEventListener("click", () => window.print());

document.getElementById("deleteRecipeBtn").addEventListener("click", () => {
  if (!currentRecipeId) return;
  recipes = recipes.filter((r) => r.id !== currentRecipeId);
  saveRecipes();
  recipeModal.close();
  renderCategories();
  renderRecipes();
});

document.getElementById("openAddBtn").addEventListener("click", () => addModal.showModal());
document.getElementById("closeAddBtn").addEventListener("click", () => addModal.close());

addRecipeForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(addRecipeForm);

  const ingredients = String(data.get("ingredients"))
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const steps = String(data.get("steps"))
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const newRecipe = {
    id: `recipe-${Date.now()}`,
    title: String(data.get("title")).trim(),
    category: String(data.get("category")),
    time: String(data.get("time")).trim(),
    ingredients,
    steps
  };

  recipes.unshift(newRecipe);
  saveRecipes();
  addRecipeForm.reset();
  addModal.close();
  renderCategories();
  renderRecipes();
});

renderCategories();
renderRecipes();
