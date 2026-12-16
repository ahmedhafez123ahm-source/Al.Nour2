
const themeBtn = document.getElementById("theme-btn");

function applyTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");
    themeBtn.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
    themeBtn.setAttribute("aria-pressed", theme === "dark");
    themeBtn.dataset.theme = theme;
}

themeBtn.addEventListener("click", function () {
    const theme = themeBtn.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    localStorage.setItem("theme", theme);
});

applyTheme(localStorage.getItem("theme") || "light");


const favForm = document.querySelector("#fav-form");

if (favForm) {
    const list = document.getElementById("fav-list");
    const search = document.getElementById("fav-search");
    const template = document.getElementById("fav-template");
    const message = document.getElementById("fav-message");

    
    let favourites = JSON.parse(localStorage.getItem("favourites")) || [];

    function save() {
        localStorage.setItem("favourites", JSON.stringify(favourites));
    }

    
    function render() {
        Array.from(list.children).forEach(function (item) {
            item.remove();
        });

        const word = search.value.trim().toLowerCase();
        const fragment = document.createDocumentFragment();

        favourites.forEach(function (fav) {
            if (!fav.name.toLowerCase().includes(word)) return;

            const item = template.content.cloneNode(true).querySelector("li");
            item.dataset.id = fav.id;
            item.querySelector(".fav-name").textContent = fav.name;
            item.classList.toggle("done", fav.done);
            fragment.append(item);
        });

        list.append(fragment);

        if (list.children.length === 0) {
            const empty = document.createElement("li");
            empty.textContent = word ? "No matching resources." : "No favourites yet. Add one above.";
            list.prepend(empty);
        }
    }

    function addFavourite(name) {
        favourites.push({ id: String(Date.now()), name: name, done: false });
        save();
        render();
    }

    favForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const name = new FormData(favForm).get("resource").trim();

        if (name === "") {
            message.textContent = "Please type a resource name.";
            message.style.color = "#d32f2f";
            return;
        }

        message.textContent = "";
        addFavourite(name);
        favForm.reset();
    });

    
    document.querySelectorAll(".add-fav").forEach(function (button) {
        button.addEventListener("click", function (e) {
            const card = e.target.closest(".resource-card");
            const name = card.querySelector("h3").textContent;
            const exists = favourites.some(function (f) { return f.name === name; });
            if (!exists) addFavourite(name);
            button.textContent = "Added";
        });
    });

    
    list.addEventListener("click", function (e) {
        if (e.target.tagName !== "BUTTON") return;

        const item = e.target.parentElement;
        const id = item.dataset.id;

        if (e.target.classList.contains("delete-btn")) {
            favourites = favourites.filter(function (f) { return f.id !== id; });
        } else {
            const fav = favourites.find(function (f) { return f.id === id; });
            fav.done = !fav.done;
        }
        save();
        render();
    });

    search.addEventListener("input", render);

    search.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            search.value = "";
            render();
        }
    });

    render();
}


const contactForm = document.getElementById("contact-form");

if (contactForm) {
    const success = document.getElementById("form-success");

    
    function showError(input, text) {
        input.nextElementSibling.textContent = text;
        input.classList.add("invalid");
    }

    function clearError(input) {
        input.nextElementSibling.textContent = "";
        input.classList.remove("invalid");
    }

    contactForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const data = new FormData(contactForm);
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const rules = {
            fullname: data.get("fullname").trim().length >= 3 ? "" : "Enter at least 3 characters.",
            email: emailPattern.test(data.get("email").trim()) ? "" : "Enter a valid email address.",
            password: data.get("password").length >= 8 ? "" : "Password needs 8 characters or more.",
            message: data.get("message").trim() ? "" : "Write your message."
        };

        let valid = true;

        for (const id in rules) {
            const input = document.getElementById(id);
            if (rules[id]) {
                showError(input, rules[id]);
                valid = false;
            } else {
                clearError(input);
            }
        }

        success.textContent = "";

        if (valid) {
            success.textContent = "Thank you, " + data.get("fullname").trim() + "! Your message passed all checks.";
            success.style.fontWeight = "bold";
            contactForm.reset();
        }
    });

    
    contactForm.addEventListener("input", function (e) {
        if (e.target.classList.contains("invalid")) clearError(e.target);
    });
}
