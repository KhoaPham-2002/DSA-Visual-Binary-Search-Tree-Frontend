// Get DOM elements
const form = document.getElementById('bstForm');
const numbersInput = document.getElementById('numbers');
const balancedCheckbox = document.getElementById('balancedTree');

const treeResultDiv = document.getElementById('treeResult');
const treeJsonPre = document.getElementById('treeJson');

const showPreviousBtn = document.getElementById('showPreviousBtn');
const previousTreesDiv = document.getElementById('previousTrees');
const previousTreesJsonPre = document.getElementById('previousTreesJson');

const backToInputBtn = document.getElementById('backToInputBtn');

// Utility function to show only one section
function showSection(section) {
  const sections = [form, treeResultDiv, previousTreesDiv, showPreviousBtn];
  sections.forEach(s => s.classList.add('hidden')); // hide all

  switch (section) {
    case 'form':
      form.classList.remove('hidden');
      showPreviousBtn.classList.remove('hidden');
      break;
    case 'treeResult':
      treeResultDiv.classList.remove('hidden');
      showPreviousBtn.classList.remove('hidden');
      break;
    case 'previousTrees':
      previousTreesDiv.classList.remove('hidden');
      // Hide form and the "Show Previous" button when showing previous trees
      form.classList.add('hidden');
      showPreviousBtn.classList.add('hidden');
      break;
  }
}

// On page load, show the input form
showSection('form');

form.addEventListener('submit', async function(event) {
  event.preventDefault();

  const input = numbersInput.value.trim();

  if (!input) {
    alert('Please enter some numbers');
    return;
  }

  // Convert input string to array of numbers
  const numbers = input.split(',').map(s => s.trim()).map(Number);

  // Check if all are valid numbers
  if (numbers.some(isNaN)) {
    alert('Please enter valid numbers only.');
    return;
  }

  const balanced = balancedCheckbox.checked;

  // Disable submit button to prevent multiple submits
  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  try {
    const response = await fetch(`http://localhost:8080/api/trees/process-numbers?balanced=${balanced}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(numbers)
    });

    if (!response.ok) throw new Error('Failed to process numbers');

    const treeData = await response.json();

    treeJsonPre.textContent = JSON.stringify(treeData, null, 2);
    showSection('treeResult');

  } catch (error) {
    alert('Error: ' + error.message);
  } finally {
    submitBtn.disabled = false;
  }
});

showPreviousBtn.addEventListener('click', async function() {
  try {
    const response = await fetch('http://localhost:8080/api/trees/previous-trees');

    if (!response.ok) throw new Error('Failed to fetch previous trees');

    const trees = await response.json();

    if (trees.length === 0) {
      previousTreesJsonPre.textContent = 'No previous trees found.';
    } else {
      let text = '';
      trees.forEach(t => {
        text += `ID: ${t.id}\nInput: ${t.inputNumbers}\nCreated At: ${new Date(t.createdAt).toLocaleString()}\nTree JSON:\n${t.treeJson}\n\n`;
      });
      previousTreesJsonPre.textContent = text;
    }

    showSection('previousTrees');
  } catch (error) {
    alert('Error: ' + error.message);
  }
});

backToInputBtn.addEventListener('click', () => {
  showSection('form');
});
