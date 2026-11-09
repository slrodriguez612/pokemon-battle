
const form = document.querySelector("#battle-form");
const input1 = document.querySelector("#pokemon1");
const input2 = document.querySelector("#pokemon2");
const message = document.querySelector("#message");
const battleCount = document.querySelector("#battle-count");
const battleLog = document.querySelector("#battle-log");
const clearButton = document.querySelector("#clear-all");

function updateCount() {
    const count = battleLog.children.length;
    battleCount.textContent = count + (count === 1 ? " battle" : " battles");
}

async function getPokemon(name) {
    const response = await fetch("https://pokeapi.co/api/v2/pokemon/" + name);

    if (!response.ok) {
        throw new Error("No Pokemon named " + name + ".");
    }

    return await response.json();
}

function getTotal(pokemon) {
    return pokemon.stats.reduce((total, stat) => total + stat.base_stat, 0);
}

function createPokemon(pokemon, total, isWinner) {
    const container = document.createElement("div");
    container.className = "pokemon";

    const image = document.createElement("img");
    image.setAttribute("src", pokemon.sprites.other["official-artwork"].front_default || pokemon.sprites.front_default);
    image.setAttribute("alt", pokemon.name);

    const name = document.createElement("h3");
    name.textContent = pokemon.name;

    if (isWinner) {
        name.style.color = "green";
    }

    const types = document.createElement("p");
    types.textContent = pokemon.types.map(item => item.type.name).join(", ");

    const stats = document.createElement("p");
    stats.textContent = "Total stats: " + total;

    container.append(image, name, types, stats);
    return container;
}

function addBattle(first, second) {
    const total1 = getTotal(first);
    const total2 = getTotal(second);

    const battle = document.createElement("div");
    battle.className = "battle";

    const result = document.createElement("h2");

    if (total1 > total2) {
        result.textContent = first.name + " wins!";
    } else if (total2 > total1) {
        result.textContent = second.name + " wins!";
    } else {
        result.textContent = "It's a tie!";
    }

    const pokemonContainer = document.createElement("div");
    pokemonContainer.className = "pokemon-container";

    pokemonContainer.append(
        createPokemon(first, total1, total1 > total2),
        createPokemon(second, total2, total2 > total1)
    );

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";
    removeButton.className = "remove-button";

    removeButton.addEventListener("click", function() {
        battle.remove();
        updateCount();
    });

    battle.append(result, pokemonContainer, removeButton);
    battleLog.append(battle);
    updateCount();
}

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name1 = input1.value.trim().toLowerCase();
    const name2 = input2.value.trim().toLowerCase();

    if (name1 === "" || name2 === "") {
        message.textContent = "Enter both Pokemon names.";
        return;
    }

    if (name1 === name2) {
        message.textContent = "Choose two different Pokemon.";
        return;
    }

    input1.value = "";
    input2.value = "";

    try {
        const first = await getPokemon(name1);
        const second = await getPokemon(name2);

        addBattle(first, second);
        message.textContent = "";
    } catch (error) {
        if (error instanceof TypeError) {
            message.textContent = "PokeAPI couldn't be reached.";
        } else {
            message.textContent = error.message;
        }
    }
});

clearButton.addEventListener("click", function() {
    battleLog.replaceChildren();
    message.textContent = "";
    updateCount();
});

