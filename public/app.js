const coffeeList = document.getElementById('coffeeList');

const iconByIndex = ['☕', '🌱', '🧊', '🍦', '🍫', '🫘', '⭐'];

function renderError(message) {
  coffeeList.innerHTML = `<p class="error-banner">${message}</p>`;
}

function renderCoffees(coffees) {
  coffeeList.innerHTML = coffees
    .map((coffee, index) => {
      const icon = iconByIndex[index % iconByIndex.length];

      return `
        <article class="coffee-item" data-id="${coffee.id}">
          <div class="coffee-icon" aria-hidden="true">${icon}</div>
          <div class="coffee-meta">
            <h3>${coffee.name}</h3>
            <p>${coffee.description}</p>
            <div class="vote-row">
              <span class="vote-count">Votes: <span data-votes>${coffee.votes}</span></span>
            </div>
          </div>
          <button class="vote-button" type="button" aria-label="Vote for ${coffee.name}">+</button>
        </article>
      `;
    })
    .join('');

  coffeeList.querySelectorAll('.vote-button').forEach((button) => {
    button.addEventListener('click', handleVote);
  });
}

async function loadCoffees() {
  try {
    const response = await fetch('/api/coffees');
    if (!response.ok) {
      throw new Error('Unable to load coffees.');
    }

    const coffees = await response.json();
    renderCoffees(coffees);
  } catch (error) {
    renderError(error.message || 'Unable to load coffees.');
  }
}

async function handleVote(event) {
  const button = event.currentTarget;
  const item = button.closest('.coffee-item');
  const votesNode = item.querySelector('[data-votes]');
  const coffeeId = item.dataset.id;

  button.disabled = true;

  try {
    const response = await fetch(`/api/coffees/${coffeeId}/vote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Vote could not be recorded.');
    }

    const updatedCoffee = await response.json();
    votesNode.textContent = updatedCoffee.votes;
  } catch (error) {
    renderError(error.message || 'Vote could not be recorded.');
  } finally {
    button.disabled = false;
  }
}

loadCoffees();
